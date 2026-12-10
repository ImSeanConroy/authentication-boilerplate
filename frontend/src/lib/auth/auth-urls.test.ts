import { describe, expect, it } from "vitest"
import { toFrontendUrl } from "@/lib/auth/auth-urls"

describe("toFrontendUrl", () => {
  it("resolves a path against the frontend URL", () => {
    expect(toFrontendUrl("/reset-password")).toBe("http://localhost:5173/reset-password")
  })

  it("strips newlines and surrounding whitespace from the path", () => {
    expect(toFrontendUrl(" /tasks\n")).toBe("http://localhost:5173/tasks")
  })
})
