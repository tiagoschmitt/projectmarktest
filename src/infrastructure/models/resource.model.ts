import { DatabaseEntity } from '../database/in-memory-database';
import { ResourceTypeEnum } from '../../domain/value-objects/resource-type.value-object';

export interface ResourceModel extends DatabaseEntity {
  id: string;
  topicId: string;
  url: string;
  description: string;
  type: ResourceTypeEnum;
  createdAt: Date;
  updatedAt: Date;
}