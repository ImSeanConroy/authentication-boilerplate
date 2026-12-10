import request from "supertest";
import router from "../../src/routes/protected.route.js";
import { createTestApp } from "../helpers/app.js";
import { USER_ID } from "../helpers/fixtures.js";
import { rejectNextRequest } from "../helpers/mock-auth.js";

vi.mock("../../src/middleware/auth.middleware.js", () => import("../helpers/mock-auth.js"));

const app = createTestApp("/api/protected", router);

describe("Protected Routes", () => {
  it("GET /me returns the session user and session", async () => {
    const res = await request(app).get("/api/protected/me");

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Authenticated");
    expect(res.body.user.id).toBe(USER_ID);
    expect(res.body.session.userId).toBe(USER_ID);
  });

  it("GET /me returns 401 without a session", async () => {
    rejectNextRequest();

    await request(app).get("/api/protected/me").expect(401);
  });
});
