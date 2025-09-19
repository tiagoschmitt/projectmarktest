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
import { TopicApplicationService } from '../../application/services/topic-application.service';
import {
  CreateTopicDto,
  UpdateTopicDto,
} from '../../application/dtos/topic.dto';
import { UserRoleType } from 'src/domain/value-objects/user-role.value-object';

@Controller('/api/topics')
@UseAuth()
export class TopicController {
  constructor(private topicApplicationService: TopicApplicationService) {}

  @Post('/')
  @RequireRole(UserRoleType.EDITOR)
  async createTopic(req: Request, res: Response) {
    try {
      const createDto: CreateTopicDto = req.body;
      const user = req.currentUser;

      const topic = await this.topicApplicationService.createTopic(
        createDto,
        user
      );
      res.status(201).json(topic);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/:id')
  async getTopicById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.currentUser;

      const topic = await this.topicApplicationService.getTopicById(id, user);
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }

      res.json(topic);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/:id/versions')
  async getTopicVersions(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.currentUser;

      const versions = await this.topicApplicationService.getAllTopicVersions(
        id,
        user
      );
      res.json(versions);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/:id/versions/:version')
  async getTopicByVersion(req: Request, res: Response) {
    try {
      const { id, version } = req.params;
      const user = req.currentUser;

      const topic = await this.topicApplicationService.getTopicByVersion(
        id,
        parseInt(version),
        user
      );
      if (!topic) {
        return res.status(404).json({ error: 'Topic version not found' });
      }

      res.json(topic);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/:id/hierarchy')
  async getTopicHierarchy(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.currentUser;

      const hierarchy = await this.topicApplicationService.getTopicHierarchy(
        id,
        user
      );
      if (!hierarchy) {
        return res.status(404).json({ error: 'Topic not found' });
      }

      res.json(hierarchy);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/hierarchies/all')
  async getAllTopicHierarchies(req: Request, res: Response) {
    try {
      const user = req.currentUser;

      const hierarchies =
        await this.topicApplicationService.getAllTopicHierarchies(user);
      res.json(hierarchies);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Get('/:startId/path/:endId')
  async findShortestPath(req: Request, res: Response) {
    try {
      const { startId, endId } = req.params;
      const user = req.currentUser;

      const path = await this.topicApplicationService.findShortestPath(
        startId,
        endId,
        user
      );
      if (!path) {
        return res.status(404).json({ error: 'No path found between topics' });
      }

      res.json(path);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Put('/:id')
  async updateTopic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateDto: UpdateTopicDto = req.body;
      const user = req.currentUser;

      const topic = await this.topicApplicationService.updateTopic(
        id,
        updateDto,
        user
      );
      res.json(topic);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }

  @Delete('/:id')
  async deleteTopic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.currentUser;

      await this.topicApplicationService.deleteTopic(id, user);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Operation failed',
      });
    }
  }
}
