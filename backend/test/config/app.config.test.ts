const loadConfig = async () => {
  vi.resetModules();
  const { config } = await import("../../src/common/config/app.config.js");
  return config;
};

describe("app config", () => {
  it.each([
    ["true", true],
    ["TRUE", true],
    [" true ", true],
    ["false", false],
    ["", false],
    ["0", false],
    ["yes", false],
  ])("parses ENABLE_STRIPE_PAYMENT=%j as %s", async (value, expected) => {
    vi.stubEnv("ENABLE_STRIPE_PAYMENT", value);

    const config = await loadConfig();

    expect(config.ENABLE_STRIPE_PAYMENT).toBe(expected);
  });

  it("treats missing feature flags as disabled", async () => {
    vi.stubEnv("ENABLE_GOOGLE_AUTH", undefined);
    vi.stubEnv("ENABLE_GITHUB_AUTH", undefined);

    const config = await loadConfig();

    expect(config.ENABLE_GOOGLE_AUTH).toBe(false);
    expect(config.ENABLE_GITHUB_AUTH).toBe(false);
  });

  it("splits and trims TRUSTED_ORIGINS", async () => {
    vi.stubEnv("TRUSTED_ORIGINS", "http://a.test, http://b.test ,,");

    const config = await loadConfig();

    expect(config.TRUSTED_ORIGINS).toEqual(["http://a.test", "http://b.test"]);
  });

  it("throws when a required variable is missing", async () => {
    vi.stubEnv("SECRET", undefined);

    await expect(loadConfig()).rejects.toThrow("Environment variable SECRET is not set");
  });
});
