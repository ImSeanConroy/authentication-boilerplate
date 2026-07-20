import { Router } from "express";
import {
  createTaskController,
  getAllTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const taskRoutes = Router();

taskRoutes.post("/", requireAuth, createTaskController);
taskRoutes.get("/", requireAuth, getAllTasksController);
taskRoutes.get("/:id", requireAuth, getTaskByIdController);
taskRoutes.put("/:id", requireAuth, updateTaskController);
taskRoutes.delete("/:id", requireAuth, deleteTaskController);

export default taskRoutes;
