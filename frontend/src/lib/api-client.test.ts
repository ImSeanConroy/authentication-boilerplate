import { describe, expect, it, vi } from "vitest"
import { apiRequest, unwrapAuth } from "@/lib/api-client"

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

const stubFetch = (impl: () => Promise<Response>) => {
  const fetchMock = vi.fn(impl)
  vi.stubGlobal("fetch", fetchMock)
  return fetchMock
}

describe("apiRequest", () => {
  it("calls the backend API with credentials and returns the JSON body", async () => {
    const fetchMock = stubFetch(async () => jsonResponse({ tasks: [] }))

    await expect(apiRequest("/tasks", "fallback")).resolves.toEqual({ tasks: [] })

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe("http://localhost:3000/api/tasks")
    expect(init.credentials).toBe("include")
    expect(init.headers).toEqual({})
  })

  it("sends a JSON content type when there is a body", async () => {
    const fetchMock = stubFetch(async () => jsonResponse({}))

    await apiRequest("/tasks", "fallback", { method: "POST", body: "{}" })

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(init.method).toBe("POST")
    expect(init.headers).toEqual({ "Content-Type": "application/json" })
  })

  it("throws the API's error message on a failed response", async () => {
    stubFetch(async () => jsonResponse({ message: "Task limit reached." }, 403))

    await expect(apiRequest("/tasks", "fallback")).rejects.toThrow(new Error("Task limit reached."))
  })

  it("uses the fallback when the error body has no message", async () => {
    stubFetch(async () => new Response("<html>Bad gateway</html>", { status: 502 }))

    await expect(apiRequest("/tasks", "fallback")).rejects.toThrow(new Error("fallback"))
  })

  it("uses the fallback when the network request fails", async () => {
    stubFetch(async () => {
      throw new TypeError("Failed to fetch")
    })

    await expect(apiRequest("/tasks", "fallback")).rejects.toThrow(new Error("fallback"))
  })

  it("rethrows aborts so TanStack Query can cancel quietly", async () => {
    const abort = new DOMException("The operation was aborted.", "AbortError")
    stubFetch(async () => {
      throw abort
    })

    await expect(apiRequest("/tasks", "fallback")).rejects.toBe(abort)
  })
})

describe("unwrapAuth", () => {
  it("returns the data of a successful result", () => {
    expect(unwrapAuth({ data: [1, 2], error: null }, "fallback")).toEqual([1, 2])
  })

  it("throws the Better Auth error message", () => {
    expect(() => unwrapAuth({ data: null, error: { message: "Unauthorized" } }, "fallback")).toThrow("Unauthorized")
  })

  it("throws the fallback when the error has no message", () => {
    expect(() => unwrapAuth({ data: null, error: {} }, "fallback")).toThrow("fallback")
  })
})
