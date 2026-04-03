import { Router } from 'express';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
import { DashboardRepository } from './dashboard.repository.js';
import { db } from '../../database/db.js';
import { validate } from '../../common/middleware/validation.middleware.js';
import { authenticate } from '../../common/middleware/auth.middleware.js';
import {
  getSummarySchema,
  getCategoryBreakdownSchema,
  getTrendsSchema,
  getRecentActivitySchema,
} from './dashboard.schema.js';
import { registry } from '../../config/swagger.js';

// Initialize dependencies
const dashboardRepository = new DashboardRepository(db);
const dashboardService = new DashboardService(dashboardRepository);
const dashboardController = new DashboardController(dashboardService);

const router = Router();

// OpenAPI documentation
registry.registerPath({
  method: 'get',
  path: '/dashboard/summary',
  tags: ['Dashboard'],
  security: [{ bearerAuth: [] }],
  request: {
    query: getSummarySchema.shape.query,
  },
  responses: {
    200: {
      description: 'Financial summary retrieved successfully',
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/dashboard/category-breakdown',
  tags: ['Dashboard'],
  security: [{ bearerAuth: [] }],
  request: {
    query: getCategoryBreakdownSchema.shape.query,
  },
  responses: {
    200: {
      description: 'Category breakdown retrieved successfully',
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/dashboard/trends',
  tags: ['Dashboard'],
  security: [{ bearerAuth: [] }],
  request: {
    query: getTrendsSchema.shape.query,
  },
  responses: {
    200: {
      description: 'Trends data retrieved successfully',
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/dashboard/recent-activity',
  tags: ['Dashboard'],
  security: [{ bearerAuth: [] }],
  request: {
    query: getRecentActivitySchema.shape.query,
  },
  responses: {
    200: {
      description: 'Recent activity retrieved successfully',
    },
  },
});

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/summary', validate(getSummarySchema), dashboardController.getSummary);
router.get(
  '/category-breakdown',
  validate(getCategoryBreakdownSchema),
  dashboardController.getCategoryBreakdown
);
router.get('/trends', validate(getTrendsSchema), dashboardController.getTrends);
router.get(
  '/recent-activity',
  validate(getRecentActivitySchema),
  dashboardController.getRecentActivity
);

export default router;