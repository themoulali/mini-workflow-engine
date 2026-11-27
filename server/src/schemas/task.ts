import { z } from "zod";

export const statusSchema = z.enum(["TODO", "IN_PROGRESS", "DONE"]);
export const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);
export const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().default(""),
  status: statusSchema.optional().default("TODO"),
  priority: prioritySchema.optional().default("MEDIUM"),
  dueDate: z.string().datetime().nullable().optional()
}).strict();

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  dueDate: z.string().datetime().nullable().optional()
}).strict().refine(v => Object.keys(v).length > 0, "At least one field is required");

export const listQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sortBy: z.enum(["createdAt", "updatedAt", "dueDate", "title"]).default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc")
});
