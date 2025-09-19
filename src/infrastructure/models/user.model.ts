import { DatabaseEntity } from '../database/in-memory-database';
import { UserRoleType } from '../../domain/value-objects/user-role.value-object';

export interface UserModel extends DatabaseEntity {
  id: string;
  name: string;
  email: string;
  role: UserRoleType;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}
