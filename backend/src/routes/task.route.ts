import { Router } from "express";
import { z } from "zod";
import { authenticated, registry } from "../lib/openapi.js";
import {
  errorResponses,
  messageResponseSchema,
} from "../common/schema/common.schema.js";
import {
  createTaskSchema,
  taskIdSchema,
  taskSchema,
  updateTaskSchema,
} from "../common/schema/task.schema.js";
import {
  createTaskController,
  getAllTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

/**
 * Router for task-related endpoints.
 */
const taskRoutes = Router();

const taskResponse = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: z.object({ message: z.string(), task: taskSchema }),
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/tasks",
  summary: "Create a new task",
  description:
    "Creates a new task for the authenticated user. Fails with 403 when the user has reached their plan's task limit.",
  tags: ["Tasks"],
  security: authenticated,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: createTaskSchema } },
    },
  },
  responses: {
    201: taskResponse("Task created successfully"),
    ...errorResponses.badRequest,
    ...errorResponses.unauthorized,
    ...errorResponses.forbidden,
    ...errorResponses.tooManyRequests,
  },
});
taskRoutes.post("/", requireAuth, createTaskController);

registry.registerPath({
  method: "get",
  path: "/tasks",
  summary: "Get all tasks for the user",
  tags: ["Tasks"],
  security: authenticated,
  responses: {
    200: {
      description: "Tasks retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            tasks: z.array(taskSchema),
          }),
        },
      },
    },
    ...errorResponses.unauthorized,
    ...errorResponses.tooManyRequests,
  },
});
taskRoutes.get("/", requireAuth, getAllTasksController);

registry.registerPath({
  method: "get",
  path: "/tasks/{id}",
  summary: "Get a task by ID",
  tags: ["Tasks"],
  security: authenticated,
  request: {
    params: z.object({ id: taskIdSchema }),
  },
  responses: {
    200: taskResponse("Task retrieved successfully"),
    ...errorResponses.badRequest,
    ...errorResponses.unauthorized,
    ...errorResponses.notFound,
    ...errorResponses.tooManyRequests,
  },
});
taskRoutes.get("/:id", requireAuth, getTaskByIdController);

registry.registerPath({
  method: "put",
  path: "/tasks/{id}",
  summary: "Update a task",
  tags: ["Tasks"],
  security: authenticated,
  request: {
    params: z.object({ id: taskIdSchema }),
    body: {
      required: true,
      content: { "application/json": { schema: updateTaskSchema } },
    },
  },
  responses: {
    200: taskResponse("Task updated successfully"),
    ...errorResponses.badRequest,
    ...errorResponses.unauthorized,
    ...errorResponses.notFound,
    ...errorResponses.tooManyRequests,
  },
});
taskRoutes.put("/:id", requireAuth, updateTaskController);

registry.registerPath({
  method: "delete",
  path: "/tasks/{id}",
  summary: "Delete a task",
  tags: ["Tasks"],
  security: authenticated,
  request: {
    params: z.object({ id: taskIdSchema }),
  },
  responses: {
    200: {
      description: "Task deleted successfully",
      content: { "application/json": { schema: messageResponseSchema } },
    },
    ...errorResponses.badRequest,
    ...errorResponses.unauthorized,
    ...errorResponses.notFound,
    ...errorResponses.tooManyRequests,
  },
});
taskRoutes.delete("/:id", requireAuth, deleteTaskController);

export default taskRoutes;
