import { UsersRepository } from './users.repository.js';
import { PasswordUtil } from '../../common/utils/password.util.js';
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
  UnauthorizedError,
} from '../../common/errors/AppError.js';
import { CreateUserInput, UpdateUserInput, UpdatePasswordInput, ListUsersQuery } from './users.schema.js';
import { UserListItem, UserProfile } from './users.types.js';
import { PaginationUtil } from '../../common/utils/pagination.util.js';
import { PaginationMeta, UserRole } from '../../common/types/common.types.js';
import { logger } from '../../config/logger.js';

export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

  async createUser(input: CreateUserInput, createdBy: string): Promise<UserProfile> {
    // Check if user already exists
    const existingUser = await this.usersRepository.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Validate password
    const passwordValidation = PasswordUtil.validate(input.password);
    if (!passwordValidation.isValid) {
      throw new ValidationError('Password validation failed', passwordValidation.errors);
    }

    // Hash password
    const hashedPassword = await PasswordUtil.hash(input.password);

    // Create user
    const user = await this.usersRepository.create({
      email: input.email,
      password: hashedPassword,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      status: input.status,
    });

    logger.info(`User created by admin: ${user.email}`, {
      userId: user.id,
      createdBy,
    });

    // Return without password
    const { password, deletedAt, ...userProfile } = user;
    return userProfile;
  }

  async getUserById(id: string, requesterId: string, requesterRole: UserRole): Promise<UserProfile> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Users can view their own profile, admins can view any profile
    if (requesterId !== id && requesterRole !== UserRole.ADMIN) {
      throw new ForbiddenError('You can only view your own profile');
    }

    const { password, deletedAt, ...userProfile } = user;
    return userProfile;
  }

  async listUsers(
    query: ListUsersQuery,
    requesterRole: UserRole
  ): Promise<{ users: UserListItem[]; meta: PaginationMeta }> {
    // Only admins can list users
    if (requesterRole !== UserRole.ADMIN) {
      throw new ForbiddenError('Only admins can list users');
    }

    const pagination = PaginationUtil.parsePaginationParams(query.page, query.limit);
    const filters = {
      role: query.role,
      status: query.status,
      search: query.search,
    };

    const { users: usersList, total } = await this.usersRepository.findAll(filters, pagination);

    // Remove passwords from response
    const usersWithoutPasswords = usersList.map(({ password, deletedAt, ...user }) => user);

    const meta = PaginationUtil.createMeta(pagination.page, pagination.limit, total);

    return {
      users: usersWithoutPasswords,
      meta,
    };
  }

  async updateUser(
    id: string,
    input: UpdateUserInput,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<UserProfile> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Users can update their own profile (limited fields), admins can update any profile
    if (requesterId !== id && requesterRole !== UserRole.ADMIN) {
      throw new ForbiddenError('You can only update your own profile');
    }

    // Non-admins cannot change role or status
    if (requesterRole !== UserRole.ADMIN && (input.role || input.status)) {
      throw new ForbiddenError('Only admins can change role or status');
    }

    // Check if email is being changed and already exists
    if (input.email && input.email !== user.email) {
      const existingUser = await this.usersRepository.findByEmail(input.email);
      if (existingUser) {
        throw new ConflictError('User with this email already exists');
      }
    }

    const updatedUser = await this.usersRepository.update(id, input);
    if (!updatedUser) {
      throw new NotFoundError('User not found');
    }

    logger.info(`User updated: ${updatedUser.email}`, {
      userId: id,
      updatedBy: requesterId,
    });

    const { password, deletedAt, ...userProfile } = updatedUser;
    return userProfile;
  }

  async updatePassword(
    id: string,
    input: UpdatePasswordInput,
    requesterId: string
  ): Promise<void> {
    // Users can only update their own password
    if (requesterId !== id) {
      throw new ForbiddenError('You can only update your own password');
    }

    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify current password
    const isPasswordValid = await PasswordUtil.compare(input.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    // Validate new password
    const passwordValidation = PasswordUtil.validate(input.newPassword);
    if (!passwordValidation.isValid) {
      throw new ValidationError('Password validation failed', passwordValidation.errors);
    }

    // Hash new password
    const hashedPassword = await PasswordUtil.hash(input.newPassword);

    // Update password
    await this.usersRepository.updatePassword(id, hashedPassword);

    logger.info(`Password updated for user: ${user.email}`, { userId: id });
  }

  async deleteUser(id: string, requesterId: string, requesterRole: UserRole): Promise<void> {
    // Only admins can delete users
    if (requesterRole !== UserRole.ADMIN) {
      throw new ForbiddenError('Only admins can delete users');
    }

    // Prevent self-deletion
    if (requesterId === id) {
      throw new ForbiddenError('You cannot delete your own account');
    }

    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    await this.usersRepository.softDelete(id);

    logger.info(`User soft deleted: ${user.email}`, {
      userId: id,
      deletedBy: requesterId,
    });
  }
}