import { Resource } from '../entities/resource.entity';

export interface IResourceRepository {
  findById(id: string): Promise<Resource | null>;
  findByTopicId(topicId: string): Promise<Resource[]>;
  findAll(): Promise<Resource[]>;
  save(resource: Resource): Promise<Resource>;
  delete(id: string): Promise<void>;
  existsById(id: string): Promise<boolean>;
}

export abstract class ResourceRepository implements IResourceRepository {
  abstract findById(id: string): Promise<Resource | null>;
  abstract findByTopicId(topicId: string): Promise<Resource[]>;
  abstract findAll(): Promise<Resource[]>;
  abstract save(resource: Resource): Promise<Resource>;
  abstract delete(id: string): Promise<void>;
  abstract existsById(id: string): Promise<boolean>;
}
