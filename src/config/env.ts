import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Environment variable schema
const envSchema = z.object({
  PORT: z.string().default('3001'),
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_ANON_KEY: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
  REQUEST_TIMEOUT_MS: z.string().default('30000'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

// Validate and parse environment variables
const parseEnv = () => {
  try {
    const parsed = envSchema.parse(process.env);
    return {
      env: parsed.NODE_ENV,
      server: {
        port: parseInt(parsed.PORT, 10),
        requestTimeout: parseInt(parsed.REQUEST_TIMEOUT_MS, 10),
      },
      supabase: {
        url: parsed.SUPABASE_URL,
        serviceRoleKey: parsed.SUPABASE_SERVICE_ROLE_KEY,
        anonKey: parsed.SUPABASE_ANON_KEY,
      },
      jwt: {
        secret: parsed.JWT_SECRET,
      },
      cors: {
        allowedOrigins: parsed.CORS_ORIGIN.split(',').map(origin => origin.trim()),
      },
      rateLimit: {
        windowMs: parseInt(parsed.RATE_LIMIT_WINDOW_MS, 10),
        maxRequests: parseInt(parsed.RATE_LIMIT_MAX_REQUESTS, 10),
      },
      logging: {
        level: parsed.LOG_LEVEL,
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment validation failed:');
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
      process.exit(1);
    }
    throw error;
  }
};

export const config = parseEnv();
