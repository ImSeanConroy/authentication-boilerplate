import { describe, expect, it, vi } from "vitest"

/** config.ts and o-auth-providers.ts read env at import time, so re-import per test. */
const loadProviders = async () => {
  vi.resetModules()
  const { config } = await import("@/config")
  const { ENABLED_OAUTH_PROVIDERS } = await import("@/lib/auth/o-auth-providers")
  return { config, ENABLED_OAUTH_PROVIDERS }
}

describe("OAuth provider flags", () => {
  it("reads each provider's own flag", async () => {
    vi.stubEnv("VITE_ENABLE_GOOGLE_AUTH", "true")
    vi.stubEnv("VITE_ENABLE_GITHUB_AUTH", "false")

    const { config, ENABLED_OAUTH_PROVIDERS } = await loadProviders()

    expect(config.ENABLE_GOOGLE_AUTH).toBe("true")
    expect(config.ENABLE_GITHUB_AUTH).toBe("false")
    expect(ENABLED_OAUTH_PROVIDERS).toEqual(["google"])
  })

  it("hides providers whose flag is false", async () => {
    vi.stubEnv("VITE_ENABLE_GOOGLE_AUTH", "false")
    vi.stubEnv("VITE_ENABLE_GITHUB_AUTH", "true")

    const { ENABLED_OAUTH_PROVIDERS } = await loadProviders()

    expect(ENABLED_OAUTH_PROVIDERS).toEqual(["github"])
  })
})
