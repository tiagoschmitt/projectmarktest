import { InMemoryDatabase } from '../../infrastructure/database/in-memory-database';
import { DatabaseInitializer } from '../../config/in-memory-database';
import { InMemoryTopicRepository } from '../../infrastructure/repositories/in-memory-topic.repository';
import { InMemoryUserRepository } from '../../infrastructure/repositories/in-memory-user.repository';
import { Topic } from '../../domain/entities/topic.entity';
import { User } from '../../domain/entities/user.entity';
import { UserRoleType } from '../../domain/value-objects/user-role.value-object';

describe('In-Memory Database Implementation', () => {
  let database: InMemoryDatabase;
  let dbInitializer: DatabaseInitializer;
  let topicRepository: InMemoryTopicRepository;
  let userRepository: InMemoryUserRepository;
  const passwordHash = 'hashed-password';

  beforeEach(() => {
    database = InMemoryDatabase.getInstance();
    dbInitializer = new DatabaseInitializer();
    topicRepository = new InMemoryTopicRepository();
    userRepository = new InMemoryUserRepository();

    // Clear database before each test
    database.clear();
  });

  describe('Database Initialization', () => {
    it('should initialize database with default users', async () => {
      await dbInitializer.initialize();

      const stats = dbInitializer.getStats();
      expect(stats.users).toBe(3); // Admin, Editor, Viewer
    });

    it('should clear database successfully', () => {
      database.save('test', { id: '1', createdAt: new Date(), updatedAt: new Date() });
      expect(database.getTableSize('test')).toBe(1);

      database.clear();
      expect(database.getTableNames()).toEqual([]);
    });
  });

  describe('Topic Repository', () => {
    it('should save and retrieve topics', async () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');

      const saved = await topicRepository.save(topic);
      expect(saved.id).toBe('1');
      expect(saved.name).toBe('Test Topic');

      const retrieved = await topicRepository.findById('1');
      expect(retrieved).toBeDefined();
      expect(retrieved!.name).toBe('Test Topic');
    });

    it('should handle topic versioning correctly', async () => {
      const topic1 = new Topic('1', 'Original', 'Original content', 1);
      const topic2 = new Topic('1', 'Updated', 'Updated content', 2);

      await topicRepository.save(topic1);
      await topicRepository.save(topic2);

      // Should return latest version
      const latest = await topicRepository.findById('1');
      expect(latest!.version.value).toBe(2);
      expect(latest!.name).toBe('Updated');

      // Should return specific version
      const v1 = await topicRepository.findByVersion('1', topic1.version);
      expect(v1!.version.value).toBe(1);
      expect(v1!.name).toBe('Original');

      // Should return all versions
      const allVersions = await topicRepository.getAllVersions('1');
      expect(allVersions).toHaveLength(2);
    });

    it('should handle hierarchical relationships', async () => {
      const parent = new Topic('parent', 'Parent Topic', 'Parent content');
      const child = new Topic('child', 'Child Topic', 'Child content', 1, 'parent');

      await topicRepository.save(parent);
      await topicRepository.save(child);

      const children = await topicRepository.findByParentId('parent');
      expect(children).toHaveLength(1);
      expect(children[0].id).toBe('child');

      const rootTopics = await topicRepository.findRootTopics();
      expect(rootTopics).toHaveLength(1);
      expect(rootTopics[0].id).toBe('parent');
    });

    it('should delete topics correctly', async () => {
      const topic = new Topic('1', 'Test Topic', 'Test content');
      await topicRepository.save(topic);

      expect(await topicRepository.existsById('1')).toBe(true);

      await topicRepository.delete('1');

      expect(await topicRepository.existsById('1')).toBe(false);
      expect(await topicRepository.findById('1')).toBeNull();
    });
  });

  describe('User Repository', () => {
    it('should save and retrieve users', async () => {
      const user = new User('1', 'John Doe', 'john@example.com', UserRoleType.EDITOR, passwordHash);

      const saved = await userRepository.save(user);
      expect(saved.id).toBe('1');
      expect(saved.email).toBe('john@example.com');

      const retrieved = await userRepository.findById('1');
      expect(retrieved).toBeDefined();
      expect(retrieved!.name).toBe('John Doe');
    });

    it('should find users by email', async () => {
      const user = new User('1', 'John Doe', 'john@example.com', UserRoleType.EDITOR, passwordHash);
      await userRepository.save(user);

      const found = await userRepository.findByEmail('john@example.com');
      expect(found).toBeDefined();
      expect(found!.id).toBe('1');

      const notFound = await userRepository.findByEmail('notfound@example.com');
      expect(notFound).toBeNull();
    });

    it('should check email existence', async () => {
      const user = new User('1', 'John Doe', 'john@example.com', UserRoleType.EDITOR, passwordHash);
      await userRepository.save(user);

      expect(await userRepository.existsByEmail('john@example.com')).toBe(true);
      expect(await userRepository.existsByEmail('notfound@example.com')).toBe(false);
    });

    it('should get all users ordered by creation date', async () => {
      const user1 = new User('1', 'User 1', 'user1@example.com', UserRoleType.VIEWER, passwordHash);
      const user2 = new User('2', 'User 2', 'user2@example.com', UserRoleType.EDITOR, passwordHash);

      await userRepository.save(user1);
      await userRepository.save(user2);

      const allUsers = await userRepository.findAll();
      expect(allUsers).toHaveLength(2);
    });
  });

  describe('Database Query Features', () => {
    interface TestEntity {
      id: string;
      status?: string;
      priority?: number;
      name?: string;
      type?: string;
      createdAt: Date;
      updatedAt: Date;
    }

    it('should support complex queries with where clauses', () => {
      database.save('test', { id: '1', status: 'active', priority: 1, createdAt: new Date(), updatedAt: new Date() } as any);
      database.save('test', { id: '2', status: 'inactive', priority: 2, createdAt: new Date(), updatedAt: new Date() } as any);
      database.save('test', { id: '3', status: 'active', priority: 1, createdAt: new Date(), updatedAt: new Date() } as any);

      const activeItems = database.find<TestEntity>('test', { where: { status: 'active' } as any });
      expect(activeItems).toHaveLength(2);

      const priority1Items = database.find<TestEntity>('test', { where: { status: 'active', priority: 1 } as any });
      expect(priority1Items).toHaveLength(2);
    });

    it('should support ordering and pagination', () => {
      for (let i = 1; i <= 5; i++) {
        database.save('test', {
          id: i.toString(),
          name: `Item ${i}`,
          priority: i,
          createdAt: new Date(Date.now() + i * 1000),
          updatedAt: new Date()
        } as any);
      }

      // Test ordering
      const ordered = database.find<TestEntity>('test', { orderBy: { priority: 'DESC' } as any });
      expect(ordered[0].priority).toBe(5);
      expect(ordered[4].priority).toBe(1);

      // Test pagination
      const paginated = database.find<TestEntity>('test', { limit: 2, offset: 1 });
      expect(paginated).toHaveLength(2);
      expect(paginated[0].id).toBe('2');
    });

    it('should support counting records', () => {
      database.save('test', { id: '1', type: 'A', createdAt: new Date(), updatedAt: new Date() } as any);
      database.save('test', { id: '2', type: 'B', createdAt: new Date(), updatedAt: new Date() } as any);
      database.save('test', { id: '3', type: 'A', createdAt: new Date(), updatedAt: new Date() } as any);

      const totalCount = database.count('test');
      expect(totalCount).toBe(3);

      const typeACount = database.count<TestEntity>('test', { where: { type: 'A' } as any });
      expect(typeACount).toBe(2);
    });
  });
});
