import { Response, NextFunction } from "express";
import { RecordsService } from "./records.service.js";
import { ResponseUtil } from "../../common/utils/response.util.js";
import { AuthRequest } from "../../common/types/common.types.js";
import {
  CreateRecordInput,
  UpdateRecordInput,
  ListRecordsQuery,
} from "./records.schema.js";

export class RecordsController {
  constructor(private recordsService: RecordsService) {}

  create = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const input: CreateRecordInput = req.body;
      const record = await this.recordsService.createRecord(
        input,
        req.user!.id,
        req.user!.role,
      );
      ResponseUtil.created(res, record);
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
      const record = await this.recordsService.getRecordById(
        id,
        req.user!.id,
        req.user!.role,
      );
      ResponseUtil.success(res, record);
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
      const query: ListRecordsQuery = req.query as any;
      const result = await this.recordsService.listRecords(
        query,
        req.user!.id,
        req.user!.role,
      );
      ResponseUtil.successWithMeta(res, result.records, result.meta);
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
      const input: UpdateRecordInput = req.body;
      const record = await this.recordsService.updateRecord(
        id,
        input,
        req.user!.id,
        req.user!.role,
      );
      ResponseUtil.success(res, record);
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
      await this.recordsService.deleteRecord(id, req.user!.id, req.user!.role);
      ResponseUtil.success(res, { message: "Record deleted successfully" });
    } catch (error) {
      next(error);
    }
  };
}
