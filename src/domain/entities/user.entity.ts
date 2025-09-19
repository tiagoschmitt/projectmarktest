import { BaseEntity } from './base.entity';
import { UserRole, UserRoleType } from '../value-objects/user-role.value-object';

export class User extends BaseEntity {
  private _name: string;
  private _email: string;
  private _role: UserRole;
  private _passwordHash: string;

  constructor(
    id: string,
    name: string,
    email: string,
    role: UserRoleType,
    passwordHash: string = '',
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this.validateEmail(email);
    this.validateName(name);

    this._name = name;
    this._email = email;
    this._role = new UserRole(role);
    this._passwordHash = passwordHash;
  }

  get name(): string {
    return this._name;
  }

  get email(): string {
    return this._email;
  }

  get role(): UserRole {
    return this._role;
  }

  get passwordHash(): string {
    return this._passwordHash;
  }

  updateName(name: string): void {
    this.validateName(name);
    this._name = name;
    this.updateTimestamp();
  }

  updateEmail(email: string): void {
    this.validateEmail(email);
    this._email = email;
    this.updateTimestamp();
  }

  updateRole(role: UserRoleType): void {
    this._role = new UserRole(role);
    this.updateTimestamp();
  }

  updatePassword(passwordHash: string): void {
    if (!passwordHash || passwordHash.trim().length === 0) {
      throw new Error('Password hash cannot be empty');
    }
    this._passwordHash = passwordHash;
    this.updateTimestamp();
  }

  hasPermissionToCreate(): boolean {
    return this._role.canCreate();
  }

  hasPermissionToUpdate(): boolean {
    return this._role.canUpdate();
  }

  hasPermissionToDelete(): boolean {
    return this._role.canDelete();
  }

  hasPermissionToManageUsers(): boolean {
    return this._role.canManageUsers();
  }

  private validateEmail(email: string): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('Name cannot be empty');
    }
    if (name.length > 100) {
      throw new Error('Name cannot exceed 100 characters');
    }
  }
}
