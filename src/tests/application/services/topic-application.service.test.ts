import { TopicApplicationService } from '../../../application/services/topic-application.service';
import { TopicHierarchyService } from '../../../domain/services/topic-hierarchy.service';
import { PathFindingService } from '../../../domain/services/path-finding.service';
import { User } from '../../../domain/entities/user.entity';
import { Topic } from '../../../domain/entities/topic.entity';
import { UserRoleType } from '../../../domain/value-objects/user-role.value-object';
import { TopicRepository } from '../../../domain/repositories/topic.repository.interface';

describe('TopicApplicationService', () => {
  let topicApplicationService: TopicApplicationService;
  let mockTopicRepository: jest.Mocked<TopicRepository>;
  let mockTopicHierarchyService: jest.Mocked<TopicHierarchyService>;
  let mockPathFindingService: jest.Mocked<PathFindingService>;
  let adminUser: User;
  let editorUser: User;
  let viewerUser: User;
  const passwordHash = 'hashed-password';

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

    mockTopicHierarchyService = {
      getTopicHierarchy: jest.fn(),
      getAllTopicHierarchies: jest.fn(),
      validateHierarchy: jest.fn(),
      getAncestors: jest.fn(),
      getDescendants: jest.fn(),
    } as unknown as jest.Mocked<TopicHierarchyService>;

    mockPathFindingService = {
      findShortestPath: jest.fn(),
      findAllPaths: jest.fn(),
    } as unknown as jest.Mocked<PathFindingService>;

    topicApplicationService = new TopicApplicationService(
      mockTopicRepository,
      mockTopicHierarchyService,
      mockPathFindingService
    );

    adminUser = new User('admin-id', 'Admin User', 'admin@example.com', UserRoleType.ADMIN, passwordHash);
    editorUser = new User('editor-id', 'Editor User', 'editor@example.com', UserRoleType.EDITOR, passwordHash);
    viewerUser = new User('viewer-id', 'Viewer User', 'viewer@example.com', UserRoleType.VIEWER, passwordHash);
  });

  describe('createTopic', () => {
    it('should create topic successfully when user has permission', async () => {
      const createDto = {
        name: 'Test Topic',
        content: 'Test content'
      };

      const savedTopic = new Topic('1', 'Test Topic', 'Test content');
      mockTopicRepository.save.mockResolvedValue(savedTopic);

      const result = await topicApplicationService.createTopic(createDto, editorUser);

      expect(result.name).toBe('Test Topic');
      expect(result.content).toBe('Test content');
      expect(result.version).toBe(1);
      expect(mockTopicRepository.save).toHaveBeenCalled();
    });

    it('should throw error when user lacks permission', async () => {
      const createDto = {
        name: 'Test Topic',
        content: 'Test content'
      };

      await expect(
        topicApplicationService.createTopic(createDto, viewerUser)
      ).rejects.toThrow('User does not have permission to create topics');
    });

    it('should create topic with parent when parent exists', async () => {
      const createDto = {
        name: 'Child Topic',
        content: 'Child content',
        parentTopicId: 'parent-id'
      };

    mockTopicRepository.existsById.mockResolvedValue(true);
    const parentTopic = new Topic('parent-id', 'Parent', 'Parent content', 1, null, []);
    const savedChildTopic = new Topic('child-id', 'Child Topic', 'Child content', 1, 'parent-id');
    const updatedParentTopic = new Topic('parent-id', 'Parent', 'Parent content', 2, null, ['child-id']);

    mockTopicRepository.findById.mockResolvedValue(parentTopic);
    mockTopicRepository.save
      .mockResolvedValueOnce(savedChildTopic)
      .mockResolvedValueOnce(updatedParentTopic);

      const result = await topicApplicationService.createTopic(createDto, editorUser);

      expect(result.parentTopicId).toBe('parent-id');
      expect(mockTopicRepository.save).toHaveBeenCalledTimes(2);
    });

    it('should throw error when parent does not exist', async () => {
      const createDto = {
        name: 'Child Topic',
        content: 'Child content',
        parentTopicId: 'non-existent-parent'
      };

      mockTopicRepository.existsById.mockResolvedValue(false);

      await expect(
        topicApplicationService.createTopic(createDto, editorUser)
      ).rejects.toThrow('Parent topic does not exist');
    });
  });

  describe('updateTopic', () => {
    it('should update topic successfully and create new version', async () => {
      const updateDto = {
        name: 'Updated Topic',
        content: 'Updated content'
      };

      const existingTopic = new Topic('1', 'Original Topic', 'Original content');
      const updatedTopic = new Topic('1', 'Updated Topic', 'Updated content', 2);

      mockTopicRepository.findById.mockResolvedValue(existingTopic);
      mockTopicRepository.save.mockResolvedValue(updatedTopic);

      const result = await topicApplicationService.updateTopic('1', updateDto, editorUser);

      expect(result.name).toBe('Updated Topic');
      expect(result.content).toBe('Updated content');
      expect(result.version).toBe(2);
    });

    it('should throw error when user lacks permission', async () => {
      const updateDto = {
        name: 'Updated Topic',
        content: 'Updated content'
      };

      await expect(
        topicApplicationService.updateTopic('1', updateDto, viewerUser)
      ).rejects.toThrow('User does not have permission to update topics');
    });

    it('should throw error when topic not found', async () => {
      const updateDto = {
        name: 'Updated Topic',
        content: 'Updated content'
      };

      mockTopicRepository.findById.mockResolvedValue(null);

      await expect(
        topicApplicationService.updateTopic('1', updateDto, editorUser)
      ).rejects.toThrow('Topic not found');
    });
  });

  describe('deleteTopic', () => {
    it('should delete topic successfully when user has permission and topic has no children', async () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');
      mockTopicRepository.findById.mockResolvedValue(topic);

      await topicApplicationService.deleteTopic('1', adminUser);

      expect(mockTopicRepository.delete).toHaveBeenCalledWith('1');
    });

    it('should throw error when user lacks permission', async () => {
      await expect(
        topicApplicationService.deleteTopic('1', editorUser)
      ).rejects.toThrow('User does not have permission to delete topics');
    });

    it('should throw error when topic has children', async () => {
      const topic = new Topic('1', 'Test Topic', 'Test content', 1, null, ['child-id']);
      mockTopicRepository.findById.mockResolvedValue(topic);

      await expect(
        topicApplicationService.deleteTopic('1', adminUser)
      ).rejects.toThrow('Cannot delete topic with children. Remove children first.');
    });

    it('should throw error when topic not found', async () => {
      mockTopicRepository.findById.mockResolvedValue(null);

      await expect(
        topicApplicationService.deleteTopic('1', adminUser)
      ).rejects.toThrow('Topic not found');
    });
  });

  describe('getTopicById', () => {
    it('should return topic when user has permission', async () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');
      mockTopicRepository.findById.mockResolvedValue(topic);

      const result = await topicApplicationService.getTopicById('1', viewerUser);

      expect(result).toBeDefined();
      expect(result!.id).toBe('1');
      expect(result!.name).toBe('Test Topic');
    });

    it('should return null when topic not found', async () => {
      mockTopicRepository.findById.mockResolvedValue(null);

      const result = await topicApplicationService.getTopicById('1', viewerUser);

      expect(result).toBeNull();
    });
  });

  describe('findShortestPath', () => {
    it('should return path when user has permission', async () => {
      const topic1 = new Topic('1', 'Topic 1', 'Content 1');
      const topic2 = new Topic('2', 'Topic 2', 'Content 2');
      const mockPath = {
        path: [topic1, topic2],
        distance: 1
      };

      mockPathFindingService.findShortestPath.mockResolvedValue(mockPath);

      const result = await topicApplicationService.findShortestPath('1', '2', viewerUser);

      expect(result).toBeDefined();
      expect(result!.distance).toBe(1);
      expect(result!.path).toHaveLength(2);
    });

    it('should return null when no path exists', async () => {
      mockPathFindingService.findShortestPath.mockResolvedValue(null);

      const result = await topicApplicationService.findShortestPath('1', '2', viewerUser);

      expect(result).toBeNull();
    });
  });
});
