import { User } from '../entities/user.entity';
import { UserRoleType } from '../value-objects/user-role.value-object';

export interface IPermissionStrategy {
  canCreate(user: User): boolean;
  canRead(user: User): boolean;
  canUpdate(user: User): boolean;
  canDelete(user: User): boolean;
  canManageUsers(user: User): boolean;
}

export class AdminPermissionStrategy implements IPermissionStrategy {
  canCreate(user: User): boolean {
    return true;
  }

  canRead(user: User): boolean {
    return true;
  }

  canUpdate(user: User): boolean {
    return true;
  }

  canDelete(user: User): boolean {
    return true;
  }

  canManageUsers(user: User): boolean {
    return true;
  }
}

export class EditorPermissionStrategy implements IPermissionStrategy {
  canCreate(user: User): boolean {
    return true;
  }

  canRead(user: User): boolean {
    return true;
  }

  canUpdate(user: User): boolean {
    return true;
  }

  canDelete(user: User): boolean {
    return false;
  }

  canManageUsers(user: User): boolean {
    return false;
  }
}

export class ViewerPermissionStrategy implements IPermissionStrategy {
  canCreate(user: User): boolean {
    return false;
  }

  canRead(user: User): boolean {
    return true;
  }

  canUpdate(user: User): boolean {
    return false;
  }

  canDelete(user: User): boolean {
    return false;
  }

  canManageUsers(user: User): boolean {
    return false;
  }
}

export class PermissionContext {
  private strategy: IPermissionStrategy;

  constructor(user: User) {
    this.strategy = this.getStrategy(user.role.role);
  }

  canCreate(user: User): boolean {
    return this.strategy.canCreate(user);
  }

  canRead(user: User): boolean {
    return this.strategy.canRead(user);
  }

  canUpdate(user: User): boolean {
    return this.strategy.canUpdate(user);
  }

  canDelete(user: User): boolean {
    return this.strategy.canDelete(user);
  }

  canManageUsers(user: User): boolean {
    return this.strategy.canManageUsers(user);
  }

  private getStrategy(role: UserRoleType): IPermissionStrategy {
    switch (role) {
      case UserRoleType.ADMIN:
        return new AdminPermissionStrategy();
      case UserRoleType.EDITOR:
        return new EditorPermissionStrategy();
      case UserRoleType.VIEWER:
        return new ViewerPermissionStrategy();
      default:
        return new ViewerPermissionStrategy();
    }
  }
}