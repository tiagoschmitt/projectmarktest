import { DatabaseEntity } from '../database/in-memory-database';

export interface TopicModel extends DatabaseEntity {
  id: string;
  topicId: string;
  name: string;
  content: string;
  version: number;
  parentTopicId: string | null;
  childTopicIds: string[];
  createdAt: Date;
  updatedAt: Date;
}
