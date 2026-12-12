import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { beforeEach, describe, expect, it, vi } from "vitest"
import ProfileSetupForm from "@/components/auth/profile-setup-form"
import { authClient } from "@/lib/auth/auth-client"

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: { updateUser: vi.fn(), isUsernameAvailable: vi.fn() },
}))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const updateUser = vi.mocked(authClient.updateUser)
const isUsernameAvailable = vi.mocked(authClient.isUsernameAvailable)

const setup = (defaultName = "") => {
  const onComplete = vi.fn()
  render(<ProfileSetupForm defaultName={defaultName} onComplete={onComplete} />)
  return { onComplete }
}

const submit = () => userEvent.click(screen.getByRole("button", { name: "Continue" }))

describe("ProfileSetupForm", () => {
  // Clicking "Continue" blurs the username field, which checks availability.
  beforeEach(() => {
    isUsernameAvailable.mockResolvedValue({ data: { available: true }, error: null } as never)
  })

  it("saves the name, username and bio, then completes", async () => {
    updateUser.mockResolvedValue({ data: { status: true }, error: null } as never)
    const { onComplete } = setup()

    await userEvent.type(screen.getByLabelText("Name"), "Jane Doe")
    await userEvent.type(screen.getByLabelText("Username"), "jane_doe")
    await userEvent.type(screen.getByLabelText(/Bio/), "Builds things")
    await submit()

    await waitFor(() => expect(onComplete).toHaveBeenCalled())
    expect(updateUser).toHaveBeenCalledWith({ name: "Jane Doe", username: "jane_doe", bio: "Builds things" })
  })

  it("prefills the name and leaves out an empty bio", async () => {
    updateUser.mockResolvedValue({ data: { status: true }, error: null } as never)
    setup("Jane From Google")

    expect(screen.getByLabelText("Name")).toHaveValue("Jane From Google")
    await userEvent.type(screen.getByLabelText("Username"), "jane")
    await submit()

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith({ name: "Jane From Google", username: "jane" })
    )
  })

  it("validates the username before calling Better Auth", async () => {
    setup("Jane")

    await userEvent.type(screen.getByLabelText("Username"), "jane doe")
    await submit()

    expect(
      await screen.findByText("Use letters, numbers, underscores or dots, starting with a letter or number")
    ).toBeInTheDocument()
    expect(updateUser).not.toHaveBeenCalled()
  })

  it("warns on blur when the username is taken", async () => {
    isUsernameAvailable.mockResolvedValue({ data: { available: false }, error: null } as never)
    setup("Jane")

    await userEvent.type(screen.getByLabelText("Username"), "taken")
    await userEvent.tab()

    expect(await screen.findByText("That username is already taken")).toBeInTheDocument()
    expect(isUsernameAvailable).toHaveBeenCalledWith({ username: "taken" })
  })

  it("shows a field error when the save reports the username is taken", async () => {
    updateUser.mockResolvedValue({
      data: null,
      error: { code: "USERNAME_IS_ALREADY_TAKEN", message: "Username is already taken" },
    } as never)
    const { onComplete } = setup("Jane")

    await userEvent.type(screen.getByLabelText("Username"), "jane")
    await submit()

    expect(await screen.findByText("That username is already taken")).toBeInTheDocument()
    expect(onComplete).not.toHaveBeenCalled()
  })

  it("toasts other errors", async () => {
    updateUser.mockResolvedValue({ data: null, error: { message: "Server error" } } as never)
    setup("Jane")

    await userEvent.type(screen.getByLabelText("Username"), "jane")
    await submit()

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Server error"))
  })
})
