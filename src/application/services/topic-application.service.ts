import { Provider } from '@core/decorators/decorators';
import { Topic } from '../../domain/entities/topic.entity';
import { User } from '../../domain/entities/user.entity';
import { TopicRepository } from '../../domain/repositories/topic.repository.interface';
import { TopicHierarchyService, TopicNode } from '../../domain/services/topic-hierarchy.service';
import { PathFindingService } from '../../domain/services/path-finding.service';
import { TopicVersionFactory } from '../../domain/factories/topic-version.factory';
import { PermissionContext } from '../../domain/strategies/permission.strategy';
import { TopicVersion } from '../../domain/value-objects/topic-version.value-object';
import {
  CreateTopicDto,
  UpdateTopicDto,
  TopicResponseDto,
  TopicHierarchyDto,
  TopicPathDto,
  TopicVersionDto
} from '../dtos/topic.dto';

@Provider()
export class TopicApplicationService {
  constructor(
    private topicRepository: TopicRepository,
    private topicHierarchyService: TopicHierarchyService,
    private pathFindingService: PathFindingService
  ) {}

  async createTopic(createDto: CreateTopicDto, user: User): Promise<TopicResponseDto> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canCreate(user)) {
      throw new Error('User does not have permission to create topics');
    }

    // Validate parent topic if provided
    if (createDto.parentTopicId) {
      const parentExists = await this.topicRepository.existsById(createDto.parentTopicId);
      if (!parentExists) {
        throw new Error('Parent topic does not exist');
      }
    }

    const newTopic = TopicVersionFactory.createNewTopic({
      name: createDto.name,
      content: createDto.content,
      parentTopicId: createDto.parentTopicId
    });

    const savedTopic = await this.topicRepository.save(newTopic);

    // Update parent's child list if applicable
    if (createDto.parentTopicId) {
      const parentTopic = await this.topicRepository.findById(createDto.parentTopicId);
      if (parentTopic) {
        const updatedParent = parentTopic.addChild(savedTopic.id);
        await this.topicRepository.save(updatedParent);
      }
    }

    return this.mapTopicToDto(savedTopic);
  }

  async updateTopic(id: string, updateDto: UpdateTopicDto, user: User): Promise<TopicResponseDto> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canUpdate(user)) {
      throw new Error('User does not have permission to update topics');
    }

    const existingTopic = await this.topicRepository.findById(id);
    if (!existingTopic) {
      throw new Error('Topic not found');
    }

    const updatedTopic = TopicVersionFactory.createNewVersion(existingTopic, {
      name: updateDto.name,
      content: updateDto.content,
      parentTopicId: existingTopic.parentTopicId
    });

    const savedTopic = await this.topicRepository.save(updatedTopic);
    return this.mapTopicToDto(savedTopic);
  }

  async getTopicById(id: string, user: User): Promise<TopicResponseDto | null> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read topics');
    }

    const topic = await this.topicRepository.findById(id);
    return topic ? this.mapTopicToDto(topic) : null;
  }

  async getTopicByVersion(id: string, version: number, user: User): Promise<TopicResponseDto | null> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read topics');
    }

    const topicVersion = new TopicVersion(version);
    const topic = await this.topicRepository.findByVersion(id, topicVersion);
    return topic ? this.mapTopicToDto(topic) : null;
  }

  async getAllTopicVersions(id: string, user: User): Promise<TopicVersionDto[]> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read topics');
    }

    const versions = await this.topicRepository.getAllVersions(id);
    return versions.map(topic => ({
      id: topic.id,
      name: topic.name,
      content: topic.content,
      version: topic.version.value,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt
    }));
  }

  async getTopicHierarchy(id: string, user: User): Promise<TopicHierarchyDto | null> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read topics');
    }

    const hierarchy = await this.topicHierarchyService.getTopicHierarchy(id);
    return hierarchy ? this.mapTopicNodeToHierarchyDto(hierarchy) : null;
  }

  async getAllTopicHierarchies(user: User): Promise<TopicHierarchyDto[]> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read topics');
    }

    const hierarchies = await this.topicHierarchyService.getAllTopicHierarchies();
    return hierarchies.map(hierarchy => this.mapTopicNodeToHierarchyDto(hierarchy));
  }

  async findShortestPath(startId: string, endId: string, user: User): Promise<TopicPathDto | null> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read topics');
    }

    const path = await this.pathFindingService.findShortestPath(startId, endId);
    return path ? {
      path: path.path.map(topic => this.mapTopicToDto(topic)),
      distance: path.distance
    } : null;
  }

  async deleteTopic(id: string, user: User): Promise<void> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canDelete(user)) {
      throw new Error('User does not have permission to delete topics');
    }

    const topic = await this.topicRepository.findById(id);
    if (!topic) {
      throw new Error('Topic not found');
    }

    // Check if topic has children
    if (topic.hasChildren) {
      throw new Error('Cannot delete topic with children. Remove children first.');
    }

    // Remove from parent's child list
    if (topic.parentTopicId) {
      const parentTopic = await this.topicRepository.findById(topic.parentTopicId);
      if (parentTopic) {
        const updatedParent = parentTopic.removeChild(id);
        await this.topicRepository.save(updatedParent);
      }
    }

    await this.topicRepository.delete(id);
  }

  private mapTopicToDto(topic: Topic): TopicResponseDto {
    return {
      id: topic.id,
      name: topic.name,
      content: topic.content,
      version: topic.version.value,
      parentTopicId: topic.parentTopicId,
      childTopicIds: topic.childTopicIds,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt
    };
  }

  private mapTopicNodeToHierarchyDto(node: TopicNode): TopicHierarchyDto {
    return {
      topic: this.mapTopicToDto(node.topic),
      children: node.children.map(child => this.mapTopicNodeToHierarchyDto(child))
    };
  }
}
