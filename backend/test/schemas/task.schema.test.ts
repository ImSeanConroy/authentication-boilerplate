import {
  createTaskSchema,
  taskIdSchema,
  updateTaskSchema,
} from "../../src/common/schema/task.schema.js";
import { TASK_ID } from "../helpers/fixtures.js";

describe("task schemas", () => {
  describe("taskIdSchema", () => {
    it("accepts a UUID, trimming whitespace", () => {
      expect(taskIdSchema.parse(` ${TASK_ID} `)).toBe(TASK_ID);
    });

    it("rejects anything else", () => {
      expect(taskIdSchema.safeParse("not-a-uuid").success).toBe(false);
    });
  });

  describe("createTaskSchema", () => {
    it("trims the title and description", () => {
      expect(createTaskSchema.parse({ title: "  Buy milk  ", description: " soon " })).toEqual({
        title: "Buy milk",
        description: "soon",
      });
    });

    it("allows the description to be omitted", () => {
      expect(createTaskSchema.parse({ title: "Buy milk" })).toEqual({ title: "Buy milk" });
    });

    it.each([
      ["a missing title", {}],
      ["a blank title", { title: "   " }],
      ["a title over 255 characters", { title: "a".repeat(256) }],
      ["a description over 1000 characters", { title: "ok", description: "a".repeat(1001) }],
    ])("rejects %s", (_label, input) => {
      expect(createTaskSchema.safeParse(input).success).toBe(false);
    });

    it("drops unknown fields such as userId", () => {
      expect(createTaskSchema.parse({ title: "ok", userId: "someone-else" })).toEqual({ title: "ok" });
    });
  });

  describe("updateTaskSchema", () => {
    it("accepts a partial update", () => {
      expect(updateTaskSchema.parse({ completed: true })).toEqual({ completed: true });
    });

    it("rejects an empty update", () => {
      const result = updateTaskSchema.safeParse({});

      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toBe("At least one field must be provided");
    });

    it("rejects a blank title", () => {
      expect(updateTaskSchema.safeParse({ title: "" }).success).toBe(false);
    });

    it("rejects a non-boolean completed", () => {
      expect(updateTaskSchema.safeParse({ completed: "yes" }).success).toBe(false);
    });
  });
});
