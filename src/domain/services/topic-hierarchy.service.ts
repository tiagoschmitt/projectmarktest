import { Provider } from '@core/decorators/decorators';
import { Topic } from '../entities/topic.entity';
import { TopicRepository } from '../repositories/topic.repository.interface';

export interface TopicNode {
  topic: Topic;
  children: TopicNode[];
}

@Provider()
export class TopicHierarchyService {
  constructor(private topicRepository: TopicRepository) {}

  async getTopicHierarchy(topicId: string): Promise<TopicNode | null> {
    const topic = await this.topicRepository.findById(topicId);
    if (!topic) {
      return null;
    }

    return await this.buildTopicTree(topic);
  }

  async getAllTopicHierarchies(): Promise<TopicNode[]> {
    const rootTopics = await this.topicRepository.findRootTopics();
    const hierarchies: TopicNode[] = [];

    for (const rootTopic of rootTopics) {
      const hierarchy = await this.buildTopicTree(rootTopic);
      hierarchies.push(hierarchy);
    }

    return hierarchies;
  }

  async validateHierarchy(parentId: string, childId: string): Promise<boolean> {
    if (parentId === childId) {
      return false;
    }

    const ancestors = await this.getAncestors(parentId);
    return !ancestors.some((ancestor) => ancestor.id === childId);
  }

  async getAncestors(topicId: string): Promise<Topic[]> {
    const ancestors: Topic[] = [];
    let currentTopic = await this.topicRepository.findById(topicId);

    while (currentTopic && currentTopic.parentTopicId) {
      const parent = await this.topicRepository.findById(
        currentTopic.parentTopicId
      );
      if (parent) {
        ancestors.push(parent);
        currentTopic = parent;
      } else {
        break;
      }
    }

    return ancestors;
  }

  async getDescendants(topicId: string): Promise<Topic[]> {
    const descendants: Topic[] = [];
    const children = await this.topicRepository.findByParentId(topicId);

    for (const child of children) {
      descendants.push(child);
      const childDescendants = await this.getDescendants(child.id);
      descendants.push(...childDescendants);
    }

    return descendants;
  }

  private async buildTopicTree(topic: Topic): Promise<TopicNode> {
    const children = await this.topicRepository.findByParentId(topic.id);
    const childNodes: TopicNode[] = [];

    for (const child of children) {
      const childNode = await this.buildTopicTree(child);
      childNodes.push(childNode);
    }

    return {
      topic,
      children: childNodes,
    };
  }
}
