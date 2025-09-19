import { Topic } from '../entities/topic.entity';
import { TopicVersion } from '../value-objects/topic-version.value-object';

export interface ITopicRepository {
  findById(id: string): Promise<Topic | null>;
  findByVersion(id: string, version: TopicVersion): Promise<Topic | null>;
  findByParentId(parentId: string): Promise<Topic[]>;
  findRootTopics(): Promise<Topic[]>;
  getAllVersions(id: string): Promise<Topic[]>;
  save(topic: Topic): Promise<Topic>;
  delete(id: string): Promise<void>;
  existsById(id: string): Promise<boolean>;
  findByName(name: string): Promise<Topic[]>;
}

export abstract class TopicRepository implements ITopicRepository {
  abstract findById(id: string): Promise<Topic | null>;
  abstract findByVersion(id: string, version: TopicVersion): Promise<Topic | null>;
  abstract findByParentId(parentId: string): Promise<Topic[]>;
  abstract findRootTopics(): Promise<Topic[]>;
  abstract getAllVersions(id: string): Promise<Topic[]>;
  abstract save(topic: Topic): Promise<Topic>;
  abstract delete(id: string): Promise<void>;
  abstract existsById(id: string): Promise<boolean>;
  abstract findByName(name: string): Promise<Topic[]>;
}
