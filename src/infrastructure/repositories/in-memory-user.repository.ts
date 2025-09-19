import { Provider } from '@core/decorators/decorators';
import { User } from '../../domain/entities/user.entity';
import { IUserRepository, UserRepository } from '../../domain/repositories/user.repository.interface';
import { InMemoryDatabase } from '../database/in-memory-database';
import { UserModel } from '../models/user.model';

@Provider()
export class InMemoryUserRepository extends UserRepository implements IUserRepository {
  private readonly tableName = 'users';
  private database: InMemoryDatabase;

  constructor() {
    super();
    this.database = InMemoryDatabase.getInstance();
  }

  async findById(id: string): Promise<User | null> {
    const user = this.database.findById<UserModel>(this.tableName, id);
    return user ? this.mapModelToDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.database.findOne<UserModel>(this.tableName, {
      where: { email }
    });
    return user ? this.mapModelToDomain(user) : null;
  }

  async findAll(): Promise<User[]> {
    const users = this.database.find<UserModel>(this.tableName, {
      orderBy: { createdAt: 'DESC' }
    });
    return users.map(user => this.mapModelToDomain(user));
  }

  async save(user: User): Promise<User> {
    const model = this.mapDomainToModel(user);
    const savedModel = this.database.save(this.tableName, model);
    return this.mapModelToDomain(savedModel);
  }

  async delete(id: string): Promise<void> {
    this.database.delete(this.tableName, id);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = this.database.count<UserModel>(this.tableName, {
      where: { email }
    });
    return count > 0;
  }

  async existsById(id: string): Promise<boolean> {
    const user = this.database.findById<UserModel>(this.tableName, id);
    return user !== null;
  }

  private mapModelToDomain(model: UserModel): User {
    return new User(
      model.id,
      model.name,
      model.email,
      model.role,
      model.passwordHash,
      model.createdAt,
      model.updatedAt
    );
  }

  private mapDomainToModel(user: User): UserModel {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.role,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
