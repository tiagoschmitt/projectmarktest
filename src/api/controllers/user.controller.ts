import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  UseAuth,
  RequireRole,
} from '../../core/decorators/decorators';
import { Request, Response } from 'express';
import { UserApplicationService } from '../../application/services/user-application.service';
import { CreateUserDto, UpdateUserDto } from '../../application/dtos/user.dto';
import { UserRoleType } from '../../domain/value-objects/user-role.value-object';

@Controller('/api/users')
@UseAuth()
export class UserController {
  constructor(private userApplicationService: UserApplicationService) {}

  @Post('/')
  @RequireRole(UserRoleType.ADMIN)
  async createUser(req: Request, res: Response) {
    try {
      const createDto: CreateUserDto = req.body;
      const currentUser = req.currentUser;

      const user = await this.userApplicationService.createUser(
        createDto,
        currentUser
      );
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/')
  @RequireRole(UserRoleType.ADMIN)
  async getAllUsers(req: Request, res: Response) {
    try {
      const currentUser = req.currentUser;

      const users = await this.userApplicationService.getAllUsers(currentUser);
      res.json(users);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/:id')
  @RequireRole(UserRoleType.ADMIN)
  async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const currentUser = req.currentUser;

      const user = await this.userApplicationService.getUserById(
        id,
        currentUser
      );
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/profile/me')
  async getCurrentUser(req: Request, res: Response) {
    try {
      const currentUser = req.currentUser;

      const user = await this.userApplicationService.getUserById(
        currentUser.id,
        currentUser
      );
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Put('/:id')
  @RequireRole(UserRoleType.ADMIN)
  async updateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateDto: UpdateUserDto = req.body;
      const currentUser = req.currentUser;

      const user = await this.userApplicationService.updateUser(
        id,
        updateDto,
        currentUser
      );
      res.json(user);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Delete('/:id')
  @RequireRole(UserRoleType.ADMIN)
  async deleteUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const currentUser = req.currentUser;

      await this.userApplicationService.deleteUser(id, currentUser);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }
}
