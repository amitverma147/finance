import jwt from "jsonwebtoken";
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRY,
  JWT_REFRESH_EXPIRY,
} from "../../config/env.js";
import { JwtPayload } from "../types/common.types.js";
import { UnauthorizedError } from "../errors/AppError.js";
import { ErrorCodes } from "../errors/errorCodes.js";

export class JwtUtil {
  static generateAccessToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
    const expiresIn = JWT_ACCESS_EXPIRY as jwt.SignOptions["expiresIn"];

    return jwt.sign(payload, JWT_ACCESS_SECRET, {
      expiresIn,
    });
  }

  static generateRefreshToken(
    payload: Omit<JwtPayload, "iat" | "exp">,
  ): string {
    const expiresIn = JWT_REFRESH_EXPIRY as jwt.SignOptions["expiresIn"];

    return jwt.sign(payload, JWT_REFRESH_SECRET, {
      expiresIn,
    });
  }

  static verifyAccessToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, JWT_ACCESS_SECRET) as JwtPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedError("Access token expired");
      }
      throw new UnauthorizedError("Invalid access token");
    }
  }

  static verifyRefreshToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, JWT_REFRESH_SECRET) as JwtPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedError("Refresh token expired");
      }
      throw new UnauthorizedError("Invalid refresh token");
    }
  }

  static decodeToken(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload;
    } catch {
      return null;
    }
  }
}
