import { describe, expect, it, vi } from "vitest"
import { apiRequest } from "@/lib/api-client"
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/api/tasks"
import { buildTask, TASK_ID } from "@/test/fixtures"

vi.mock("@/lib/api-client", () => ({ apiRequest: vi.fn() }))

const request = vi.mocked(apiRequest)

describe("tasks API", () => {
  it("fetchTasks returns the task list and forwards the abort signal", async () => {
    const signal = new AbortController().signal
    request.mockResolvedValue({ tasks: [buildTask()] })

    await expect(fetchTasks(signal)).resolves.toEqual([buildTask()])
    expect(request).toHaveBeenCalledWith("/tasks", expect.any(String), { signal })
  })

  it("fetchTasks returns an empty list when the response has none", async () => {
    request.mockResolvedValue({})

    await expect(fetchTasks()).resolves.toEqual([])
  })

  it("createTask POSTs the payload and returns the task", async () => {
    request.mockResolvedValue({ task: buildTask() })

    await expect(createTask({ title: "Buy groceries" })).resolves.toEqual(buildTask())
    expect(request).toHaveBeenCalledWith("/tasks", expect.any(String), {
      method: "POST",
      body: JSON.stringify({ title: "Buy groceries" }),
    })
  })

  it("updateTask PUTs to the task's URL", async () => {
    request.mockResolvedValue({ task: buildTask({ completed: true }) })

    await expect(updateTask(TASK_ID, { completed: true })).resolves.toMatchObject({ completed: true })
    expect(request).toHaveBeenCalledWith(`/tasks/${TASK_ID}`, expect.any(String), {
      method: "PUT",
      body: JSON.stringify({ completed: true }),
    })
  })

  it("deleteTask sends a DELETE", async () => {
    request.mockResolvedValue({ message: "Task deleted successfully" })

    await expect(deleteTask(TASK_ID)).resolves.toBeUndefined()
    expect(request).toHaveBeenCalledWith(`/tasks/${TASK_ID}`, expect.any(String), { method: "DELETE" })
  })
})
