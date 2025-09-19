import { Topic } from '../entities/topic.entity';
import { v4 as uuidv4 } from 'uuid';

export interface TopicVersionData {
  name: string;
  content: string;
  parentTopicId?: string | null;
}

export class TopicVersionFactory {
  static createNewTopic(data: TopicVersionData): Topic {
    return new Topic(
      uuidv4(),
      data.name,
      data.content,
      1,
      data.parentTopicId || null
    );
  }

  static createNewVersion(existingTopic: Topic, data: TopicVersionData): Topic {
    return existingTopic.updateContent(data.name, data.content);
  }

  static createFromSnapshot(
    id: string,
    name: string,
    content: string,
    version: number,
    parentTopicId: string | null,
    childTopicIds: string[],
    createdAt: Date,
    updatedAt: Date
  ): Topic {
    return new Topic(
      id,
      name,
      content,
      version,
      parentTopicId,
      childTopicIds,
      createdAt,
      updatedAt
    );
  }
}