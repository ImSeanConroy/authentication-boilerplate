import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { toast } from "sonner"
import { describe, expect, it, vi } from "vitest"
import LoginForm from "@/components/auth/login-form"
import { authClient } from "@/lib/auth/auth-client"

vi.mock("@/lib/auth/auth-client", () => ({ authClient: { signIn: { email: vi.fn() } } }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const signInEmail = vi.mocked(authClient.signIn.email)

type SignInOptions = { onError?: (ctx: { error: { code?: string; message?: string } }) => void }

/** Makes `authClient.signIn.email` call its onError callback with `error`. */
const failSignIn = (error: { code?: string; message?: string }) =>
  signInEmail.mockImplementation((async (_body: unknown, options?: SignInOptions) => {
    options?.onError?.({ error })
    return { data: null, error }
  }) as never)

const setup = () => {
  const onEmailNotVerified = vi.fn()
  render(
    <MemoryRouter>
      <LoginForm onEmailNotVerified={onEmailNotVerified} />
    </MemoryRouter>
  )
  return { onEmailNotVerified }
}

const fillAndSubmit = async (email: string, password: string) => {
  if (email) await userEvent.type(screen.getByLabelText("Email"), email)
  if (password) await userEvent.type(screen.getByLabelText("Password"), password)
  await userEvent.click(screen.getByRole("button", { name: "Log in" }))
}

describe("LoginForm", () => {
  it("signs in with the entered credentials and a dashboard callback", async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null } as never)
    setup()

    await fillAndSubmit("user@example.com", "hunter22")

    await waitFor(() => expect(signInEmail).toHaveBeenCalled())
    expect(signInEmail.mock.calls[0][0]).toEqual({
      email: "user@example.com",
      password: "hunter22",
      callbackURL: "http://localhost:5173/",
    })
  })

  it("validates before calling Better Auth", async () => {
    setup()

    await fillAndSubmit("", "")

    expect(await screen.findByText("An email address is required")).toBeInTheDocument()
    expect(screen.getByText("A password is required")).toBeInTheDocument()
    expect(signInEmail).not.toHaveBeenCalled()
  })

  it("shows Better Auth's error message", async () => {
    failSignIn({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" })
    const { onEmailNotVerified } = setup()

    await fillAndSubmit("user@example.com", "wrong-password")

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Invalid email or password"))
    expect(onEmailNotVerified).not.toHaveBeenCalled()
  })

  it("hands unverified emails to the page", async () => {
    failSignIn({ code: "EMAIL_NOT_VERIFIED", message: "Email not verified" })
    const { onEmailNotVerified } = setup()

    await fillAndSubmit("user@example.com", "hunter22")

    await waitFor(() => expect(onEmailNotVerified).toHaveBeenCalledWith("user@example.com"))
  })

  it("links to forgot password", () => {
    setup()
    expect(screen.getByRole("link", { name: "Forgot your password?" })).toHaveAttribute("href", "/forgot-password")
  })
})
