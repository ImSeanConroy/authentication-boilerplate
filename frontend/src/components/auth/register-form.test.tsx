import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import RegisterForm from "@/components/auth/register-form"
import { authClient } from "@/lib/auth/auth-client"

vi.mock("@/lib/auth/auth-client", () => ({ authClient: { signUp: { email: vi.fn() } } }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const signUpEmail = vi.mocked(authClient.signUp.email)

describe("RegisterForm", () => {
  it("only asks for an email and password", () => {
    render(<RegisterForm onNeedsEmailVerification={vi.fn()} />)

    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument()
    expect(screen.getByLabelText("Email")).toBeInTheDocument()
    expect(screen.getByLabelText("Password")).toBeInTheDocument()
  })

  it("signs up with an empty name, then asks for email verification", async () => {
    signUpEmail.mockResolvedValue({
      data: { user: { emailVerified: false } },
      error: null,
    } as never)
    const onNeedsEmailVerification = vi.fn()
    render(<RegisterForm onNeedsEmailVerification={onNeedsEmailVerification} />)

    await userEvent.type(screen.getByLabelText("Email"), "new@example.com")
    await userEvent.type(screen.getByLabelText("Password"), "hunter22!")
    await userEvent.click(screen.getByRole("button", { name: "Create account" }))

    await waitFor(() => expect(onNeedsEmailVerification).toHaveBeenCalledWith("new@example.com"))
    expect(signUpEmail.mock.calls[0][0]).toEqual({
      email: "new@example.com",
      password: "hunter22!",
      name: "",
      onboarded: false,
      callbackURL: "http://localhost:5173/profile-setup",
    })
  })
})
