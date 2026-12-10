import { z } from "zod";
import { registry } from "../../lib/openapi.js";

export const taskIdSchema = z
  .string()
  .trim()
  .uuid("Invalid task ID")
  .openapi({ description: "The task ID", format: "uuid" });

export const taskSchema = registry.register(
  "Task",
  z.object({
    id: z.uuid(),
    userId: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    completed: z.boolean(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
);

export const createTaskSchema = registry.register(
  "CreateTaskInput",
  z.object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(255, "Title must be 255 characters or less")
      .openapi({ example: "Buy groceries" }),
    description: z
      .string()
      .trim()
      .max(1000, "Description must be 1000 characters or less")
      .optional()
      .openapi({ example: "Milk, eggs, and bread" }),
  }),
);

export const updateTaskSchema = registry.register(
  "UpdateTaskInput",
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(255, "Title must be 255 characters or less")
        .optional(),
      description: z
        .string()
        .trim()
        .max(1000, "Description must be 1000 characters or less")
        .optional(),
      completed: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    })
    .openapi({ description: "At least one field must be provided" }),
);
