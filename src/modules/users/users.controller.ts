import { Response, NextFunction } from "express";
import { UsersService } from "./users.service.js";
import { ResponseUtil } from "../../common/utils/response.util.js";
import { AuthRequest } from "../../common/types/common.types.js";
import {
  CreateUserInput,
  UpdateUserInput,
  UpdatePasswordInput,
  ListUsersQuery,
} from "./users.schema.js";

export class UsersController {
  constructor(private usersService: UsersService) {}

  create = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const input: CreateUserInput = req.body;
      const user = await this.usersService.createUser(input, req.user!.id);
      ResponseUtil.created(res, user);
    } catch (error) {
      next(error);
    }
  };

  getById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      const user = await this.usersService.getUserById(
        id,
        req.user!.id,
        req.user!.role,
      );
      ResponseUtil.success(res, user);
    } catch (error) {
      next(error);
    }
  };

  list = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const query: ListUsersQuery = req.query as any;
      const result = await this.usersService.listUsers(query, req.user!.role);
      ResponseUtil.successWithMeta(res, result.users, result.meta);
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      const input: UpdateUserInput = req.body;
      const user = await this.usersService.updateUser(
        id,
        input,
        req.user!.id,
        req.user!.role,
      );
      ResponseUtil.success(res, user);
    } catch (error) {
      next(error);
    }
  };

  updatePassword = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      const input: UpdatePasswordInput = req.body;
      await this.usersService.updatePassword(id, input, req.user!.id);
      ResponseUtil.success(res, { message: "Password updated successfully" });
    } catch (error) {
      next(error);
    }
  };

  delete = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      await this.usersService.deleteUser(id, req.user!.id, req.user!.role);
      ResponseUtil.success(res, { message: "User deleted successfully" });
    } catch (error) {
      next(error);
    }
  };
}
