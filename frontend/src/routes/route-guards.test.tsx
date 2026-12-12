import { render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { describe, expect, it, vi } from "vitest"
import AuthRoute from "@/routes/auth-route"
import ProtectedRoute from "@/routes/protected-route"
import ProfileSetupRoute from "@/routes/profile-setup-route"
import { AUTH_ROUTES, PROTECTED_ROUTES, SETUP_ROUTES } from "@/routes/common/route-paths"
import { buildSession } from "@/test/fixtures"
import { mockSession } from "@/test/utils"

vi.mock("@/lib/auth/auth-client", () => ({ authClient: { useSession: vi.fn() } }))

/** The same guard layout as app-routes.tsx, with placeholder pages. */
const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AuthRoute />}>
          <Route path={AUTH_ROUTES.LOGIN} element={<p>Login page</p>} />
          <Route path={AUTH_ROUTES.REQUEST_EMAIL} element={<p>Verify email page</p>} />
          <Route path={AUTH_ROUTES.SET_PASSWORD} element={<p>Set password page</p>} />
        </Route>
        <Route element={<ProfileSetupRoute />}>
          <Route path={SETUP_ROUTES.PROFILE} element={<p>Profile setup page</p>} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path={PROTECTED_ROUTES.DASHBOARD} element={<p>Dashboard page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )

const signedIn = { data: buildSession() }
const unverified = { data: buildSession({ emailVerified: false }) }
const signedOut = { data: null }
const noProfile = { data: buildSession({ username: null }) }

describe("ProtectedRoute", () => {
  it("renders the page for a verified user", () => {
    mockSession(signedIn)
    renderAt(PROTECTED_ROUTES.DASHBOARD)
    expect(screen.getByText("Dashboard page")).toBeInTheDocument()
  })

  it("redirects signed-out users to login", () => {
    mockSession(signedOut)
    renderAt(PROTECTED_ROUTES.DASHBOARD)
    expect(screen.getByText("Login page")).toBeInTheDocument()
    expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument()
  })

  it("redirects unverified users to email verification", () => {
    mockSession(unverified)
    renderAt(PROTECTED_ROUTES.DASHBOARD)
    expect(screen.getByText("Verify email page")).toBeInTheDocument()
  })

  it("sends users without a username to profile setup", () => {
    mockSession(noProfile)
    renderAt(PROTECTED_ROUTES.DASHBOARD)
    expect(screen.getByText("Profile setup page")).toBeInTheDocument()
  })

  it("lets admins impersonating a user without a username through", () => {
    const session = buildSession({ username: null })
    mockSession({ data: { ...session, session: { ...session.session, impersonatedBy: "admin-1" } } })
    renderAt(PROTECTED_ROUTES.DASHBOARD)
    expect(screen.getByText("Dashboard page")).toBeInTheDocument()
  })

  it("shows a spinner while the session loads", () => {
    mockSession({ data: null, isPending: true })
    renderAt(PROTECTED_ROUTES.DASHBOARD)
    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(screen.queryByText("Login page")).not.toBeInTheDocument()
  })
})

describe("AuthRoute", () => {
  it("renders auth pages for signed-out users", () => {
    mockSession(signedOut)
    renderAt(AUTH_ROUTES.LOGIN)
    expect(screen.getByText("Login page")).toBeInTheDocument()
  })

  it("sends verified users to the dashboard", () => {
    mockSession(signedIn)
    renderAt(AUTH_ROUTES.LOGIN)
    expect(screen.getByText("Dashboard page")).toBeInTheDocument()
  })

  it("sends unverified users to email verification", () => {
    mockSession(unverified)
    renderAt(AUTH_ROUTES.LOGIN)
    expect(screen.getByText("Verify email page")).toBeInTheDocument()
  })

  it("lets signed-in users reach the set-password page", () => {
    mockSession(signedIn)
    renderAt(AUTH_ROUTES.SET_PASSWORD)
    expect(screen.getByText("Set password page")).toBeInTheDocument()
  })
})

describe("ProfileSetupRoute", () => {
  it("renders profile setup for verified users without a username", () => {
    mockSession(noProfile)
    renderAt(SETUP_ROUTES.PROFILE)
    expect(screen.getByText("Profile setup page")).toBeInTheDocument()
  })

  it("sends users who already have a username to the dashboard", () => {
    mockSession(signedIn)
    renderAt(SETUP_ROUTES.PROFILE)
    expect(screen.getByText("Dashboard page")).toBeInTheDocument()
  })

  it("sends unverified users to email verification", () => {
    mockSession({ data: buildSession({ emailVerified: false, username: null }) })
    renderAt(SETUP_ROUTES.PROFILE)
    expect(screen.getByText("Verify email page")).toBeInTheDocument()
  })

  it("redirects signed-out users to login", () => {
    mockSession(signedOut)
    renderAt(SETUP_ROUTES.PROFILE)
    expect(screen.getByText("Login page")).toBeInTheDocument()
  })
})
