import { Router } from 'express';
import { RecordsController } from './records.controller.js';
import { RecordsService } from './records.service.js';
import { RecordsRepository } from './records.repository.js';
import { db } from '../../database/db.js';
import { validate } from '../../common/middleware/validation.middleware.js';
import { authenticate } from '../../common/middleware/auth.middleware.js';
import {
  createRecordSchema,
  updateRecordSchema,
  getRecordSchema,
  listRecordsSchema,
  deleteRecordSchema,
} from './records.schema.js';
import { registry } from '../../config/swagger.js';

// Initialize dependencies
const recordsRepository = new RecordsRepository(db);
const recordsService = new RecordsService(recordsRepository);
const recordsController = new RecordsController(recordsService);

const router = Router();

// OpenAPI documentation
registry.registerPath({
  method: 'post',
  path: '/records',
  tags: ['Records'],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: createRecordSchema.shape.body,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Record created successfully',
    },
    403: {
      description: 'Forbidden',
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/records',
  tags: ['Records'],
  security: [{ bearerAuth: [] }],
  request: {
    query: listRecordsSchema.shape.query,
  },
  responses: {
    200: {
      description: 'Records retrieved successfully',
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/records/{id}',
  tags: ['Records'],
  security: [{ bearerAuth: [] }],
  request: {
    params: getRecordSchema.shape.params,
  },
  responses: {
    200: {
      description: 'Record retrieved successfully',
    },
    404: {
      description: 'Record not found',
    },
  },
});

registry.registerPath({
  method: 'patch',
  path: '/records/{id}',
  tags: ['Records'],
  security: [{ bearerAuth: [] }],
  request: {
    params: updateRecordSchema.shape.params,
    body: {
      content: {
        'application/json': {
          schema: updateRecordSchema.shape.body,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Record updated successfully',
    },
    404: {
      description: 'Record not found',
    },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/records/{id}',
  tags: ['Records'],
  security: [{ bearerAuth: [] }],
  request: {
    params: deleteRecordSchema.shape.params,
  },
  responses: {
    200: {
      description: 'Record deleted successfully',
    },
    404: {
      description: 'Record not found',
    },
  },
});

// All routes require authentication
router.use(authenticate);

// Routes
router.post('/', validate(createRecordSchema), recordsController.create);
router.get('/', validate(listRecordsSchema), recordsController.list);
router.get('/:id', validate(getRecordSchema), recordsController.getById);
router.patch('/:id', validate(updateRecordSchema), recordsController.update);
router.delete('/:id', validate(deleteRecordSchema), recordsController.delete);

export default router;
