/**
 * Example Express application setup demonstrating error handler and logging usage
 * 
 * IMPORTANT: The error handler middleware MUST be registered as the LAST middleware
 * in the Express app, after all routes and other middleware.
 */

import express, { Application } from 'express';
import { errorHandler } from './middleware/error.middleware';
import { requestLogger } from './middleware/logging.middleware';
import { logger } from './utils/logger';

/**
 * Create and configure Express application
 */
export function createApp(): Application {
  const app = express();

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logging middleware - logs all incoming HTTP requests
  app.use(requestLogger);

  // CORS middleware (if needed)
  // app.use(cors());

  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({ success: true, data: { status: 'healthy' } });
  });

  // Register all API routes here
  // app.use('/api/v1/auth', authRoutes);
  // app.use('/api/v1/orders', orderRoutes);
  // app.use('/api/v1/shipments', shipmentRoutes);
  // ... other routes

  // 404 handler for undefined routes
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
    });
  });

  // CRITICAL: Error handler MUST be the last middleware
  // This catches all errors from routes and other middleware
  app.use(errorHandler);

  return app;
}

/**
 * Start the server
 */
export function startServer(app: Application, port: number): void {
  app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
  });
}

// Example usage:
// const app = createApp();
// startServer(app, 3000);

