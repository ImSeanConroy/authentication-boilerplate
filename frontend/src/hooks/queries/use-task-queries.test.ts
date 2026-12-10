import { act, renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import {
  useCreateTask,
  useDeleteTask,
  useTasks,
  useTaskUsage,
  useUpdateTask,
} from "@/hooks/queries/use-task-queries"
import { useTaskLimit } from "@/hooks/queries/use-subscription-queries"
import * as TaskApi from "@/lib/api/tasks"
import type { Task } from "@/lib/api/tasks"
import { taskKeys } from "@/lib/query-client"
import { buildSession, buildTask, USER_ID } from "@/test/fixtures"
import { createQueryWrapper, createTestQueryClient, mockSession } from "@/test/utils"

vi.mock("@/lib/auth/auth-client", () => ({ authClient: { useSession: vi.fn() } }))
vi.mock("@/hooks/queries/use-subscription-queries", () => ({ useTaskLimit: vi.fn() }))
vi.mock("@/lib/api/tasks", () => ({
  fetchTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}))

const api = vi.mocked(TaskApi)

const apple = buildTask({ id: "a", title: "Apple" })
const banana = buildTask({ id: "b", title: "Banana" })
const done = buildTask({ id: "c", title: "Aardvark", completed: true })

const setup = (seed?: Task[]) => {
  mockSession({ data: buildSession() })
  const queryClient = createTestQueryClient()
  if (seed) queryClient.setQueryData(taskKeys.list(USER_ID), seed)
  const wrapper = createQueryWrapper(queryClient)
  const cached = () => queryClient.getQueryData<Task[]>(taskKeys.list(USER_ID))
  return { wrapper, cached }
}

describe("useTasks", () => {
  it("fetches the signed-in user's tasks", async () => {
    api.fetchTasks.mockResolvedValue([apple])
    const { wrapper } = setup()

    const { result } = renderHook(() => useTasks(), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual([apple])
    expect(api.fetchTasks).toHaveBeenCalledWith(expect.any(AbortSignal))
  })

  it("does not fetch while signed out", () => {
    mockSession({ data: null })

    const { result } = renderHook(() => useTasks(), { wrapper: createQueryWrapper() })

    expect(result.current.fetchStatus).toBe("idle")
    expect(api.fetchTasks).not.toHaveBeenCalled()
  })
})

describe("useTaskUsage", () => {
  it.each([
    [5, [apple, banana], false],
    [2, [apple, banana], true],
    [-1, Array.from({ length: 50 }, (_, i) => buildTask({ id: String(i) })), false],
  ])("limit %i with %#: isAtLimit is %s", (limit, tasks, atLimit) => {
    vi.mocked(useTaskLimit).mockReturnValue(limit as ReturnType<typeof useTaskLimit>)
    const { wrapper } = setup(tasks)

    const { result } = renderHook(() => useTaskUsage(), { wrapper })

    expect(result.current).toEqual({ taskCount: tasks.length, taskLimit: limit, isAtLimit: atLimit })
  })
})

describe("useCreateTask", () => {
  it("adds the task to the cache, incomplete first then by title", async () => {
    const created = buildTask({ id: "new", title: "Avocado" })
    api.createTask.mockResolvedValue(created)
    const { wrapper, cached } = setup([apple, banana, done])

    const { result } = renderHook(() => useCreateTask(), { wrapper })
    await act(() => result.current.mutateAsync({ title: "Avocado" }))

    expect(api.createTask).toHaveBeenCalledWith({ title: "Avocado" })
    expect(cached()?.map((t) => t.id)).toEqual(["a", "new", "b", "c"])
  })

  it("leaves the cache untouched on failure", async () => {
    api.createTask.mockRejectedValue(new Error("Task limit reached."))
    const { wrapper, cached } = setup([apple])

    const { result } = renderHook(() => useCreateTask(), { wrapper })
    await act(() => result.current.mutateAsync({ title: "x" }).catch(() => {}))

    expect(cached()).toEqual([apple])
  })
})

describe("useUpdateTask", () => {
  it("replaces the task and re-sorts completed tasks to the end", async () => {
    const completed = { ...apple, completed: true }
    api.updateTask.mockResolvedValue(completed)
    const { wrapper, cached } = setup([apple, banana])

    const { result } = renderHook(() => useUpdateTask(), { wrapper })
    await act(() => result.current.mutateAsync({ taskId: "a", payload: { completed: true } }))

    expect(api.updateTask).toHaveBeenCalledWith("a", { completed: true })
    expect(cached()).toEqual([banana, completed])
  })
})

describe("useDeleteTask", () => {
  it("removes the task from the cache", async () => {
    api.deleteTask.mockResolvedValue(undefined)
    const { wrapper, cached } = setup([apple, banana])

    const { result } = renderHook(() => useDeleteTask(), { wrapper })
    await act(() => result.current.mutateAsync("a"))

    expect(api.deleteTask).toHaveBeenCalledWith("a")
    expect(cached()).toEqual([banana])
  })
})
