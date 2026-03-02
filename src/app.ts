import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import compression from 'compression';
// import rateLimit from 'express-rate-limit'; // Disabled for development
import { config } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { logger } from './utils/logger';
import authRoutes from './modules/auth/auth.routes';
import orderRoutes from './modules/orders/orders.routes';
import shipmentRoutes from './modules/shipments/shipments.routes';
import productRoutes from './modules/products/products.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import notificationRoutes from './modules/notifications/notifications.routes';
import adminRoutes from './modules/admin/admin.routes';

/**
 * Express application setup
 * Requirements: 1.2, 16.4, 20.1-20.7
 */

export function createApp(): Application {
  const app = express();

  // ===== Global Middleware =====

  // CORS configuration
  // Requirements: 20.7
  app.use(
    cors({
      origin: config.cors.allowedOrigins,
      credentials: true,
    })
  );

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Response compression
  // Requirements: 20.6
  app.use(
    compression({
      threshold: 1024, // Only compress responses larger than 1KB
      level: 6, // Compression level (0-9)
    })
  );

  // Request logging
  // Requirements: 15.1
  app.use(loggingMiddleware);

  // Rate limiting - DISABLED FOR DEVELOPMENT
  // Requirements: 20.4
  // Uncomment for production:
  // const limiter = rateLimit({
  //   windowMs: 15 * 60 * 1000, // 15 minutes
  //   max: 100, // Limit each IP to 100 requests per windowMs
  //   message: 'Too many requests from this IP, please try again later',
  //   standardHeaders: true,
  //   legacyHeaders: false,
  // });
  // app.use('/api/', limiter);

  // Request timeout
  // Requirements: 20.5
  app.use((req, res, next) => {
    req.setTimeout(config.server.requestTimeout);
    res.setTimeout(config.server.requestTimeout);
    next();
  });

  // ===== Health Check Endpoint =====
  // Requirements: 20.1
  app.get('/health', async (_req: Request, res: Response) => {
    try {
      // TODO: Add database connectivity check
      res.status(200).json({
        success: true,
        data: {
          status: 'healthy',
          timestamp: new Date().toISOString(),
          uptime: process.uptime(),
          environment: config.env,
        },
      });
    } catch (error) {
      logger.error('Health check failed', { error });
      res.status(503).json({
        success: false,
        error: 'Service unhealthy',
      });
    }
  });

  // ===== API Routes =====
  // Requirements: 16.2, 16.4
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/orders', orderRoutes);
  app.use('/api/v1/shipments', shipmentRoutes);
  app.use('/api/v1/products', productRoutes);
  app.use('/api/v1/inventory', inventoryRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/admin', adminRoutes);

  // 404 handler for undefined routes
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
    });
  });

  // ===== Error Handler (Must be last) =====
  // Requirements: 10.1-10.10
  app.use(errorHandler);

  return app;
}
