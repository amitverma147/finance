import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service.js";
import { ResponseUtil } from "../../common/utils/response.util.js";
import { RegisterInput, LoginInput } from "./auth.schema.js";
import {
  COOKIE_DOMAIN,
  COOKIE_SECURE,
  isProduction,
} from "../../config/env.js";
import { AuthRequest } from "../../common/types/common.types.js";

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const input: RegisterInput = req.body;
      const result = await this.authService.register(input);

      // Set refresh token in httpOnly cookie
      this.setRefreshTokenCookie(res, result.refreshToken);

      ResponseUtil.created(res, {
        user: result.user,
        accessToken: result.accessToken,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const input: LoginInput = req.body;
      const context = {
        userAgent: req.get("user-agent"),
        ipAddress: this.getClientIp(req),
      };

      const result = await this.authService.login(input, context);

      // Set refresh token in httpOnly cookie
      this.setRefreshTokenCookie(res, result.refreshToken);

      ResponseUtil.success(res, {
        user: result.user,
        accessToken: result.accessToken,
      });
    } catch (error) {
      next(error);
    }
  };

  refresh = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Get refresh token from cookie or body
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

      if (!refreshToken) {
        ResponseUtil.error(
          res,
          "Refresh token is required",
          "MISSING_REFRESH_TOKEN",
          401,
        );
        return;
      }

      const tokens = await this.authService.refreshAccessToken(refreshToken);

      // Set new refresh token in cookie
      this.setRefreshTokenCookie(res, tokens.refreshToken);

      ResponseUtil.success(res, {
        accessToken: tokens.accessToken,
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (refreshToken) {
        await this.authService.logout(refreshToken);
      }

      // Clear refresh token cookie
      this.clearRefreshTokenCookie(res);

      ResponseUtil.success(res, { message: "Logged out successfully" });
    } catch (error) {
      next(error);
    }
  };

  logoutAll = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.user) {
        ResponseUtil.error(res, "Unauthorized", "UNAUTHORIZED", 401);
        return;
      }

      await this.authService.logoutAll(req.user.id);

      // Clear refresh token cookie
      this.clearRefreshTokenCookie(res);

      ResponseUtil.success(res, {
        message: "Logged out from all devices successfully",
      });
    } catch (error) {
      next(error);
    }
  };

  getCurrentUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.user) {
        ResponseUtil.error(res, "Unauthorized", "UNAUTHORIZED", 401);
        return;
      }

      ResponseUtil.success(res, req.user);
    } catch (error) {
      next(error);
    }
  };

  private setRefreshTokenCookie(res: Response, refreshToken: string): void {
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: COOKIE_SECURE,
      sameSite: isProduction ? "strict" : "lax",
      domain: COOKIE_DOMAIN,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: "/",
    });
  }

  private clearRefreshTokenCookie(res: Response): void {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: COOKIE_SECURE,
      sameSite: isProduction ? "strict" : "lax",
      domain: COOKIE_DOMAIN,
      path: "/",
    });
  }

  private getClientIp(req: Request): string {
    return (
      (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
      req.socket.remoteAddress ||
      "unknown"
    );
  }
}
