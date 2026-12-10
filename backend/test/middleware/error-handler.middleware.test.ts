import express from "express";
import request from "supertest";
import { z } from "zod";
import { errorHandler } from "../../src/middleware/error-handler.middleware.js";
import { NotFoundException } from "../../src/utils/app-error.js";

const appThrowing = (error: unknown) => {
  const app = express();
  app.use(express.json());
  app.post("/boom", () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
};

describe("errorHandler", () => {
  it("returns 400 for malformed JSON bodies", async () => {
    const res = await request(appThrowing(new Error("unused")))
      .post("/boom")
      .set("Content-Type", "application/json")
      .send('{"title":');

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({
      message: "Invalid JSON format. Please check your request body.",
      errorCode: "VALIDATION_ERROR",
    });
  });

  it("returns 400 with the issues for Zod errors", async () => {
    const result = z.object({ title: z.string() }).safeParse({});

    const res = await request(appThrowing(result.error)).post("/boom");

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation failed");
    expect(res.body.errorCode).toBe("VALIDATION_ERROR");
    expect(res.body.errors[0].path).toEqual(["title"]);
  });

  it("uses the status and code of an AppError", async () => {
    const res = await request(appThrowing(new NotFoundException("Task not found"))).post("/boom");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      message: "Task not found",
      errorCode: "RESOURCE_NOT_FOUND",
      path: "/boom",
      method: "POST",
    });
  });

  it("hides the details of unexpected errors", async () => {
    const res = await request(appThrowing(new Error("db password is hunter2"))).post("/boom");

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Internal Server Error");
    expect(JSON.stringify(res.body)).not.toContain("hunter2");
  });
});
