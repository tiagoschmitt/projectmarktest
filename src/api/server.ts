import express from 'express';
import { routes } from '../core/routes';
import { container } from '@core/di/container';
import { DatabaseInitializer } from '../config/in-memory-database';
import { errorHandler } from './middlewares/error.middleware';
import { AuthMiddleware } from './middlewares/auth.middleware';
import { AuthService } from './services/auth.service';
import { UserApplicationService } from '../application/services/user-application.service';
import { InMemoryTopicRepository } from '../infrastructure/repositories/in-memory-topic.repository';
import { InMemoryResourceRepository } from '../infrastructure/repositories/in-memory-resource.repository';
import { InMemoryUserRepository } from '../infrastructure/repositories/in-memory-user.repository';
import { TopicRepository } from '../domain/repositories/topic.repository.interface';
import { ResourceRepository } from '../domain/repositories/resource.repository.interface';
import { UserRepository } from '../domain/repositories/user.repository.interface';

import { User } from '../domain/entities/user.entity';

declare global {
  namespace Express {
    interface Request {
      currentUser: User;
    }
  }
}

const app = express();
const dbInitializer = new DatabaseInitializer();

// Register DI container
container.register();

// Bind repository abstractions to concrete implementations
container.override(
  TopicRepository as any,
  container.resolve(InMemoryTopicRepository)
);
container.override(
  ResourceRepository as any,
  container.resolve(InMemoryResourceRepository)
);
container.override(
  UserRepository as any,
  container.resolve(InMemoryUserRepository)
);

// Express middleware
app.use(express.json());

// Create auth middleware after container is registered
const authService = container.resolve(AuthService);
const userApplicationService = container.resolve(UserApplicationService);
const authMiddleware = AuthMiddleware.create(
  authService,
  userApplicationService
);
const roleChecker = AuthMiddleware.roleChecker;

// API routes (auth managed via decorators)
const router = routes({ authMiddleware, roleChecker });

// Apply all routes
app.use(router);

// Error handling middleware should be last
app.use(errorHandler);

// Initialize in-memory database and start server
async function startServer() {
  try {
    await dbInitializer.initialize();

    app.listen(3000, () => {
      console.log('API Server running on http://localhost:3000');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
