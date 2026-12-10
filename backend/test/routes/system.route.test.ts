import request from "supertest";
import router from "../../src/routes/system.route.js";
import { createTestApp } from "../helpers/app.js";

describe("System Routes", () => {
  it("GET /status reports ok without authentication", async () => {
    const res = await request(createTestApp("/api/status", router)).get("/api/status");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
