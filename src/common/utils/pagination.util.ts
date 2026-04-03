import { PaginationParams, PaginationMeta } from '../types/common.types.js';

export class PaginationUtil {
  static readonly DEFAULT_PAGE = 1;
  static readonly DEFAULT_LIMIT = 20;
  static readonly MAX_LIMIT = 100;

  static parsePaginationParams(
    page?: string | number,
    limit?: string | number
  ): PaginationParams {
    const parsedPage = Math.max(
      1,
      parseInt(String(page || this.DEFAULT_PAGE), 10) || this.DEFAULT_PAGE
    );
    const parsedLimit = Math.min(
      this.MAX_LIMIT,
      Math.max(1, parseInt(String(limit || this.DEFAULT_LIMIT), 10) || this.DEFAULT_LIMIT)
    );

    return {
      page: parsedPage,
      limit: parsedLimit,
    };
  }

  static calculateOffset(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  static createMeta(page: number, limit: number, total: number): PaginationMeta {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}