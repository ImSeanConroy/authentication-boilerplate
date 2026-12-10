import { authClient } from "@/lib/auth/auth-client"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { AUTH_ROUTES, PROTECTED_ROUTES } from "./common/route-paths"
import { Spinner } from "@/components/ui/spinner"

const AuthRoute = () => {
  const location = useLocation()
  const { data: session, isPending: isLoading } = authClient.useSession()
  const isAuthenticated = session != null
  const user = session?.user
  const isSetPasswordRoute = location.pathname === AUTH_ROUTES.SET_PASSWORD
  const isVerificationRoute = location.pathname === AUTH_ROUTES.REQUEST_EMAIL

  if (isLoading) {
    return <Spinner />
  }

  if (isAuthenticated && user?.emailVerified && !isSetPasswordRoute) {
    return <Navigate to={PROTECTED_ROUTES.DASHBOARD} replace />
  }

  if (isAuthenticated && !user?.emailVerified && !isSetPasswordRoute && !isVerificationRoute) {
    return <Navigate to={AUTH_ROUTES.REQUEST_EMAIL} replace />
  }

  return <Outlet />
}

export default AuthRoute
