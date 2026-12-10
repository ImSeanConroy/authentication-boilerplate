import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import CreateTaskModal from "@/components/modals/task/create-task-modal"
import { useModal } from "@/context/modal-context"
import { useTaskLimit } from "@/hooks/queries/use-subscription-queries"
import * as TaskApi from "@/lib/api/tasks"
import { buildSession, buildTask } from "@/test/fixtures"
import { mockSession, renderWithQueryClient } from "@/test/utils"

vi.mock("@/lib/auth/auth-client", () => ({ authClient: { useSession: vi.fn() } }))
vi.mock("@/context/modal-context", () => ({ useModal: vi.fn() }))
vi.mock("@/hooks/queries/use-subscription-queries", () => ({ useTaskLimit: vi.fn() }))
vi.mock("@/lib/api/tasks", () => ({ fetchTasks: vi.fn(), createTask: vi.fn() }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const api = vi.mocked(TaskApi)
const onClose = vi.fn()
const onOpen = vi.fn()

const setup = ({ limit = 5, existing = 0 } = {}) => {
  mockSession({ data: buildSession() })
  vi.mocked(useModal).mockReturnValue({ type: "createTask", isOpen: true, data: null, onOpen, onClose })
  vi.mocked(useTaskLimit).mockReturnValue(limit as ReturnType<typeof useTaskLimit>)
  api.fetchTasks.mockResolvedValue(Array.from({ length: existing }, (_, i) => buildTask({ id: String(i) })))
  return renderWithQueryClient(<CreateTaskModal />)
}

describe("CreateTaskModal", () => {
  it("creates a task and closes", async () => {
    api.createTask.mockResolvedValue(buildTask())
    setup()

    await userEvent.type(screen.getByLabelText("Title"), "Buy groceries")
    await userEvent.type(screen.getByLabelText("Description"), "Milk")
    await userEvent.click(screen.getByRole("button", { name: "Create Task" }))

    await waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(api.createTask).toHaveBeenCalledWith({ title: "Buy groceries", description: "Milk" })
  })

  it("sends no description when it is left blank", async () => {
    api.createTask.mockResolvedValue(buildTask())
    setup()

    await userEvent.type(screen.getByLabelText("Title"), "Buy groceries")
    await userEvent.click(screen.getByRole("button", { name: "Create Task" }))

    await waitFor(() => expect(api.createTask).toHaveBeenCalledWith({ title: "Buy groceries", description: undefined }))
  })

  it("requires a title", async () => {
    setup()

    await userEvent.click(screen.getByRole("button", { name: "Create Task" }))

    expect(await screen.findByText("A title is required")).toBeInTheDocument()
    expect(api.createTask).not.toHaveBeenCalled()
  })

  it("stays open when the request fails", async () => {
    api.createTask.mockRejectedValue(new Error("Task limit reached."))
    setup()

    await userEvent.type(screen.getByLabelText("Title"), "Buy groceries")
    await userEvent.click(screen.getByRole("button", { name: "Create Task" }))

    await waitFor(() => expect(api.createTask).toHaveBeenCalled())
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByLabelText("Title")).toHaveValue("Buy groceries")
  })

  it("offers an upgrade instead of the form at the plan limit", async () => {
    setup({ limit: 2, existing: 2 })

    expect(await screen.findByText("You have reached your Task limit")).toBeInTheDocument()
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "View Plans" }))

    expect(onClose).toHaveBeenCalled()
    expect(onOpen).toHaveBeenCalledWith("settings", { settingPage: "billing" })
  })
})
