import { Provider } from '@core/decorators/decorators';
import { Topic } from '../entities/topic.entity';
import { TopicRepository } from '../repositories/topic.repository.interface';

export interface TopicPath {
  path: Topic[];
  distance: number;
}

@Provider()
export class PathFindingService {
  constructor(private topicRepository: TopicRepository) {}

  async findShortestPath(
    startTopicId: string,
    endTopicId: string
  ): Promise<TopicPath | null> {
    if (startTopicId === endTopicId) {
      const topic = await this.topicRepository.findById(startTopicId);
      return topic ? { path: [topic], distance: 0 } : null;
    }

    const visited = new Set<string>();
    const queue: { topicId: string; path: string[]; distance: number }[] = [];

    queue.push({ topicId: startTopicId, path: [startTopicId], distance: 0 });
    visited.add(startTopicId);

    while (queue.length > 0) {
      const current = queue.shift()!;

      if (current.topicId === endTopicId) {
        const topicPath: Topic[] = [];

        for (const topicId of current.path) {
          const topic = await this.topicRepository.findById(topicId);
          if (topic) {
            topicPath.push(topic);
          }
        }

        return { path: topicPath, distance: current.distance };
      }

      const neighbors = await this.getNeighbors(current.topicId);

      for (const neighborId of neighbors) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push({
            topicId: neighborId,
            path: [...current.path, neighborId],
            distance: current.distance + 1,
          });
        }
      }
    }

    return null;
  }

  async findAllPaths(
    startTopicId: string,
    endTopicId: string,
    maxDepth: number = 10
  ): Promise<TopicPath[]> {
    const allPaths: TopicPath[] = [];
    const visited = new Set<string>();

    await this.dfsAllPaths(
      startTopicId,
      endTopicId,
      [startTopicId],
      visited,
      allPaths,
      0,
      maxDepth
    );

    return allPaths.sort((a, b) => a.distance - b.distance);
  }

  private async dfsAllPaths(
    currentId: string,
    targetId: string,
    currentPath: string[],
    visited: Set<string>,
    allPaths: TopicPath[],
    currentDepth: number,
    maxDepth: number
  ): Promise<void> {
    if (currentDepth > maxDepth) {
      return;
    }

    if (currentId === targetId) {
      const topicPath: Topic[] = [];
      for (const topicId of currentPath) {
        const topic = await this.topicRepository.findById(topicId);
        if (topic) {
          topicPath.push(topic);
        }
      }
      allPaths.push({ path: topicPath, distance: currentPath.length - 1 });
      return;
    }

    visited.add(currentId);

    const neighbors = await this.getNeighbors(currentId);
    for (const neighborId of neighbors) {
      if (!visited.has(neighborId)) {
        await this.dfsAllPaths(
          neighborId,
          targetId,
          [...currentPath, neighborId],
          new Set(visited),
          allPaths,
          currentDepth + 1,
          maxDepth
        );
      }
    }
  }

  private async getNeighbors(topicId: string): Promise<string[]> {
    const topic = await this.topicRepository.findById(topicId);
    if (!topic) {
      return [];
    }

    const neighbors: string[] = [];

    if (topic.parentTopicId) {
      neighbors.push(topic.parentTopicId);
    }

    neighbors.push(...topic.childTopicIds);

    return neighbors;
  }
}
