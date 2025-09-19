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
import { ResourceApplicationService } from '../../application/services/resource-application.service';
import {
  CreateResourceDto,
  UpdateResourceDto,
} from '../../application/dtos/resource.dto';
import { UserRoleType } from 'src/domain/value-objects/user-role.value-object';

@Controller('/api/resources')
@UseAuth()
export class ResourceController {
  constructor(private resourceApplicationService: ResourceApplicationService) {}

  @Post('/')
  @RequireRole(UserRoleType.EDITOR)
  async createResource(req: Request, res: Response) {
    try {
      const createDto: CreateResourceDto = req.body;
      const user = req.currentUser;

      const resource = await this.resourceApplicationService.createResource(
        createDto,
        user
      );
      res.status(201).json(resource);
    } catch (error) {
      res
        .status(400)
        .json({
          error: error instanceof Error ? error.message : 'Operation failed',
        });
    }
  }

  @Get('/')
  async getAllResources(req: Request, res: Response) {
    try {
      const user = req.currentUser;

      const resources = await this.resourceApplicationService.getAllResources(
        user
      );
      res.json(resources);
    } catch (error) {
      res
        .status(400)
        .json({
          error: error instanceof Error ? error.message : 'Operation failed',
        });
    }
  }

  @Get('/:id')
  async getResourceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.currentUser;

      const resource = await this.resourceApplicationService.getResourceById(
        id,
        user
      );
      if (!resource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      res.json(resource);
    } catch (error) {
      res
        .status(400)
        .json({
          error: error instanceof Error ? error.message : 'Operation failed',
        });
    }
  }

  @Get('/topic/:topicId')
  async getResourcesByTopicId(req: Request, res: Response) {
    try {
      const { topicId } = req.params;
      const user = req.currentUser;

      const resources =
        await this.resourceApplicationService.getResourcesByTopicId(
          topicId,
          user
        );
      res.json(resources);
    } catch (error) {
      res
        .status(400)
        .json({
          error: error instanceof Error ? error.message : 'Operation failed',
        });
    }
  }

  @Put('/:id')
  async updateResource(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateDto: UpdateResourceDto = req.body;
      const user = req.currentUser;

      const resource = await this.resourceApplicationService.updateResource(
        id,
        updateDto,
        user
      );
      res.json(resource);
    } catch (error) {
      res
        .status(400)
        .json({
          error: error instanceof Error ? error.message : 'Operation failed',
        });
    }
  }

  @Delete('/:id')
  async deleteResource(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.currentUser;

      await this.resourceApplicationService.deleteResource(id, user);
      res.status(204).send();
    } catch (error) {
      res
        .status(400)
        .json({
          error: error instanceof Error ? error.message : 'Operation failed',
        });
    }
  }
}
