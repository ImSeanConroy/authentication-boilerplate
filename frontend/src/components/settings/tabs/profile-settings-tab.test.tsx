import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { describe, expect, it, vi } from "vitest"
import ProfileSettingsTab from "@/components/settings/tabs/profile-settings-tab"
import { authClient } from "@/lib/auth/auth-client"

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: { updateUser: vi.fn(), changeEmail: vi.fn() },
}))
vi.mock("@/components/settings/account-deletion", () => ({ default: () => null }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const updateUser = vi.mocked(authClient.updateUser)

const user = { name: "Jane Doe", email: "jane@example.com", username: "jane", bio: "" }

const setup = () => {
  const onSaved = vi.fn()
  render(<ProfileSettingsTab user={user} onSaved={onSaved} />)
  return { onSaved }
}

const openAndEdit = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Edit Details" }))
}

const save = () => userEvent.click(screen.getByRole("button", { name: "Save profile" }))

describe("ProfileSettingsTab", () => {
  it("shows the username", () => {
    setup()
    expect(screen.getByText("jane")).toBeInTheDocument()
  })

  it("saves a new username and bio", async () => {
    updateUser.mockResolvedValue({ data: { status: true }, error: null } as never)
    const { onSaved } = setup()
    await openAndEdit()

    await userEvent.clear(screen.getByLabelText("Username"))
    await userEvent.type(screen.getByLabelText("Username"), "jane_doe")
    await userEvent.type(screen.getByLabelText("Bio"), "Builds things")
    await save()

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(updateUser).toHaveBeenCalledWith({ name: "Jane Doe", bio: "Builds things", username: "jane_doe" })
    expect(toast.success).toHaveBeenCalledWith("Profile updated successfully")
  })

  it("doesn't resend an unchanged username", async () => {
    updateUser.mockResolvedValue({ data: { status: true }, error: null } as never)
    setup()
    await openAndEdit()

    await userEvent.clear(screen.getByLabelText("Username"))
    await userEvent.type(screen.getByLabelText("Username"), "JANE")
    await save()

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ name: "Jane Doe", bio: "" }))
  })

  it("shows a field error when the username is taken", async () => {
    updateUser.mockResolvedValue({
      data: null,
      error: { code: "USERNAME_IS_ALREADY_TAKEN", message: "Username is already taken" },
    } as never)
    const { onSaved } = setup()
    await openAndEdit()

    await userEvent.clear(screen.getByLabelText("Username"))
    await userEvent.type(screen.getByLabelText("Username"), "taken")
    await save()

    expect(await screen.findByText("That username is already taken")).toBeInTheDocument()
    expect(onSaved).not.toHaveBeenCalled()
  })
})
