import { BaseEntity } from './base.entity';
import { ResourceType, ResourceTypeEnum } from '../value-objects/resource-type.value-object';

export class Resource extends BaseEntity {
  private _topicId: string;
  private _url: string;
  private _description: string;
  private _type: ResourceType;

  constructor(
    id: string,
    topicId: string,
    url: string,
    description: string,
    type: ResourceTypeEnum,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this.validateUrl(url);
    this.validateDescription(description);

    this._topicId = topicId;
    this._url = url;
    this._description = description;
    this._type = new ResourceType(type);
  }

  get topicId(): string {
    return this._topicId;
  }

  get url(): string {
    return this._url;
  }

  get description(): string {
    return this._description;
  }

  get type(): ResourceType {
    return this._type;
  }

  updateUrl(url: string): void {
    this.validateUrl(url);
    this._url = url;
    this.updateTimestamp();
  }

  updateDescription(description: string): void {
    this.validateDescription(description);
    this._description = description;
    this.updateTimestamp();
  }

  updateType(type: ResourceTypeEnum): void {
    this._type = new ResourceType(type);
    this.updateTimestamp();
  }

  updateTopicId(topicId: string): void {
    if (!topicId || topicId.trim().length === 0) {
      throw new Error('Topic ID cannot be empty');
    }
    this._topicId = topicId;
    this.updateTimestamp();
  }

  private validateUrl(url: string): void {
    if (!url || url.trim().length === 0) {
      throw new Error('Resource URL cannot be empty');
    }

    try {
      new URL(url);
    } catch {
      throw new Error('Invalid URL format');
    }
  }

  private validateDescription(description: string): void {
    if (!description || description.trim().length === 0) {
      throw new Error('Resource description cannot be empty');
    }
    if (description.length > 500) {
      throw new Error('Resource description cannot exceed 500 characters');
    }
  }
}