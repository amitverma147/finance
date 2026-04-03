import { eq, and, gte, isNull, lt } from "drizzle-orm";
import { Database } from "../../database/db.js";
import { users, refreshTokens } from "../../database/schema/index.js";
import { NewUser, User } from "../../database/schema/users.schema.js";
import {
  NewRefreshToken,
  RefreshToken,
} from "../../database/schema/refreshTokens.schema.js";

export class AuthRepository {
  constructor(private db: Database) {}

  // User operations
  async createUser(data: NewUser): Promise<User> {
    const [user] = await this.db.insert(users).values(data).returning();
    return user;
  }

  async findUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)));
    return user;
  }

  async findUserById(id: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)));
    return user;
  }

  // Refresh token operations
  async createRefreshToken(data: NewRefreshToken): Promise<RefreshToken> {
    const [token] = await this.db
      .insert(refreshTokens)
      .values(data)
      .returning();
    return token;
  }

  async findRefreshToken(token: string): Promise<RefreshToken | undefined> {
    const [refreshToken] = await this.db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.token, token),
          gte(refreshTokens.expiresAt, new Date()),
          isNull(refreshTokens.isRevoked),
        ),
      );
    return refreshToken;
  }

  async revokeRefreshToken(token: string, reason: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({
        isRevoked: new Date(),
        revokedReason: reason,
      })
      .where(eq(refreshTokens.token, token));
  }

  async revokeAllUserRefreshTokens(
    userId: string,
    reason: string,
  ): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({
        isRevoked: new Date(),
        revokedReason: reason,
      })
      .where(
        and(eq(refreshTokens.userId, userId), isNull(refreshTokens.isRevoked)),
      );
  }

  async deleteExpiredRefreshTokens(): Promise<void> {
    await this.db
      .delete(refreshTokens)
      .where(lt(refreshTokens.expiresAt, new Date()));
  }
}
