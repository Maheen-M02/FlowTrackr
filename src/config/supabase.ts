import { createClient, SupabaseClient as SupabaseClientType } from '@supabase/supabase-js';
import { config } from './env';
import { logQuery, logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

/**
 * Interface for Supabase client operations
 * Requirements: 11.1 - Repository layer provides reusable Supabase client wrapper
 */
export interface ISupabaseClient {
  query<T>(sql: string, params?: any[]): Promise<T[]>;
  queryOne<T>(sql: string, params?: any[]): Promise<T | null>;
  execute(sql: string, params?: any[]): Promise<void>;
  transaction<T>(callback: (client: ISupabaseClient) => Promise<T>): Promise<T>;
  rpc<T>(functionName: string, params?: Record<string, unknown>): Promise<T>;
  getClient(): SupabaseClientType;
  verifyToken(token: string): Promise<any>;
}

/**
 * Configuration for retry logic
 */
interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 100,
  maxDelayMs: 5000,
  backoffMultiplier: 2,
};

/**
 * Check if error is transient and should be retried
 * Requirements: 11.7 - Implement retry logic for transient errors
 */
function isTransientError(error: any): boolean {
  if (!error) return false;
  
  const message = error.message?.toLowerCase() || '';
  const code = error.code?.toLowerCase() || '';
  
  // Connection errors
  if (message.includes('connection') || message.includes('timeout')) return true;
  if (message.includes('econnrefused') || message.includes('enotfound')) return true;
  
  // PostgreSQL transient errors
  if (code === '40001') return true; // serialization_failure
  if (code === '40p01') return true; // deadlock_detected
  if (code === '08000') return true; // connection_exception
  if (code === '08003') return true; // connection_does_not_exist
  if (code === '08006') return true; // connection_failure
  if (code === '57p03') return true; // cannot_connect_now
  
  return false;
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Execute operation with retry logic
 * Requirements: 11.7 - Implement retry logic for transient errors
 */
async function withRetry<T>(
  operation: () => Promise<T>,
  operationName: string,
  retryConfig: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  let lastError: any;
  let delay = retryConfig.initialDelayMs;
  
  for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry if not a transient error
      if (!isTransientError(error)) {
        throw error;
      }
      
      // Don't retry if we've exhausted attempts
      if (attempt === retryConfig.maxRetries) {
        logger.error(`Operation ${operationName} failed after ${attempt + 1} attempts`, {
          error: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
      
      // Log retry attempt
      logger.warn(`Transient error in ${operationName}, retrying (attempt ${attempt + 1}/${retryConfig.maxRetries})`, {
        error: error instanceof Error ? error.message : String(error),
        delayMs: delay,
      });
      
      // Wait before retrying
      await sleep(delay);
      
      // Exponential backoff
      delay = Math.min(delay * retryConfig.backoffMultiplier, retryConfig.maxDelayMs);
    }
  }
  
  throw lastError;
}

/**
 * Supabase client wrapper for database operations
 * Provides connection pooling, transaction support, error handling, and retry logic
 * Requirements: 11.1, 11.2, 11.6, 11.7
 */
class SupabaseClientWrapper implements ISupabaseClient {
  private client: SupabaseClientType;
  private static instance: SupabaseClientWrapper;
  private retryConfig: RetryConfig;

  private constructor(retryConfig: RetryConfig = DEFAULT_RETRY_CONFIG) {
    this.retryConfig = retryConfig;
    this.client = createClient(config.supabase.url, config.supabase.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      db: {
        schema: 'public',
      },
    });
    
    // Log configuration for debugging
    console.log('[SupabaseClient] Initialized with URL:', config.supabase.url.substring(0, 30) + '...');
    console.log('[SupabaseClient] Using SERVICE_ROLE_KEY:', !!config.supabase.serviceRoleKey);
    console.log('[SupabaseClient] Key starts with:', config.supabase.serviceRoleKey.substring(0, 20) + '...');
  }

  /**
   * Get singleton instance of Supabase client
   */
  public static getInstance(): SupabaseClientWrapper {
    if (!SupabaseClientWrapper.instance) {
      SupabaseClientWrapper.instance = new SupabaseClientWrapper();
    }
    return SupabaseClientWrapper.instance;
  }

  /**
   * Reset singleton instance (for testing only)
   */
  public static resetInstance(): void {
    SupabaseClientWrapper.instance = null as any;
  }

  /**
   * Get the underlying Supabase client
   */
  public getClient(): SupabaseClientType {
    return this.client;
  }

  /**
   * Execute a SQL query and return multiple rows
   * Requirements: 11.2 - Implement methods for CRUD operations
   * Requirements: 11.6 - Handle database connection errors gracefully
   */
  public async query<T>(sql: string, params?: any[]): Promise<T[]> {
    const startTime = Date.now();
    
    try {
      return await withRetry(async () => {
        const { data, error } = await this.client.rpc('execute_sql', {
          query: sql,
          params: params || [],
        });
        
        const duration = Date.now() - startTime;
        logQuery(sql, duration, params);
        
        if (error) {
          this.handleDatabaseError(error, 'query');
        }
        
        return (data || []) as T[];
      }, 'query', this.retryConfig);
    } catch (error) {
      this.handleDatabaseError(error, 'query');
      throw error; // TypeScript needs this for type safety
    }
  }

  /**
   * Execute a SQL query and return a single row
   * Requirements: 11.2 - Implement methods for CRUD operations
   * Requirements: 11.6 - Handle database connection errors gracefully
   */
  public async queryOne<T>(sql: string, params?: any[]): Promise<T | null> {
    const startTime = Date.now();
    
    try {
      return await withRetry(async () => {
        const { data, error } = await this.client.rpc('execute_sql', {
          query: sql,
          params: params || [],
        });
        
        const duration = Date.now() - startTime;
        logQuery(sql, duration, params);
        
        if (error) {
          this.handleDatabaseError(error, 'queryOne');
        }
        
        const rows = (data || []) as T[];
        return rows.length > 0 ? rows[0] : null;
      }, 'queryOne', this.retryConfig);
    } catch (error) {
      this.handleDatabaseError(error, 'queryOne');
      throw error;
    }
  }

  /**
   * Execute a SQL statement without returning data
   * Requirements: 11.2 - Implement methods for CRUD operations
   * Requirements: 11.6 - Handle database connection errors gracefully
   */
  public async execute(sql: string, params?: any[]): Promise<void> {
    const startTime = Date.now();
    
    try {
      await withRetry(async () => {
        const { error } = await this.client.rpc('execute_sql', {
          query: sql,
          params: params || [],
        });
        
        const duration = Date.now() - startTime;
        logQuery(sql, duration, params);
        
        if (error) {
          this.handleDatabaseError(error, 'execute');
        }
      }, 'execute', this.retryConfig);
    } catch (error) {
      this.handleDatabaseError(error, 'execute');
    }
  }

  /**
   * Execute multiple operations in a database transaction
   * Requirements: 11.3 - Use database transactions when multiple operations must succeed together
   * Requirements: 11.4 - Rollback all changes when a transaction fails
   */
  public async transaction<T>(callback: (client: ISupabaseClient) => Promise<T>): Promise<T> {
    const startTime = Date.now();
    
    try {
      return await withRetry(async () => {
        // Begin transaction
        await this.client.rpc('begin_transaction');
        
        try {
          // Execute callback with transaction client
          const result = await callback(this);
          
          // Commit transaction
          await this.client.rpc('commit_transaction');
          
          const duration = Date.now() - startTime;
          logQuery('TRANSACTION', duration);
          
          return result;
        } catch (error) {
          // Rollback on error
          try {
            await this.client.rpc('rollback_transaction');
            logger.info('Transaction rolled back successfully');
          } catch (rollbackError) {
            logger.error('Failed to rollback transaction', {
              error: rollbackError instanceof Error ? rollbackError.message : String(rollbackError),
            });
          }
          throw error;
        }
      }, 'transaction', this.retryConfig);
    } catch (error) {
      this.handleDatabaseError(error, 'transaction');
      throw error;
    }
  }

  /**
   * Call a database RPC function with logging and retry
   * Requirements: 11.2 - Implement RPC function caller
   * Requirements: 11.6 - Handle database connection errors gracefully
   * Requirements: 11.7 - Implement retry logic for transient errors
   */
  public async rpc<T>(functionName: string, params?: Record<string, unknown>): Promise<T> {
    const startTime = Date.now();
    
    try {
      return await withRetry(async () => {
        const { data, error } = await this.client.rpc(functionName, params);
        
        const duration = Date.now() - startTime;
        logQuery(`RPC: ${functionName}`, duration, params);
        
        if (error) {
          this.handleDatabaseError(error, `rpc:${functionName}`);
        }
        
        return data as T;
      }, `rpc:${functionName}`, this.retryConfig);
    } catch (error) {
      this.handleDatabaseError(error, `rpc:${functionName}`);
      throw error;
    }
  }

  /**
   * Verify JWT token using Supabase Auth
   */
  public async verifyToken(token: string) {
    const { data, error } = await this.client.auth.getUser(token);
    if (error) {
      throw new AppError(401, `Token verification failed: ${error.message}`);
    }
    return data.user;
  }

  /**
   * Handle database errors with appropriate error types
   * Requirements: 11.6 - Handle database connection errors gracefully
   */
  private handleDatabaseError(error: any, operation: string): never {
    logger.error(`Database error in ${operation}`, {
      error: error instanceof Error ? error.message : String(error),
      code: error?.code,
    });
    
    // Connection errors
    if (isTransientError(error)) {
      throw new AppError(503, 'Database temporarily unavailable, please try again');
    }
    
    // Constraint violations
    if (error?.code === '23505') {
      throw new AppError(409, 'Resource already exists');
    }
    
    if (error?.code === '23503') {
      throw new AppError(400, 'Referenced resource does not exist');
    }
    
    if (error?.code === '23514') {
      throw new AppError(400, 'Data validation failed');
    }
    
    // Permission errors
    if (error?.code === '42501') {
      throw new AppError(403, 'Insufficient database permissions');
    }
    
    // Default error
    const message = error instanceof Error ? error.message : 'Database operation failed';
    throw new AppError(500, message);
  }
}

export const supabaseClient = SupabaseClientWrapper.getInstance();
export { SupabaseClientWrapper };
