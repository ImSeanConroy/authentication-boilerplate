import { authClient } from "@/lib/auth/auth-client"
import { Navigate, Outlet } from "react-router-dom"
import { AUTH_ROUTES, PROTECTED_ROUTES } from "./common/route-paths"
import { Spinner } from "@/components/ui/spinner"

const AuthRoute = () => {
  const { data: session, isPending: isLoading } = authClient.useSession()
  const isAuthenticated = session != null
  const user = session?.user

  if (isLoading) {
    return <Spinner />
  }

  if (isAuthenticated && user?.emailVerified) {
    return <Navigate to={PROTECTED_ROUTES.DASHBOARD} replace />
  }

  if (isAuthenticated && !user?.emailVerified) {
    return <Navigate to={AUTH_ROUTES.REQUEST_EMAIL} replace />
  }

  return <Outlet />
}

export default AuthRoute
