import { InMemoryDatabase } from '../infrastructure/database/in-memory-database';
import { UserModel } from '../infrastructure/models/user.model';
import { UserRoleType } from '../domain/value-objects/user-role.value-object';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword, sanitizePassword } from '@core/utils/security.util';

export class DatabaseInitializer {
  private database: InMemoryDatabase;

  constructor() {
    this.database = InMemoryDatabase.getInstance();
  }

  async initialize(): Promise<void> {
    console.log('Initializing in-memory database...');

    // Clear existing data
    this.database.clear();

    // Create some initial data for demonstration
    await this.seedInitialData();

    console.log('In-memory database initialized successfully');
  }

  private async seedInitialData(): Promise<void> {
    // Create default admin user
    const adminUser: UserModel = {
      id: uuidv4(),
      name: 'System Administrator',
      email: 'admin@projectmark.com',
      role: UserRoleType.ADMIN,
      passwordHash: hashPassword(sanitizePassword('Admin@123')),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create default editor user
    const editorUser: UserModel = {
      id: uuidv4(),
      name: 'Content Editor',
      email: 'editor@projectmark.com',
      role: UserRoleType.EDITOR,
      passwordHash: hashPassword(sanitizePassword('Editor@123')),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create default viewer user
    const viewerUser: UserModel = {
      id: uuidv4(),
      name: 'Content Viewer',
      email: 'viewer@projectmark.com',
      role: UserRoleType.VIEWER,
      passwordHash: hashPassword(sanitizePassword('Viewer@123')),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Save users to database
    this.database.save('users', adminUser);
    this.database.save('users', editorUser);
    this.database.save('users', viewerUser);

    console.log('Seeded initial users:');
    console.log(`   Admin: ${adminUser.email}`);
    console.log(`   Editor: ${editorUser.email}`);
    console.log(`   Viewer: ${viewerUser.email}`);
  }

  getDatabase(): InMemoryDatabase {
    return this.database;
  }

  // Helper method to get database statistics
  getStats(): { [tableName: string]: number } {
    const stats: { [tableName: string]: number } = {};

    for (const tableName of this.database.getTableNames()) {
      stats[tableName] = this.database.getTableSize(tableName);
    }

    return stats;
  }

  // Clear all data (useful for testing)
  clearAll(): void {
    this.database.clear();
  }
}
