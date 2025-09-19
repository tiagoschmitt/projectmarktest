import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { UserApplicationService } from '../../application/services/user-application.service';
import { User } from '../../domain/entities/user.entity';
import { UserRoleType } from '../../domain/value-objects/user-role.value-object';

// Extend Express Request type to include currentUser
declare global {
  namespace Express {
    interface Request {
      currentUser: User;
    }
  }
}

export class AuthMiddleware {
  constructor(
    private authService: AuthService,
    private userApplicationService: UserApplicationService
  ) {}

  async authenticate(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Authorization token required' });
        return;
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      // Verify the token
      const tokenPayload = this.authService.verifyToken(token);

      // Get the full user object
      const userDto = await this.userApplicationService.getUserByEmail(
        tokenPayload.email
      );

      if (!userDto) {
        res.status(401).json({ error: 'User not found' });
        return;
      }

      // Convert DTO to domain entity for use in business logic
      const user = new User(
        userDto.id,
        userDto.name,
        userDto.email,
        userDto.role,
        '',
        userDto.createdAt,
        userDto.updatedAt
      );

      req.currentUser = user;
      next();
    } catch (error) {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  static create(
    authService: AuthService,
    userApplicationService: UserApplicationService
  ) {
    const middleware = new AuthMiddleware(authService, userApplicationService);
    return middleware.authenticate.bind(middleware);
  }

  static roleChecker(requiredRoles: UserRoleType[]) {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!req.currentUser) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const userRole = req.currentUser.role.role;
      if (
        userRole !== UserRoleType.ADMIN &&
        !requiredRoles.includes(userRole)
      ) {
        return res.status(403).json({ error: 'Forbidden: insufficient role' });
      }

      next();
    };
  }
}
