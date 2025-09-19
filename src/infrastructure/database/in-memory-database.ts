import { Provider } from '@core/decorators/decorators';

export interface DatabaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QueryOptions<T> {
  where?: Partial<T>;
  orderBy?: { [K in keyof T]?: 'ASC' | 'DESC' };
  limit?: number;
  offset?: number;
}

@Provider()
export class InMemoryDatabase {
  private tables: Map<string, Map<string, any>> = new Map();
  private static instance: InMemoryDatabase;

  constructor() {
    if (InMemoryDatabase.instance) {
      return InMemoryDatabase.instance;
    }
    InMemoryDatabase.instance = this;
  }

  static getInstance(): InMemoryDatabase {
    if (!InMemoryDatabase.instance) {
      InMemoryDatabase.instance = new InMemoryDatabase();
    }
    return InMemoryDatabase.instance;
  }

  // Initialize a table if it doesn't exist
  private ensureTable(tableName: string): void {
    if (!this.tables.has(tableName)) {
      this.tables.set(tableName, new Map());
    }
  }

  // Insert or update a record
  save<T extends DatabaseEntity>(tableName: string, entity: T): T {
    this.ensureTable(tableName);
    const table = this.tables.get(tableName)!;

    const now = new Date();
    const savedEntity = {
      ...entity,
      updatedAt: now,
      createdAt: entity.createdAt || now,
    };

    table.set(entity.id, savedEntity);
    return savedEntity;
  }

  findById<T extends DatabaseEntity>(tableName: string, id: string): T | null {
    this.ensureTable(tableName);
    const table = this.tables.get(tableName)!;
    return table.get(id) || null;
  }

  find<T extends DatabaseEntity>(
    tableName: string,
    options: QueryOptions<T> = {}
  ): T[] {
    this.ensureTable(tableName);
    const table = this.tables.get(tableName)!;
    let results = Array.from(table.values()) as T[];

    if (options.where) {
      results = results.filter((entity) => {
        return Object.entries(options.where!).every(([key, value]) => {
          if (value === null) {
            return (
              entity[key as keyof T] === null ||
              entity[key as keyof T] === undefined
            );
          }
          return entity[key as keyof T] === value;
        });
      });
    }

    if (options.orderBy) {
      results.sort((a, b) => {
        for (const [field, direction] of Object.entries(options.orderBy!)) {
          const aVal = a[field as keyof T];
          const bVal = b[field as keyof T];

          if (aVal < bVal) return direction === 'ASC' ? -1 : 1;
          if (aVal > bVal) return direction === 'ASC' ? 1 : -1;
        }

        return 0;
      });
    }

    if (options.offset) {
      results = results.slice(options.offset);
    }
    if (options.limit) {
      results = results.slice(0, options.limit);
    }

    return results;
  }

  findOne<T extends DatabaseEntity>(
    tableName: string,
    options: QueryOptions<T> = {}
  ): T | null {
    const results = this.find(tableName, { ...options, limit: 1 });
    return results.length > 0 ? results[0] : null;
  }

  count<T extends DatabaseEntity>(
    tableName: string,
    options: QueryOptions<T> = {}
  ): number {
    return this.find(tableName, options).length;
  }

  delete(tableName: string, id: string): boolean {
    this.ensureTable(tableName);
    const table = this.tables.get(tableName)!;
    return table.delete(id);
  }

  deleteMany<T extends DatabaseEntity>(
    tableName: string,
    options: QueryOptions<T> = {}
  ): number {
    const recordsToDelete = this.find(tableName, options);
    const table = this.tables.get(tableName)!;

    let deletedCount = 0;
    recordsToDelete.forEach((record) => {
      if (table.delete(record.id)) {
        deletedCount++;
      }
    });

    return deletedCount;
  }

  clear(): void {
    this.tables.clear();
  }

  clearTable(tableName: string): void {
    this.tables.delete(tableName);
  }

  getTableNames(): string[] {
    return Array.from(this.tables.keys());
  }

  getTableSize(tableName: string): number {
    this.ensureTable(tableName);
    return this.tables.get(tableName)!.size;
  }
}
