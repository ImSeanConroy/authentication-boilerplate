import * as taskService from "../../src/lib/task.service.js";
import { FREE_PLAN_TASK_LIMIT } from "../../src/lib/auth/stripe.js";
import { ForbiddenException, NotFoundException } from "../../src/utils/app-error.js";
import { argsOf, queries, queueResults } from "../helpers/mock-db.js";
import { renderSql } from "../helpers/sql.js";
import { buildTask, OTHER_USER_ID, TASK_ID, USER_ID } from "../helpers/fixtures.js";

vi.mock("../../src/db/db.js", () => import("../helpers/mock-db.js"));

const whereParams = (type: "select" | "update" | "delete", index = 0) =>
  renderSql(argsOf(type, "where", index)[0]).params;

describe("Task Service", () => {
  describe("createTask", () => {
    const input = { userId: USER_ID, title: "Buy groceries" };

    it("creates the task when the free plan has room", async () => {
      const created = buildTask();
      queueResults([], [{ taskCount: FREE_PLAN_TASK_LIMIT - 1 }], [created]);

      await expect(taskService.createTask(input)).resolves.toBe(created);

      const [values] = argsOf("insert", "values") as [Record<string, unknown>];
      expect(values).toMatchObject(input);
      expect(values.id).toEqual(expect.stringMatching(/^[0-9a-f-]{36}$/));
    });

    it("throws ForbiddenException at the free plan limit", async () => {
      queueResults([], [{ taskCount: FREE_PLAN_TASK_LIMIT }]);

      const error = await taskService.createTask(input).catch((e) => e);

      expect(error).toBeInstanceOf(ForbiddenException);
      expect(error.message).toContain(`allows ${FREE_PLAN_TASK_LIMIT} tasks`);
      expect(queries.some((q) => q.type === "insert")).toBe(false);
    });

    it("uses the plan's limit for an active subscription", async () => {
      queueResults([{ plan: "basic" }], [{ taskCount: 9 }], [buildTask()]);

      await taskService.createTask(input);

      queueResults([{ plan: "basic" }], [{ taskCount: 10 }]);
      await expect(taskService.createTask(input)).rejects.toThrow("allows 10 tasks");
    });

    it("counts trialing subscriptions as active", async () => {
      queueResults([{ plan: "basic" }], [{ taskCount: 9 }], [buildTask()]);

      await taskService.createTask(input);

      expect(whereParams("select", 0)).toEqual([USER_ID, "active", "trialing"]);
    });

    it("skips the count for unlimited plans", async () => {
      queueResults([{ plan: "pro" }], [buildTask()]);

      await taskService.createTask(input);

      expect(queries.map((q) => q.type)).toEqual(["select", "insert"]);
    });

    it("falls back to the free limit for an unknown plan", async () => {
      queueResults([{ plan: "legacy" }], [{ taskCount: FREE_PLAN_TASK_LIMIT }]);

      await expect(taskService.createTask(input)).rejects.toThrow(ForbiddenException);
    });
  });

  describe("getAllTasks", () => {
    it("returns only the user's tasks", async () => {
      const tasks = [buildTask(), buildTask({ id: "task-2", completed: true })];
      queueResults(tasks);

      await expect(taskService.getAllTasks(USER_ID)).resolves.toBe(tasks);
      expect(whereParams("select")).toEqual([USER_ID]);
    });
  });

  describe("getTaskById", () => {
    it("returns the task when it belongs to the user", async () => {
      const found = buildTask();
      queueResults([found]);

      await expect(taskService.getTaskById(TASK_ID, USER_ID)).resolves.toBe(found);
      expect(whereParams("select")).toEqual([TASK_ID, USER_ID]);
    });

    it("throws NotFoundException for another user's task", async () => {
      queueResults([]);

      await expect(taskService.getTaskById(TASK_ID, OTHER_USER_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateTask", () => {
    it("updates the user's task and returns it", async () => {
      const updated = buildTask({ completed: true });
      queueResults([updated]);

      await expect(taskService.updateTask(TASK_ID, USER_ID, { completed: true })).resolves.toBe(updated);
      expect(argsOf("update", "set")).toEqual([{ completed: true }]);
      expect(whereParams("update")).toEqual([TASK_ID, USER_ID]);
    });

    it("throws NotFoundException when nothing matched", async () => {
      queueResults([]);

      await expect(taskService.updateTask(TASK_ID, OTHER_USER_ID, { title: "x" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("deleteTask", () => {
    it("deletes the user's task", async () => {
      const deleted = buildTask();
      queueResults([deleted]);

      await expect(taskService.deleteTask(TASK_ID, USER_ID)).resolves.toBe(deleted);
      expect(whereParams("delete")).toEqual([TASK_ID, USER_ID]);
    });

    it("throws NotFoundException when nothing matched", async () => {
      queueResults([]);

      await expect(taskService.deleteTask(TASK_ID, OTHER_USER_ID)).rejects.toThrow(NotFoundException);
    });
  });
});
