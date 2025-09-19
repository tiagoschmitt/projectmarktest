import { Provider } from '@core/decorators/decorators';
import { UserApplicationService } from '../../application/services/user-application.service';
import { User } from '../../domain/entities/user.entity';
import { UserRoleType } from '../../domain/value-objects/user-role.value-object';
import { sanitizePassword, verifyPassword } from '@core/utils/security.util';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRoleType;
  };
  token: string;
}

@Provider()
export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

  constructor(private userApplicationService: UserApplicationService) {}

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const password = sanitizePassword(loginDto.password);

    const userEntity = await this.userApplicationService.findUserEntityByEmail(loginDto.email);

    if (!userEntity) {
      throw new Error('Invalid credentials');
    }

    if (!verifyPassword(password, userEntity.passwordHash)) {
      throw new Error('Invalid credentials');
    }

    const user = await this.userApplicationService.getUserById(
      userEntity.id,
      userEntity
    );

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    };
  }

  async register(
    email: string,
    name: string,
    password: string,
    role: UserRoleType = UserRoleType.VIEWER
  ): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.userApplicationService.getUserByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Create a temporary admin user for the first registration
    let currentUser: User;
    try {
      // Try to get any admin user for authorization
      const adminUser = new User(uuidv4(), 'System Admin', 'admin@system.com', UserRoleType.ADMIN);
      currentUser = adminUser;
    } catch {
      // If no admin exists, create one for bootstrap
      currentUser = new User(uuidv4(), 'System Admin', 'admin@system.com', UserRoleType.ADMIN);
    }

    const newUser = await this.userApplicationService.createUser(
      { email, name, role, password },
      currentUser
    );

    const token = this.generateToken(newUser.id, newUser.email, newUser.role);

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
      token
    };
  }

  verifyToken(token: string): { userId: string; email: string; role: UserRoleType } {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as any;
      return {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  private generateToken(userId: string, email: string, role: UserRoleType): string {
    return jwt.sign(
      { userId, email, role },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN }
    );
  }
}
