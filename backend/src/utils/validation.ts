import type { ZodType } from "zod";
import { AppError, type ValidationIssue } from "./errors";
import { idParamSchema } from "../validation/common";

export const parseInput = <T>(schema: ZodType<T>, data: unknown): T => {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details: ValidationIssue[] = result.error.issues.map((issue) => ({
      path: issue.path.map(String).join("."),
      message: issue.message,
    }));
    throw new AppError(400, details[0]?.message ?? "Datos inválidos", details);
  }
  return result.data;
};

export const parseIdParam = (params: unknown): number =>
  parseInput(idParamSchema, params).id;
