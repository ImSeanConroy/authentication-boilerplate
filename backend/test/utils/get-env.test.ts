import { getEnv } from "../../src/utils/get-env.js";

describe("getEnv", () => {
  it("returns the variable when it is set", () => {
    vi.stubEnv("TEST_GET_ENV", "value");
    expect(getEnv("TEST_GET_ENV", "fallback")).toBe("value");
  });

  it("returns an empty string rather than the default when set to empty", () => {
    vi.stubEnv("TEST_GET_ENV", "");
    expect(getEnv("TEST_GET_ENV", "fallback")).toBe("");
  });

  it("falls back to the default when unset", () => {
    vi.stubEnv("TEST_GET_ENV", undefined);
    expect(getEnv("TEST_GET_ENV", "fallback")).toBe("fallback");
  });

  it("throws when unset with no default", () => {
    vi.stubEnv("TEST_GET_ENV", undefined);
    expect(() => getEnv("TEST_GET_ENV")).toThrow("Environment variable TEST_GET_ENV is not set");
  });
});
