import { UserRoleType } from '../../domain/value-objects/user-role.value-object';

export interface CreateUserDto {
  name: string;
  email: string;
  role: UserRoleType;
  password: string;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  role?: UserRoleType;
  password?: string;
}

export interface UserResponseDto {
  id: string;
  name: string;
  email: string;
  role: UserRoleType;
  createdAt: Date;
  updatedAt: Date;
}
