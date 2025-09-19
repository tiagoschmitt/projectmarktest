import { PathFindingService } from '../../../domain/services/path-finding.service';
import { Topic } from '../../../domain/entities/topic.entity';
import { TopicRepository } from '../../../domain/repositories/topic.repository.interface';

describe('PathFindingService', () => {
  let pathFindingService: PathFindingService;
  let mockTopicRepository: jest.Mocked<TopicRepository>;

  beforeEach(() => {
    mockTopicRepository = {
      findById: jest.fn(),
      findByVersion: jest.fn(),
      findByParentId: jest.fn(),
      findRootTopics: jest.fn(),
      getAllVersions: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
      findByName: jest.fn(),
    } as unknown as jest.Mocked<TopicRepository>;
    pathFindingService = new PathFindingService(mockTopicRepository);
  });

  describe('findShortestPath', () => {
    it('should return path with single topic when start equals end', async () => {
      const topic = new Topic('1', 'Topic 1', 'Content 1');
      mockTopicRepository.findById.mockResolvedValue(topic);

      const result = await pathFindingService.findShortestPath('1', '1');

      expect(result).toEqual({
        path: [topic],
        distance: 0
      });
    });

    it('should return null when start topic does not exist', async () => {
      mockTopicRepository.findById.mockResolvedValue(null);

      const result = await pathFindingService.findShortestPath('1', '2');

      expect(result).toBeNull();
    });

    it('should find direct path between parent and child', async () => {
      const parentTopic = new Topic('1', 'Parent', 'Parent content', 1, null, ['2']);
      const childTopic = new Topic('2', 'Child', 'Child content', 1, '1');

      mockTopicRepository.findById.mockImplementation(async (id: string) => {
        switch (id) {
          case '1':
            return parentTopic;
          case '2':
            return childTopic;
          default:
            return null;
        }
      });

      const result = await pathFindingService.findShortestPath('1', '2');

      expect(result).toEqual({
        path: [parentTopic, childTopic],
        distance: 1
      });
    });

    it('should find path through multiple levels', async () => {
      const topic1 = new Topic('1', 'Topic 1', 'Content 1', 1, null, ['2']);
      const topic2 = new Topic('2', 'Topic 2', 'Content 2', 1, '1', ['3']);
      const topic3 = new Topic('3', 'Topic 3', 'Content 3', 1, '2');

      // Mock the findById calls for BFS traversal
      mockTopicRepository.findById
        .mockImplementation(async (id: string) => {
          switch (id) {
            case '1': return topic1;
            case '2': return topic2;
            case '3': return topic3;
            default: return null;
          }
        });

      const result = await pathFindingService.findShortestPath('1', '3');

      expect(result).toEqual({
        path: [topic1, topic2, topic3],
        distance: 2
      });
    });

    it('should return null when no path exists', async () => {
      const topic1 = new Topic('1', 'Topic 1', 'Content 1');
      const topic2 = new Topic('2', 'Topic 2', 'Content 2');

      mockTopicRepository.findById
        .mockImplementation(async (id: string) => {
          switch (id) {
            case '1': return topic1;
            case '2': return topic2;
            default: return null;
          }
        });

      const result = await pathFindingService.findShortestPath('1', '2');

      expect(result).toBeNull();
    });
  });

  describe('findAllPaths', () => {
    it('should find all possible paths between topics', async () => {
      // Create a diamond-shaped graph: 1 -> {2, 3} -> 4
      const topic1 = new Topic('1', 'Topic 1', 'Content 1', 1, null, ['2', '3']);
      const topic2 = new Topic('2', 'Topic 2', 'Content 2', 1, '1', ['4']);
      const topic3 = new Topic('3', 'Topic 3', 'Content 3', 1, '1', ['4']);
      let topic4 = new Topic('4', 'Topic 4', 'Content 4', 1, null, []); // Multiple parents

      // Update topic4 to have multiple parents for this test
      topic4 = topic4.setParent('2'); // For simplicity, just set one parent in the entity

      mockTopicRepository.findById
        .mockImplementation(async (id: string) => {
          switch (id) {
            case '1': return topic1;
            case '2': return topic2;
            case '3': return topic3;
            case '4': return topic4;
            default: return null;
          }
        });

      const result = await pathFindingService.findAllPaths('1', '4', 5);

      expect(result.length).toBeGreaterThan(0);
      expect(result[0].distance).toBeLessThanOrEqual(result[result.length - 1].distance);
    });
  });
});
