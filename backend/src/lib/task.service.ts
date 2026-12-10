import { and, eq, count, asc, inArray } from "drizzle-orm";
import { db } from "../db/db.js";
import { task, subscription } from "../db/schema.js";
import crypto from "node:crypto";
import { NotFoundException, ForbiddenException } from "../utils/app-error.js";
import { logger } from "../common/config/logger.config.js";
import { STRIPE_PLANS, FREE_PLAN_TASK_LIMIT } from "./auth/stripe.js";

const getTaskLimit = async (userId: string): Promise<number> => {
  const [activeSub] = await db
    .select({ plan: subscription.plan })
    .from(subscription)
    .where(
      and(
        eq(subscription.referenceId, userId),
        inArray(subscription.status, ["active", "trialing"]),
      ),
    )
    .limit(1);

  if (!activeSub) {
    return FREE_PLAN_TASK_LIMIT;
  }

  const plan = STRIPE_PLANS.find((p) => p.name === activeSub.plan);
  if (!plan) {
    return FREE_PLAN_TASK_LIMIT;
  }

  return plan.limits.tasks;
};

export const createTask = async (data: {
  userId: string;
  title: string;
  description?: string;
}) => {
  const taskLimit = await getTaskLimit(data.userId);

  if (taskLimit !== -1) {
    const [{ taskCount }] = await db
      .select({ taskCount: count() })
      .from(task)
      .where(eq(task.userId, data.userId));

    if (taskCount >= taskLimit) {
      throw new ForbiddenException(
        `Task limit reached. Your plan allows ${taskLimit} tasks. Upgrade your plan to create more.`,
      );
    }
  }

  const [created] = await db
    .insert(task)
    .values({
      id: crypto.randomUUID(),
      ...data,
    })
    .returning();

  logger.info("Task created", {
    context: "TaskService",
    taskId: created.id,
    userId: data.userId,
  });
  return created;
};

export const getAllTasks = async (userId: string) => {
  const tasks = await db
    .select()
    .from(task)
    .where(eq(task.userId, userId))
    .orderBy(asc(task.completed), asc(task.title));
  logger.debug("Tasks fetched", {
    context: "TaskService",
    userId,
    count: tasks.length,
  });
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
