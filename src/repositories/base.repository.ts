import { ISupabaseClient } from '../config/supabase';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

/**
 * Base repository class providing common CRUD operations
 * All specific repositories should extend this class
 * Requirements: 11.2 - Implement methods for CRUD operations on each table
 * Requirements: 11.5 - Use parameterized queries to prevent SQL injection
 */
export abstract class BaseRepository<T> {
  protected client: ISupabaseClient;
  protected tableName: string;

  constructor(client: ISupabaseClient, tableName: string) {
    this.client = client;
    this.tableName = tableName;
  }

  /**
   * Find a record by ID
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async findById(id: string, idColumn: string = 'id'): Promise<T | null> {
    try {
      const sql = `SELECT * FROM ${this.tableName} WHERE ${idColumn} = $1 LIMIT 1`;
      return await this.client.queryOne<T>(sql, [id]);
    } catch (error) {
      logger.error(`Error finding ${this.tableName} by ID`, {
        id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Find all records matching a condition
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async findAll(
    whereClause?: string,
    params?: any[],
    orderBy?: string,
    limit?: number
  ): Promise<T[]> {
    try {
      let sql = `SELECT * FROM ${this.tableName}`;
      
      if (whereClause) {
        sql += ` WHERE ${whereClause}`;
      }
      
      if (orderBy) {
        sql += ` ORDER BY ${orderBy}`;
      }
      
      if (limit) {
        sql += ` LIMIT ${limit}`;
      }

      return await this.client.query<T>(sql, params || []);
    } catch (error) {
      logger.error(`Error finding all ${this.tableName}`, {
        whereClause,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Find one record matching a condition
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async findOne(whereClause: string, params: any[]): Promise<T | null> {
    try {
      const sql = `SELECT * FROM ${this.tableName} WHERE ${whereClause} LIMIT 1`;
      return await this.client.queryOne<T>(sql, params);
    } catch (error) {
      logger.error(`Error finding one ${this.tableName}`, {
        whereClause,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Create a new record
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async create(data: Partial<T>): Promise<T> {
    try {
      const columns = Object.keys(data);
      const values = Object.values(data);
      const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
      
      const sql = `
        INSERT INTO ${this.tableName} (${columns.join(', ')})
        VALUES (${placeholders})
        RETURNING *
      `;
      
      const result = await this.client.queryOne<T>(sql, values);
      
      if (!result) {
        throw new AppError(500, `Failed to create ${this.tableName} record`);
      }
      
      return result;
    } catch (error) {
      logger.error(`Error creating ${this.tableName}`, {
        data,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update a record by ID
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async update(id: string, data: Partial<T>, idColumn: string = 'id'): Promise<T> {
    try {
      const columns = Object.keys(data);
      const values = Object.values(data);
      
      if (columns.length === 0) {
        throw new AppError(400, 'No data provided for update');
      }
      
      const setClause = columns
        .map((col, index) => `${col} = $${index + 1}`)
        .join(', ');
      
      const sql = `
        UPDATE ${this.tableName}
        SET ${setClause}
        WHERE ${idColumn} = $${columns.length + 1}
        RETURNING *
      `;
      
      const result = await this.client.queryOne<T>(sql, [...values, id]);
      
      if (!result) {
        throw new AppError(404, `${this.tableName} record not found`);
      }
      
      return result;
    } catch (error) {
      logger.error(`Error updating ${this.tableName}`, {
        id,
        data,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Delete a record by ID
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async delete(id: string, idColumn: string = 'id'): Promise<void> {
    try {
      const sql = `DELETE FROM ${this.tableName} WHERE ${idColumn} = $1`;
      await this.client.execute(sql, [id]);
    } catch (error) {
      logger.error(`Error deleting ${this.tableName}`, {
        id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Count records matching a condition
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async count(whereClause?: string, params?: any[]): Promise<number> {
    try {
      let sql = `SELECT COUNT(*) as count FROM ${this.tableName}`;
      
      if (whereClause) {
        sql += ` WHERE ${whereClause}`;
      }

      const result = await this.client.queryOne<{ count: number }>(sql, params || []);
      return result?.count || 0;
    } catch (error) {
      logger.error(`Error counting ${this.tableName}`, {
        whereClause,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Check if a record exists
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  async exists(whereClause: string, params: any[]): Promise<boolean> {
    try {
      const count = await this.count(whereClause, params);
      return count > 0;
    } catch (error) {
      logger.error(`Error checking existence in ${this.tableName}`, {
        whereClause,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Execute a custom query with parameterized values
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  protected async executeQuery<R>(sql: string, params?: any[]): Promise<R[]> {
    try {
      return await this.client.query<R>(sql, params || []);
    } catch (error) {
      logger.error(`Error executing custom query on ${this.tableName}`, {
        sql,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Execute a custom query returning a single result
   * Uses parameterized query to prevent SQL injection
   * Requirements: 11.2, 11.5
   */
  protected async executeQueryOne<R>(sql: string, params?: any[]): Promise<R | null> {
    try {
      return await this.client.queryOne<R>(sql, params || []);
    } catch (error) {
      logger.error(`Error executing custom query on ${this.tableName}`, {
        sql,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
