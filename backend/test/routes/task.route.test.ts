import request from "supertest";
import router from "../../src/routes/task.route.js";
import * as taskService from "../../src/lib/task.service.js";
import { ForbiddenException, NotFoundException } from "../../src/utils/app-error.js";
import { createTestApp } from "../helpers/app.js";
import { buildTask, TASK_ID, TIMESTAMP, USER_ID } from "../helpers/fixtures.js";
import { rejectNextRequest } from "../helpers/mock-auth.js";

vi.mock("../../src/middleware/auth.middleware.js", () => import("../helpers/mock-auth.js"));
vi.mock("../../src/lib/task.service.js", () => ({
  createTask: vi.fn(),
  getAllTasks: vi.fn(),
  getTaskById: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

const service = vi.mocked(taskService);
const app = createTestApp("/api/tasks", router);

const taskJson = (overrides = {}) => ({
  ...buildTask(),
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...overrides,
});

describe("Task Routes", () => {
  describe("POST /", () => {
    it("creates a task for the session user", async () => {
      service.createTask.mockResolvedValue(buildTask());

      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "  Buy groceries ", description: "Milk, eggs, and bread" });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ message: "Task created successfully", task: taskJson() });
      expect(service.createTask).toHaveBeenCalledWith({
        title: "Buy groceries",
        description: "Milk, eggs, and bread",
        userId: USER_ID,
      });
    });

    it("ignores a userId in the body", async () => {
      service.createTask.mockResolvedValue(buildTask());

      await request(app).post("/api/tasks").send({ title: "x", userId: "someone-else" }).expect(201);

      expect(service.createTask).toHaveBeenCalledWith({ title: "x", userId: USER_ID });
    });

    it("returns 400 for an invalid body", async () => {
      const res = await request(app).post("/api/tasks").send({ title: "" });

      expect(res.status).toBe(400);
      expect(res.body.errorCode).toBe("VALIDATION_ERROR");
      expect(service.createTask).not.toHaveBeenCalled();
    });

    it("returns 403 when the plan limit is reached", async () => {
      service.createTask.mockRejectedValue(new ForbiddenException("Task limit reached."));

      const res = await request(app).post("/api/tasks").send({ title: "x" });

      expect(res.status).toBe(403);
      expect(res.body.message).toBe("Task limit reached.");
    });
  });

  describe("GET /", () => {
    it("lists the user's tasks", async () => {
      service.getAllTasks.mockResolvedValue([buildTask()]);

      const res = await request(app).get("/api/tasks");

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "All tasks fetched successfully", tasks: [taskJson()] });
      expect(service.getAllTasks).toHaveBeenCalledWith(USER_ID);
    });
  });

  describe("GET /:id", () => {
    it("returns the task", async () => {
      service.getTaskById.mockResolvedValue(buildTask());

      const res = await request(app).get(`/api/tasks/${TASK_ID}`);

      expect(res.status).toBe(200);
      expect(res.body.task).toEqual(taskJson());
      expect(service.getTaskById).toHaveBeenCalledWith(TASK_ID, USER_ID);
    });

    it("returns 400 for a non-UUID id", async () => {
      await request(app).get("/api/tasks/not-a-uuid").expect(400);

      expect(service.getTaskById).not.toHaveBeenCalled();
    });

    it("returns 404 when the task is not found", async () => {
      service.getTaskById.mockRejectedValue(new NotFoundException("Task not found"));

      const res = await request(app).get(`/api/tasks/${TASK_ID}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Task not found");
    });
  });

  describe("PUT /:id", () => {
    it("updates the task", async () => {
      service.updateTask.mockResolvedValue(buildTask({ completed: true }));

      const res = await request(app).put(`/api/tasks/${TASK_ID}`).send({ completed: true });

      expect(res.status).toBe(200);
      expect(res.body.task.completed).toBe(true);
      expect(service.updateTask).toHaveBeenCalledWith(TASK_ID, USER_ID, { completed: true });
    });

    it("returns 400 for an empty update", async () => {
      await request(app).put(`/api/tasks/${TASK_ID}`).send({}).expect(400);

      expect(service.updateTask).not.toHaveBeenCalled();
    });
  });

  describe("DELETE /:id", () => {
    it("deletes the task", async () => {
      service.deleteTask.mockResolvedValue(buildTask());

      const res = await request(app).delete(`/api/tasks/${TASK_ID}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Task deleted successfully" });
      expect(service.deleteTask).toHaveBeenCalledWith(TASK_ID, USER_ID);
    });
  });

  it.each([
    ["post", "/api/tasks"],
    ["get", "/api/tasks"],
    ["get", `/api/tasks/${TASK_ID}`],
    ["put", `/api/tasks/${TASK_ID}`],
    ["delete", `/api/tasks/${TASK_ID}`],
  ] as const)("%s %s returns 401 without a session", async (method, path) => {
    rejectNextRequest();

    const res = await request(app)[method](path).send({ title: "x" });

    expect(res.status).toBe(401);
    expect(res.body.errorCode).toBe("ACCESS_UNAUTHORIZED");
    for (const fn of Object.values(service)) expect(fn).not.toHaveBeenCalled();
  });
});
