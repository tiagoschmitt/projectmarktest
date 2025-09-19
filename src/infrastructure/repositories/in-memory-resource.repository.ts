import { Provider } from '@core/decorators/decorators';
import { Resource } from '../../domain/entities/resource.entity';
import { IResourceRepository, ResourceRepository } from '../../domain/repositories/resource.repository.interface';
import { InMemoryDatabase } from '../database/in-memory-database';
import { ResourceModel } from '../models/resource.model';

@Provider()
export class InMemoryResourceRepository extends ResourceRepository implements IResourceRepository {
  private readonly tableName = 'resources';
  private database: InMemoryDatabase;

  constructor() {
    super();
    this.database = InMemoryDatabase.getInstance();
  }

  async findById(id: string): Promise<Resource | null> {
    const resource = this.database.findById<ResourceModel>(this.tableName, id);
    return resource ? this.mapModelToDomain(resource) : null;
  }

  async findByTopicId(topicId: string): Promise<Resource[]> {
    const resources = this.database.find<ResourceModel>(this.tableName, {
      where: { topicId },
      orderBy: { createdAt: 'DESC' }
    });
    return resources.map(resource => this.mapModelToDomain(resource));
  }

  async findAll(): Promise<Resource[]> {
    const resources = this.database.find<ResourceModel>(this.tableName, {
      orderBy: { createdAt: 'DESC' }
    });
    return resources.map(resource => this.mapModelToDomain(resource));
  }

  async save(resource: Resource): Promise<Resource> {
    const model = this.mapDomainToModel(resource);
    const savedModel = this.database.save(this.tableName, model);
    return this.mapModelToDomain(savedModel);
  }

  async delete(id: string): Promise<void> {
    this.database.delete(this.tableName, id);
  }

  async existsById(id: string): Promise<boolean> {
    const resource = this.database.findById<ResourceModel>(this.tableName, id);
    return resource !== null;
  }

  private mapModelToDomain(model: ResourceModel): Resource {
    return new Resource(
      model.id,
      model.topicId,
      model.url,
      model.description,
      model.type,
      model.createdAt,
      model.updatedAt
    );
  }

  private mapDomainToModel(resource: Resource): ResourceModel {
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
