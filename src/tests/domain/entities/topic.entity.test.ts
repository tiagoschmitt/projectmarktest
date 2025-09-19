import { Topic } from '../../../domain/entities/topic.entity';
import { TopicVersion } from '../../../domain/value-objects/topic-version.value-object';

describe('Topic Entity', () => {
  describe('constructor', () => {
    it('should create a topic with valid data', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');

      expect(topic.id).toBe('1');
      expect(topic.name).toBe('Test Topic');
      expect(topic.content).toBe('Test content');
      expect(topic.version.value).toBe(1);
      expect(topic.parentTopicId).toBeNull();
      expect(topic.childTopicIds).toEqual([]);
      expect(topic.isRootTopic).toBe(true);
      expect(topic.hasChildren).toBe(false);
    });

    it('should create a topic with parent', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content', 1, 'parent-id');

      expect(topic.parentTopicId).toBe('parent-id');
      expect(topic.isRootTopic).toBe(false);
    });

    it('should throw error for empty name', () => {
      expect(() => {
        new Topic('1', '', 'Test content');
      }).toThrow('Topic name cannot be empty');
    });

    it('should throw error for empty content', () => {
      expect(() => {
        new Topic('1', 'Test Topic', '');
      }).toThrow('Topic content cannot be empty');
    });

    it('should throw error for name too long', () => {
      const longName = 'a'.repeat(201);
      expect(() => {
        new Topic('1', longName, 'Test content');
      }).toThrow('Topic name cannot exceed 200 characters');
    });

    it('should throw error for content too long', () => {
      const longContent = 'a'.repeat(10001);
      expect(() => {
        new Topic('1', 'Test Topic', longContent);
      }).toThrow('Topic content cannot exceed 10000 characters');
    });
  });

  describe('updateContent', () => {
    it('should create a new version with updated content', () => {
      const originalTopic = new Topic('1', 'Original', 'Original content');
      const updatedTopic = originalTopic.updateContent('Updated', 'Updated content');

      expect(updatedTopic.id).toBe(originalTopic.id);
      expect(updatedTopic.name).toBe('Updated');
      expect(updatedTopic.content).toBe('Updated content');
      expect(updatedTopic.version.value).toBe(2);
      expect(updatedTopic.createdAt).toBe(originalTopic.createdAt);
      expect(updatedTopic.updatedAt).not.toBe(originalTopic.updatedAt);
    });

    it('should preserve parent and children in new version', () => {
      const originalTopic = new Topic('1', 'Original', 'Original content', 1, 'parent-id', ['child1', 'child2']);
      const updatedTopic = originalTopic.updateContent('Updated', 'Updated content');

      expect(updatedTopic.parentTopicId).toBe('parent-id');
      expect(updatedTopic.childTopicIds).toEqual(['child1', 'child2']);
    });
  });

  describe('parent management', () => {
    it('should set parent successfully', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');
      const updatedTopic = topic.setParent('parent-id');

      expect(updatedTopic.parentTopicId).toBe('parent-id');
      expect(updatedTopic.isRootTopic).toBe(false);
      expect(updatedTopic.version.value).toBe(2);
      expect(topic.parentTopicId).toBeNull();
    });

    it('should throw error when setting self as parent', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');

      expect(() => {
        topic.setParent('1');
      }).toThrow('Topic cannot be its own parent');
    });

    it('should allow setting parent to null', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content', 1, 'parent-id');
      const updatedTopic = topic.setParent(null);

      expect(updatedTopic.parentTopicId).toBeNull();
      expect(updatedTopic.isRootTopic).toBe(true);
      expect(updatedTopic.version.value).toBe(2);
    });
  });

  describe('children management', () => {
    it('should add child successfully', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');
      const updatedTopic = topic.addChild('child-id');

      expect(updatedTopic.childTopicIds).toContain('child-id');
      expect(updatedTopic.hasChildren).toBe(true);
      expect(updatedTopic.version.value).toBe(2);
      expect(topic.childTopicIds).toEqual([]);
    });

    it('should throw error when adding self as child', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');

      expect(() => {
        topic.addChild('1');
      }).toThrow('Topic cannot be its own child');
    });

    it('should throw error when adding duplicate child', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content', 1, null, ['child-id']);

      expect(() => {
        topic.addChild('child-id');
      }).toThrow('Child topic already exists');
    });

    it('should remove child successfully', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content', 1, null, ['child1', 'child2']);
      const updatedTopic = topic.removeChild('child1');

      expect(updatedTopic.childTopicIds).toEqual(['child2']);
      expect(updatedTopic.hasChildren).toBe(true);
      expect(updatedTopic.version.value).toBe(2);
      expect(topic.childTopicIds).toEqual(['child1', 'child2']);
    });

    it('should throw error when removing non-existent child', () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');

      expect(() => {
        topic.removeChild('non-existent');
      }).toThrow('Child topic not found');
    });
  });

  describe('equals', () => {
    it('should return true for topics with same id', () => {
      const topic1 = new Topic('1', 'Topic 1', 'Content 1');
      const topic2 = new Topic('1', 'Topic 2', 'Content 2');

      expect(topic1.equals(topic2)).toBe(true);
    });

    it('should return false for topics with different id', () => {
      const topic1 = new Topic('1', 'Topic 1', 'Content 1');
      const topic2 = new Topic('2', 'Topic 1', 'Content 1');

      expect(topic1.equals(topic2)).toBe(false);
    });
  });
});
