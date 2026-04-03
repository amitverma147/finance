import { Router } from 'express';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { UsersRepository } from './users.repository.js';
import { db } from '../../database/db.js';
import { validate } from '../../common/middleware/validation.middleware.js';
import { authenticate } from '../../common/middleware/auth.middleware.js';
import { requireAdmin } from '../../common/guards/role.guard.js';
import {
  createUserSchema,
  updateUserSchema,
  updatePasswordSchema,
  getUserSchema,
  listUsersSchema,
  deleteUserSchema,
} from './users.schema.js';
import { registry } from '../../config/swagger.js';

// Initialize dependencies
const usersRepository = new UsersRepository(db);
const usersService = new UsersService(usersRepository);
const usersController = new UsersController(usersService);

const router = Router();

// OpenAPI documentation
registry.registerPath({
  method: 'post',
  path: '/users',
  tags: ['Users'],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: createUserSchema.shape.body,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'User created successfully',
    },
    403: {
      description: 'Forbidden - Admin only',
    },
    409: {
      description: 'User already exists',
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/users',
  tags: ['Users'],
  security: [{ bearerAuth: [] }],
  request: {
    query: listUsersSchema.shape.query,
  },
  responses: {
    200: {
      description: 'Users retrieved successfully',
    },
    403: {
      description: 'Forbidden - Admin only',
    },
  },
});

// All routes require authentication
router.use(authenticate);

// Routes
router.post('/', requireAdmin, validate(createUserSchema), usersController.create);
router.get('/', validate(listUsersSchema), usersController.list);
router.get('/:id', validate(getUserSchema), usersController.getById);
router.patch('/:id', validate(updateUserSchema), usersController.update);
router.patch('/:id/password', validate(updatePasswordSchema), usersController.updatePassword);
router.delete('/:id', requireAdmin, validate(deleteUserSchema), usersController.delete);

export default router;