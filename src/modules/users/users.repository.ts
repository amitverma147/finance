import { eq, and, isNull, or, ilike, sql, desc } from 'drizzle-orm';
import { Database } from '../../database/db.js';
import { users } from '../../database/schema/index.js';
import { NewUser, User } from '../../database/schema/users.schema.js';
import { UserFilters } from './users.types.js';
import { PaginationParams } from '../../common/types/common.types.js';

export class UsersRepository {
  constructor(private db: Database) {}

  async create(data: NewUser): Promise<User> {
    const [user] = await this.db.insert(users).values(data).returning();
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)));
    return user;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)));
    return user;
  }

  async findAll(
    filters: UserFilters,
    pagination: PaginationParams
  ): Promise<{ users: User[]; total: number }> {
    const conditions = [isNull(users.deletedAt)];

    // Apply filters
    if (filters.role) {
      conditions.push(eq(users.role, filters.role));
    }

    if (filters.status) {
      conditions.push(eq(users.status, filters.status));
    }

    if (filters.search) {
      conditions.push(
        or(
          ilike(users.email, `%${filters.search}%`),
          ilike(users.firstName, `%${filters.search}%`),
          ilike(users.lastName, `%${filters.search}%`)
        )!
      );
    }

    // Get total count
    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(and(...conditions));

    // Get paginated users
    const usersList = await this.db
      .select()
      .from(users)
      .where(and(...conditions))
      .orderBy(desc(users.createdAt))
      .limit(pagination.limit)
      .offset((pagination.page - 1) * pagination.limit);

    return {
      users: usersList,
      total: count,
    };
  }

  async update(id: string, data: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await this.db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .returning();
    return updatedUser;
  }

  async softDelete(id: string): Promise<User | undefined> {
    const [deletedUser] = await this.db
      .update(users)
      .set({ deletedAt: new Date() })
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .returning();
    return deletedUser;
  }

  async updatePassword(id: string, hashedPassword: string): Promise<void> {
    await this.db
      .update(users)
      .set({ password: hashedPassword, updatedAt: new Date() })
      .where(and(eq(users.id, id), isNull(users.deletedAt)));
  }
}