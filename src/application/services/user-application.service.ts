import { Provider } from '@core/decorators/decorators';
import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/repositories/user.repository.interface';
import { PermissionContext } from '../../domain/strategies/permission.strategy';
import {
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
} from '../dtos/user.dto';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword, sanitizePassword } from '@core/utils/security.util';

@Provider()
export class UserApplicationService {
  constructor(private userRepository: UserRepository) {}

  async createUser(
    createDto: CreateUserDto,
    currentUser: User
  ): Promise<UserResponseDto> {
    const permissionContext = new PermissionContext(currentUser);
    if (!permissionContext.canManageUsers(currentUser)) {
      throw new Error('User does not have permission to manage users');
    }

    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(createDto.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const passwordHash = hashPassword(sanitizePassword(createDto.password));

    const newUser = new User(
      uuidv4(),
      createDto.name,
      createDto.email,
      createDto.role,
      passwordHash
    );

    const savedUser = await this.userRepository.save(newUser);
    return this.mapUserToDto(savedUser);
  }

  async updateUser(
    id: string,
    updateDto: UpdateUserDto,
    currentUser: User
  ): Promise<UserResponseDto> {
    const permissionContext = new PermissionContext(currentUser);
    const isUpdatingSelf = currentUser.id === id;

    if (!isUpdatingSelf && !permissionContext.canManageUsers(currentUser)) {
      throw new Error('User does not have permission to update other users');
    }

    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new Error('User not found');
    }

    if (updateDto.role && !permissionContext.canManageUsers(currentUser)) {
      throw new Error('User does not have permission to change roles');
    }

    if (updateDto.email && updateDto.email !== existingUser.email) {
      const emailExists = await this.userRepository.existsByEmail(
        updateDto.email
      );

      if (emailExists) {
        throw new Error('User with this email already exists');
      }

      existingUser.updateEmail(updateDto.email);
    }

    if (updateDto.name) {
      existingUser.updateName(updateDto.name);
    }

    if (updateDto.role) {
      existingUser.updateRole(updateDto.role);
    }

    if (updateDto.password) {
      const passwordHash = hashPassword(sanitizePassword(updateDto.password));
      existingUser.updatePassword(passwordHash);
    }

    const savedUser = await this.userRepository.save(existingUser);
    return this.mapUserToDto(savedUser);
  }

  async getUserById(
    id: string,
    currentUser: User
  ): Promise<UserResponseDto | null> {
    const permissionContext = new PermissionContext(currentUser);
    const isViewingSelf = currentUser.id === id;

    if (!isViewingSelf && !permissionContext.canManageUsers(currentUser)) {
      throw new Error('User does not have permission to view other users');
    }

    const user = await this.userRepository.findById(id);
    return user ? this.mapUserToDto(user) : null;
  }

  async getAllUsers(currentUser: User): Promise<UserResponseDto[]> {
    const permissionContext = new PermissionContext(currentUser);

    if (!permissionContext.canManageUsers(currentUser)) {
      throw new Error('User does not have permission to view all users');
    }

    const users = await this.userRepository.findAll();

    return users.map((user) => this.mapUserToDto(user));
  }

  async deleteUser(id: string, currentUser: User): Promise<void> {
    const permissionContext = new PermissionContext(currentUser);

    if (!permissionContext.canManageUsers(currentUser)) {
      throw new Error('User does not have permission to delete users');
    }

    if (currentUser.id === id) {
      throw new Error('Users cannot delete themselves');
    }

    const userExists = await this.userRepository.existsById(id);

    if (!userExists) {
      throw new Error('User not found');
    }

    await this.userRepository.delete(id);
  }

  async getUserByEmail(email: string): Promise<UserResponseDto | null> {
    const user = await this.userRepository.findByEmail(email);

    return user ? this.mapUserToDto(user) : null;
  }

  async findUserEntityByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  private mapUserToDto(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
