import { Provider } from '@core/decorators/decorators';
import { Resource } from '../../domain/entities/resource.entity';
import { User } from '../../domain/entities/user.entity';
import { ResourceRepository } from '../../domain/repositories/resource.repository.interface';
import { TopicRepository } from '../../domain/repositories/topic.repository.interface';
import { PermissionContext } from '../../domain/strategies/permission.strategy';
import { CreateResourceDto, UpdateResourceDto, ResourceResponseDto } from '../dtos/resource.dto';
import { v4 as uuidv4 } from 'uuid';

@Provider()
export class ResourceApplicationService {
  constructor(
    private resourceRepository: ResourceRepository,
    private topicRepository: TopicRepository
  ) {}

  async createResource(createDto: CreateResourceDto, user: User): Promise<ResourceResponseDto> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canCreate(user)) {
      throw new Error('User does not have permission to create resources');
    }

    // Validate that topic exists
    const topicExists = await this.topicRepository.existsById(createDto.topicId);
    if (!topicExists) {
      throw new Error('Topic does not exist');
    }

    const newResource = new Resource(
      uuidv4(),
      createDto.topicId,
      createDto.url,
      createDto.description,
      createDto.type
    );

    const savedResource = await this.resourceRepository.save(newResource);
    return this.mapResourceToDto(savedResource);
  }

  async updateResource(id: string, updateDto: UpdateResourceDto, user: User): Promise<ResourceResponseDto> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canUpdate(user)) {
      throw new Error('User does not have permission to update resources');
    }

    const existingResource = await this.resourceRepository.findById(id);
    if (!existingResource) {
      throw new Error('Resource not found');
    }

    // Validate new topic if provided
    if (updateDto.topicId && updateDto.topicId !== existingResource.topicId) {
      const topicExists = await this.topicRepository.existsById(updateDto.topicId);
      if (!topicExists) {
        throw new Error('Topic does not exist');
      }
      existingResource.updateTopicId(updateDto.topicId);
    }

    if (updateDto.url) {
      existingResource.updateUrl(updateDto.url);
    }

    if (updateDto.description) {
      existingResource.updateDescription(updateDto.description);
    }

    if (updateDto.type) {
      existingResource.updateType(updateDto.type);
    }

    const savedResource = await this.resourceRepository.save(existingResource);
    return this.mapResourceToDto(savedResource);
  }

  async getResourceById(id: string, user: User): Promise<ResourceResponseDto | null> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read resources');
    }

    const resource = await this.resourceRepository.findById(id);
    return resource ? this.mapResourceToDto(resource) : null;
  }

  async getResourcesByTopicId(topicId: string, user: User): Promise<ResourceResponseDto[]> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read resources');
    }

    // Validate that topic exists
    const topicExists = await this.topicRepository.existsById(topicId);
    if (!topicExists) {
      throw new Error('Topic does not exist');
    }

    const resources = await this.resourceRepository.findByTopicId(topicId);
    return resources.map(resource => this.mapResourceToDto(resource));
  }

  async getAllResources(user: User): Promise<ResourceResponseDto[]> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canRead(user)) {
      throw new Error('User does not have permission to read resources');
    }

    const resources = await this.resourceRepository.findAll();
    return resources.map(resource => this.mapResourceToDto(resource));
  }

  async deleteResource(id: string, user: User): Promise<void> {
    const permissionContext = new PermissionContext(user);
    if (!permissionContext.canDelete(user)) {
      throw new Error('User does not have permission to delete resources');
    }

    const resourceExists = await this.resourceRepository.existsById(id);
    if (!resourceExists) {
      throw new Error('Resource not found');
    }

    await this.resourceRepository.delete(id);
  }

  private mapResourceToDto(resource: Resource): ResourceResponseDto {
    return {
      id: resource.id,
      topicId: resource.topicId,
      url: resource.url,
      description: resource.description,
      type: resource.type.type,
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt
    };
  }
}
