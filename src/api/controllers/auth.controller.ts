import { Controller, Post } from '../../core/decorators/decorators';
import { Request, Response } from 'express';
import { AuthService, LoginDto } from '../services/auth.service';
import { UserRoleType } from '../../domain/value-objects/user-role.value-object';

@Controller('/api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/login')
  async login(req: Request, res: Response) {
    try {
      const loginDto: LoginDto = req.body;

      if (!loginDto.email || !loginDto.password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const authResponse = await this.authService.login(loginDto);
      res.json(authResponse);
    } catch (error) {
      res.status(401).json({ error: error instanceof Error ? error.message : 'Authentication failed' });
    }
  }

  @Post('/register')
  async register(req: Request, res: Response) {
    try {
      const { email, name, password, role } = req.body;

      if (!email || !name || !password) {
        return res.status(400).json({ error: 'Email, name, and password are required' });
      }

      const userRole = role as UserRoleType || UserRoleType.VIEWER;

      // Validate role
      if (!Object.values(UserRoleType).includes(userRole)) {
        return res.status(400).json({ error: 'Invalid role' });
      }

      const authResponse = await this.authService.register(email, name, password, userRole);
      res.status(201).json(authResponse);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Registration failed' });
    }
  }
}
