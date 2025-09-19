import { ResourceTypeEnum } from '../../domain/value-objects/resource-type.value-object';

export interface CreateResourceDto {
  topicId: string;
  url: string;
  description: string;
  type: ResourceTypeEnum;
}

export interface UpdateResourceDto {
  url?: string;
  description?: string;
  type?: ResourceTypeEnum;
  topicId?: string;
}

export interface ResourceResponseDto {
  id: string;
  topicId: string;
  url: string;
  description: string;
  type: ResourceTypeEnum;
  createdAt: Date;
  updatedAt: Date;
}