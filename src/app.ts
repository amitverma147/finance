import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { requestIdMiddleware } from './common/middleware/requestId.middleware.js';
import { errorHandler, notFoundHandler } from './common/middleware/errorHandler.middleware.js';
import { generalLimiter, apiLimiter } from './config/rateLimiter.js';
import { CORS_ORIGIN, API_VERSION } from './config/env.js';
import { logger } from './config/logger.js';
import expressWinston from 'express-winston';
import { swaggerUi, generateSwaggerSpec, swaggerOptions } from './config/swagger.js';

// Import routes
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import recordsRoutes from './modules/records/records.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';

export function createApp(): Application {
  const app = express();

  // Trust proxy (for correct IP addresses behind reverse proxy)
  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: CORS_ORIGIN.split(',').map((origin) => origin.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
      exposedHeaders: ['X-Request-ID'],
    })
  );

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Cookie parser
  app.use(cookieParser());

  // Request ID middleware
  app.use(requestIdMiddleware);

  // HTTP request logging
  app.use(
    expressWinston.logger({
      winstonInstance: logger,
      meta: true,
      msg: 'HTTP {{req.method}} {{req.url}}',
      expressFormat: true,
      colorize: false,
      ignoreRoute: (req) => req.url === '/health' || req.url === '/metrics',
    })
  );

  // Rate limiting
  app.use(generalLimiter);

  // Health check endpoint (before any other routes)
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV,
      },
    });
  });

  // API Documentation
  const swaggerSpec = generateSwaggerSpec();
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

  // API routes
  const apiRouter = express.Router();

  // Apply API rate limiter to all API routes
  apiRouter.use(apiLimiter);

  // Register module routes
  apiRouter.use('/auth', authRoutes);
  apiRouter.use('/users', usersRoutes);
  apiRouter.use('/records', recordsRoutes);
  apiRouter.use('/dashboard', dashboardRoutes);

  // Mount API router
  app.use(`/api/${API_VERSION}`, apiRouter);

  // Welcome route
  app.get('/', (req, res) => {
    res.json({
      success: true,
      data: {
        message: 'Finance Dashboard API',
        version: API_VERSION,
        documentation: '/api-docs',
        health: '/health',
      },
    });
  });

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}