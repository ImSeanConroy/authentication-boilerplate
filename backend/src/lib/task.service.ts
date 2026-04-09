import { and, eq } from "drizzle-orm";
import { db } from "../db/db.js";
import { task } from "../db/schema.js";
import crypto from "node:crypto";
import { NotFoundException } from "../utils/app-error.js";
import { logger } from "../common/config/logger.config.js";

export const createTask = async (data: {
  userId: string;
  title: string;
  description?: string;
}) => {
  const [created] = await db
    .insert(task)
    .values({
      id: crypto.randomUUID(),
      ...data,
    })
    .returning();

  logger.info("Task created", { context: "TaskService", taskId: created.id, userId: data.userId });
  return created;
};

export const getAllTasks = async (userId: string) => {
  const tasks = await db.select().from(task).where(eq(task.userId, userId));
  logger.debug("Tasks fetched", { context: "TaskService", userId, count: tasks.length });
  return tasks;
};

export const getTaskById = async (id: string, userId: string) => {
  const [found] = await db
    .select()
    .from(task)
    .where(and(eq(task.id, id), eq(task.userId, userId)))
    .limit(1);

  if (!found) {
    throw new NotFoundException("Task not found");
  }

  return found;
};

export const updateTask = async (
  id: string,
  userId: string,
  data: Partial<{ title: string; description: string; completed: boolean }>,
) => {
  const [updated] = await db
    .update(task)
    .set(data)
    .where(and(eq(task.id, id), eq(task.userId, userId)))
    .returning();

  if (!updated) {
    throw new NotFoundException("Task not found");
  }

  logger.info("Task updated", { context: "TaskService", taskId: id, userId });
  return updated;
};

export const deleteTask = async (id: string, userId: string) => {
  const [deleted] = await db
    .delete(task)
    .where(and(eq(task.id, id), eq(task.userId, userId)))
    .returning();

  if (!deleted) {
    throw new NotFoundException("Task not found");
  }

  logger.info("Task deleted", { context: "TaskService", taskId: id, userId });
  return deleted;
};
