/**
 * Jest setup file for test environment configuration
 * Mocks environment variables to prevent validation errors during tests
 */

// Mock environment variables before any imports
process.env.NODE_ENV = 'test';
process.env.PORT = '3000';
process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.LOG_LEVEL = 'error';

// Mock the config module to bypass validation
jest.mock('../config/env', () => ({
  config: {
    env: 'test',
    port: 3000,
    supabase: {
      url: 'https://test.supabase.co',
      serviceRoleKey: 'test-service-role-key',
      anonKey: 'test-anon-key',
    },
    jwt: {
      secret: 'test-jwt-secret',
    },
    logging: {
      level: 'error',
    },
  },
}));

// Suppress console logs during tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
