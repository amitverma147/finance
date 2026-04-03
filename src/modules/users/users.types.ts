import { User } from '../../database/schema/users.schema.js';
import { UserRole, UserStatus } from '../../common/types/common.types.js';

export interface UserFilters {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
}

export interface UserListItem extends Omit<User, 'password' | 'deletedAt'> {}

export interface UserProfile extends Omit<User, 'password' | 'deletedAt'> {}