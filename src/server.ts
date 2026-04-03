import { createApp } from './app.js';
import { PORT, NODE_ENV, isDevelopment } from './config/env.js';
import { logger } from './config/logger.js';
import { testConnection, closeConnection } from './database/db.js';
import { Server } from 'http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

let server: Server;
const currentFile = fileURLToPath(import.meta.url);
const distDir = path.dirname(currentFile);
const projectRoot = path.resolve(distDir, '..');

type CliCommand = {
  command: string;
  args: string[];
};

const cliCommands: Record<string, CliCommand> = {
  'db:generate': {
    command: path.join(projectRoot, 'node_modules', '.bin', 'drizzle-kit'),
    args: ['generate'],
  },
  'db:push': {
    command: path.join(projectRoot, 'node_modules', '.bin', 'drizzle-kit'),
    args: ['push'],
  },
  'db:studio': {
    command: path.join(projectRoot, 'node_modules', '.bin', 'drizzle-kit'),
    args: ['studio'],
  },
  'db:migrate': {
    command: process.execPath,
    args: [path.join(distDir, 'database', 'migrate.js')],
  },
  'db:seed': {
    command: process.execPath,
    args: [path.join(distDir, 'database', 'seed', 'seed.js')],
  },
  'docker:up': {
    command: 'docker',
    args: ['compose', 'up', '-d'],
  },
  'docker:down': {
    command: 'docker',
    args: ['compose', 'down'],
  },
  'docker:logs': {
    command: 'docker',
    args: ['compose', 'logs', '-f'],
  },
};

function runCliCommand(name: string, extraArgs: string[] = []) {
  const cliCommand = cliCommands[name];

  if (!cliCommand) {
    return false;
  }

  logger.info(`Running project command: ${name}`);

  const child = spawn(cliCommand.command, [...cliCommand.args, ...extraArgs], {
    stdio: 'inherit',
    cwd: projectRoot,
  });

  child.on('error', (error) => {
    logger.error(`Failed to run command "${name}":`, error);
    process.exit(1);
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }

    process.exit(code ?? 0);
  });

  return true;
}

async function startServer() {
  try {
    // Test database connection
    logger.info('Testing database connection...');
    const dbConnected = await testConnection();

    if (!dbConnected) {
      logger.error('Failed to connect to database. Exiting...');
      process.exit(1);
    }

    // Create Express app
    const app = createApp();

    // Start server
    server = app.listen(PORT, () => {
      logger.info('='.repeat(50));
      logger.info(`🚀 Finance Dashboard API is running`);
      logger.info('='.repeat(50));
      logger.info(`Environment: ${NODE_ENV}`);
      logger.info(`Port: ${PORT}`);
      logger.info(`API Base URL: http://localhost:${PORT}/api/v1`);
      logger.info(`API Documentation: http://localhost:${PORT}/api-docs`);
      logger.info(`Health Check: http://localhost:${PORT}/health`);
      logger.info('='.repeat(50));

      if (isDevelopment) {
        logger.info('');
        logger.info('Available Endpoints:');
        logger.info('  POST   /api/v1/auth/register');
        logger.info('  POST   /api/v1/auth/login');
        logger.info('  POST   /api/v1/auth/refresh');
        logger.info('  POST   /api/v1/auth/logout');
        logger.info('  GET    /api/v1/auth/me');
        logger.info('  GET    /api/v1/users');
        logger.info('  POST   /api/v1/users');
        logger.info('  GET    /api/v1/records');
        logger.info('  POST   /api/v1/records');
        logger.info('  GET    /api/v1/dashboard/summary');
        logger.info('  GET    /api/v1/dashboard/category-breakdown');
        logger.info('  GET    /api/v1/dashboard/trends');
        logger.info('  GET    /api/v1/dashboard/recent-activity');
        logger.info('='.repeat(50));
      }
    });

    // Handle server errors
    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use`);
      } else {
        logger.error('Server error:', error);
      }
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
async function gracefulShutdown(signal: string) {
  logger.info(`\n${signal} received. Starting graceful shutdown...`);

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');

      // Close database connection
      try {
        await closeConnection();
        logger.info('Database connection closed');
      } catch (error) {
        logger.error('Error closing database connection:', error);
      }

      logger.info('Graceful shutdown completed');
      process.exit(0);
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  } else {
    process.exit(0);
  }
}

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// Start the server
const [commandName, ...commandArgs] = process.argv.slice(2);

if (!runCliCommand(commandName, commandArgs)) {
  startServer();
}
