import { Request, Response } from "express";
import * as taskService from "../lib/task.service.js";
import {
  createTaskSchema,
  taskIdSchema,
  updateTaskSchema,
} from "../validation/task.validation.js";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";

/**
 * Controller to create a new task.
 */
export const createTaskController = asyncHandler(async (req: Request, res: Response) => {
  const body = createTaskSchema.parse(req.body);
  const userId = res.locals.session.user.id;
  const task = await taskService.createTask({ ...body, userId });
  return res.status(HTTPSTATUS.CREATED).json({
    message: "Task created successfully",
    task,
  });
});

/**
 * Controller to update an existing task by ID.
 */
export const updateTaskController = asyncHandler(async (req: Request, res: Response) => {
  const taskId = taskIdSchema.parse(req.params.id);
  const body = updateTaskSchema.parse(req.body);
  const userId = res.locals.session.user.id;
  const task = await taskService.updateTask(taskId, userId, body);
  return res.status(HTTPSTATUS.OK).json({
    message: "Task updated successfully",
    task,
  });
});

/**
 * Controller to fetch all tasks.
 */
export const getAllTasksController = asyncHandler(async (_req: Request, res: Response) => {
  const userId = res.locals.session.user.id;
  const tasks = await taskService.getAllTasks(userId);
  return res.status(HTTPSTATUS.OK).json({
    message: "All tasks fetched successfully",
    tasks,
  });
});

/**
 * Controller to fetch a single task by ID.
 */
export const getTaskByIdController = asyncHandler(async (req: Request, res: Response) => {
  const taskId = taskIdSchema.parse(req.params.id);
  const userId = res.locals.session.user.id;
  const task = await taskService.getTaskById(taskId, userId);
  return res.status(HTTPSTATUS.OK).json({
    message: "Task fetched successfully",
    task,
  });
});

/**
 * Controller to delete a task by ID.
 */
export const deleteTaskController = asyncHandler(async (req: Request, res: Response) => {
  const taskId = taskIdSchema.parse(req.params.id);
  const userId = res.locals.session.user.id;
  await taskService.deleteTask(taskId, userId);
  return res.status(HTTPSTATUS.OK).json({
    message: "Task deleted successfully",
  });
});
