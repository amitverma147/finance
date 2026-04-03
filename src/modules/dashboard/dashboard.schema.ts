import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { RecordType, RecordCategory } from "../../common/types/common.types.js";

extendZodWithOpenApi(z);

// Summary query schema
export const getSummarySchema = z.object({
  query: z.object({
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  }),
});

// Category breakdown schema
export const getCategoryBreakdownSchema = z.object({
  query: z.object({
    type: z.nativeEnum(RecordType).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  }),
});

// Trends schema
export const getTrendsSchema = z.object({
  query: z.object({
    period: z.enum(["daily", "weekly", "monthly", "yearly"]).default("monthly"),
    type: z.nativeEnum(RecordType).optional(),
    limit: z
      .string()
      .default("12")
      .transform(Number)
      .pipe(z.number().min(1).max(365)),
  }),
});

// Recent activity schema
export const getRecentActivitySchema = z.object({
  query: z.object({
    limit: z
      .string()
      .default("10")
      .transform(Number)
      .pipe(z.number().min(1).max(50)),
  }),
});

// Types
export type GetSummaryQuery = z.infer<typeof getSummarySchema>["query"];
export type GetCategoryBreakdownQuery = z.infer<
  typeof getCategoryBreakdownSchema
>["query"];
export type GetTrendsQuery = z.infer<typeof getTrendsSchema>["query"];
export type GetRecentActivityQuery = z.infer<
  typeof getRecentActivitySchema
>["query"];
