export enum UserRoleType {
  ADMIN = 'Admin',
  EDITOR = 'Editor',
  VIEWER = 'Viewer'
}

export class UserRole {
  private readonly _role: UserRoleType;

  constructor(role: UserRoleType) {
    this._role = role;
  }

  get role(): UserRoleType {
    return this._role;
  }

  canCreate(): boolean {
    return this._role === UserRoleType.ADMIN || this._role === UserRoleType.EDITOR;
  }

  canUpdate(): boolean {
    return this._role === UserRoleType.ADMIN || this._role === UserRoleType.EDITOR;
  }

  canDelete(): boolean {
    return this._role === UserRoleType.ADMIN;
  }

  canView(): boolean {
    return true; // All roles can view
  }

  canManageUsers(): boolean {
    return this._role === UserRoleType.ADMIN;
  }

  equals(other: UserRole): boolean {
    return this._role === other._role;
  }

  toString(): string {
    return this._role;
  }
}