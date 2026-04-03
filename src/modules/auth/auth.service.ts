import { AuthRepository } from "./auth.repository.js";
import { PasswordUtil } from "../../common/utils/password.util.js";
import { JwtUtil } from "../../common/utils/jwt.util.js";
import {
  UnauthorizedError,
  ConflictError,
  ValidationError,
  ForbiddenError,
} from "../../common/errors/AppError.js";
import { UserRole, UserStatus } from "../../common/types/common.types.js";
import { RegisterInput, LoginInput } from "./auth.schema.js";
import { AuthResponse, AuthTokens, LoginContext } from "./auth.types.js";
import { JWT_REFRESH_EXPIRY } from "../../config/env.js";
import { logger } from "../../config/logger.js";

export class AuthService {
  constructor(private authRepository: AuthRepository) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.authRepository.findUserByEmail(input.email);
    if (existingUser) {
      throw new ConflictError("User with this email already exists");
    }

    // Validate password
    const passwordValidation = PasswordUtil.validate(input.password);
    if (!passwordValidation.isValid) {
      throw new ValidationError(
        "Password validation failed",
        passwordValidation.errors,
      );
    }

    // Hash password
    const hashedPassword = await PasswordUtil.hash(input.password);

    // Create user
    const user = await this.authRepository.createUser({
      email: input.email,
      password: hashedPassword,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      status: UserStatus.ACTIVE,
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    logger.info(`User registered successfully: ${user.email}`, {
      userId: user.id,
    });

    // Return response without password
    const { password, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      ...tokens,
    };
  }

  async login(input: LoginInput, context: LoginContext): Promise<AuthResponse> {
    // Find user
    const user = await this.authRepository.findUserByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Check if account is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenError("Account is inactive. Please contact support.");
    }

    // Verify password
    const isPasswordValid = await PasswordUtil.compare(
      input.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Generate tokens
    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.role,
      context.userAgent,
      context.ipAddress,
    );

    logger.info(`User logged in successfully: ${user.email}`, {
      userId: user.id,
    });

    // Return response without password
    const { password, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      ...tokens,
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<AuthTokens> {
    // Verify refresh token
    const payload = JwtUtil.verifyRefreshToken(refreshToken);

    // Check if refresh token exists in database
    const storedToken =
      await this.authRepository.findRefreshToken(refreshToken);
    if (!storedToken) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    // Get user
    const user = await this.authRepository.findUserById(payload.userId);
    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    // Check if account is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenError("Account is inactive");
    }

    // Generate new tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // Revoke old refresh token
    await this.authRepository.revokeRefreshToken(
      refreshToken,
      "Token refreshed",
    );

    logger.info(`Access token refreshed for user: ${user.email}`, {
      userId: user.id,
    });

    return tokens;
  }

  async logout(refreshToken: string): Promise<void> {
    // Revoke refresh token
    await this.authRepository.revokeRefreshToken(
      refreshToken,
      "User logged out",
    );
    logger.info("User logged out successfully");
  }

  async logoutAll(userId: string): Promise<void> {
    // Revoke all user's refresh tokens
    await this.authRepository.revokeAllUserRefreshTokens(
      userId,
      "Logout from all devices",
    );
    logger.info("User logged out from all devices", { userId });
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: UserRole,
    userAgent?: string,
    ipAddress?: string,
  ): Promise<AuthTokens> {
    // Generate access token
    const accessToken = JwtUtil.generateAccessToken({ userId, email, role });

    // Generate refresh token
    const refreshToken = JwtUtil.generateRefreshToken({ userId, email, role });

    // Calculate expiry date
    const expiresAt = this.calculateRefreshTokenExpiry();

    // Store refresh token in database
    await this.authRepository.createRefreshToken({
      userId,
      token: refreshToken,
      expiresAt,
      userAgent,
      ipAddress,
    });

    return { accessToken, refreshToken };
  }

  private calculateRefreshTokenExpiry(): Date {
    // Parse JWT_REFRESH_EXPIRY (e.g., '7d', '30d')
    const match = JWT_REFRESH_EXPIRY.match(/^(\d+)([dhms])$/);
    if (!match) {
      throw new Error("Invalid JWT_REFRESH_EXPIRY format");
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const now = new Date();
    switch (unit) {
      case "d":
        now.setDate(now.getDate() + value);
        break;
      case "h":
        now.setHours(now.getHours() + value);
        break;
      case "m":
        now.setMinutes(now.getMinutes() + value);
        break;
      case "s":
        now.setSeconds(now.getSeconds() + value);
        break;
    }

    return now;
  }
}
