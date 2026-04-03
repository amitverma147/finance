import swaggerUi from 'swagger-ui-express';
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { API_VERSION } from './env.js';

export const registry = new OpenAPIRegistry();

// Register security scheme
registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'JWT access token obtained from login',
});

export function generateSwaggerSpec() {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      title: 'Finance Dashboard API',
      version: '1.0.0',
      description: 'Backend API for Finance Dashboard with Role-based Access Control',
      contact: {
        name: 'API Support',
        email: 'support@financedashboard.com',
      },
    },
    servers: [
      {
        url: `http://localhost:5000/api/${API_VERSION}`,
        description: 'Development server',
      },
      {
        url: `https://api.financedashboard.com/api/${API_VERSION}`,
        description: 'Production server',
      },
    ],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management endpoints' },
      { name: 'Records', description: 'Financial records endpoints' },
      { name: 'Dashboard', description: 'Dashboard analytics endpoints' },
    ],
    security: [{ bearerAuth: [] }],
  });
}

export const swaggerOptions = {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Finance Dashboard API Documentation',
};

export { swaggerUi };