import { Provider } from '@core/decorators/decorators';
import { Topic } from '../../domain/entities/topic.entity';
import { ITopicRepository, TopicRepository } from '../../domain/repositories/topic.repository.interface';
import { TopicVersion } from '../../domain/value-objects/topic-version.value-object';
import { InMemoryDatabase } from '../database/in-memory-database';
import { TopicModel } from '../models/topic.model';

@Provider()
export class InMemoryTopicRepository extends TopicRepository implements ITopicRepository {
  private readonly tableName = 'topics';
  private database: InMemoryDatabase;

  constructor() {
    super();
    this.database = InMemoryDatabase.getInstance();
  }

  async findById(id: string): Promise<Topic | null> {
    // Find the latest version of the topic
    const topics = this.database.find<TopicModel>(this.tableName, {
      where: { topicId: id },
      orderBy: { version: 'DESC' },
      limit: 1
    });

    return topics.length > 0 ? this.mapModelToDomain(topics[0]) : null;
  }

  async findByVersion(id: string, version: TopicVersion): Promise<Topic | null> {
    const topic = this.database.findOne<TopicModel>(this.tableName, {
      where: { topicId: id, version: version.value }
    });

    return topic ? this.mapModelToDomain(topic) : null;
  }

  async findByParentId(parentId: string): Promise<Topic[]> {
    const topics = this.database.find<TopicModel>(this.tableName, {
      where: { parentTopicId: parentId },
      orderBy: { version: 'DESC' }
    });

    // Group by id and take the latest version of each
    const latestVersions = new Map<string, TopicModel>();
    topics.forEach(topic => {
      if (!latestVersions.has(topic.topicId) || topic.version > latestVersions.get(topic.topicId)!.version) {
        latestVersions.set(topic.topicId, topic);
      }
    });

    return Array.from(latestVersions.values()).map(topic => this.mapModelToDomain(topic));
  }

  async findRootTopics(): Promise<Topic[]> {
    const topics = this.database.find<TopicModel>(this.tableName, {
      where: { parentTopicId: null },
      orderBy: { version: 'DESC' }
    });

    // Group by id and take the latest version of each
    const latestVersions = new Map<string, TopicModel>();
    topics.forEach(topic => {
      if (!latestVersions.has(topic.topicId) || topic.version > latestVersions.get(topic.topicId)!.version) {
        latestVersions.set(topic.topicId, topic);
      }
    });

    return Array.from(latestVersions.values()).map(topic => this.mapModelToDomain(topic));
  }

  async getAllVersions(id: string): Promise<Topic[]> {
    const topics = this.database.find<TopicModel>(this.tableName, {
      where: { topicId: id },
      orderBy: { version: 'DESC' }
    });

    return topics.map(topic => this.mapModelToDomain(topic));
  }

  async save(topic: Topic): Promise<Topic> {
    const model = this.mapDomainToModel(topic);
    const savedModel = this.database.save(this.tableName, model);
    return this.mapModelToDomain(savedModel);
  }

  async delete(id: string): Promise<void> {
    // Delete all versions of the topic
    this.database.deleteMany<TopicModel>(this.tableName, {
      where: { topicId: id }
    });
  }

  async existsById(id: string): Promise<boolean> {
    const count = this.database.count<TopicModel>(this.tableName, {
      where: { topicId: id }
    });
    return count > 0;
  }

  async findByName(name: string): Promise<Topic[]> {
    const topics = this.database.find<TopicModel>(this.tableName, {
      where: { name },
      orderBy: { version: 'DESC' }
    });

    // Group by id and take the latest version of each
    const latestVersions = new Map<string, TopicModel>();
    topics.forEach(topic => {
      if (!latestVersions.has(topic.topicId) || topic.version > latestVersions.get(topic.topicId)!.version) {
        latestVersions.set(topic.topicId, topic);
      }
    });

    return Array.from(latestVersions.values()).map(topic => this.mapModelToDomain(topic));
  }

  private mapModelToDomain(model: TopicModel): Topic {
    return new Topic(
      model.topicId,
      model.name,
      model.content,
      model.version,
      model.parentTopicId,
      model.childTopicIds || [],
      model.createdAt,
      model.updatedAt
    );
  }

  private mapDomainToModel(topic: Topic): TopicModel {
    const recordId = `${topic.id}:v${topic.version.value}`;
    return {
      id: recordId,
      topicId: topic.id,
      name: topic.name,
      content: topic.content,
      version: topic.version.value,
      parentTopicId: topic.parentTopicId,
      childTopicIds: topic.childTopicIds,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt
    };
  }
}
