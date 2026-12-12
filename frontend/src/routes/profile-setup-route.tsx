import { authClient } from "@/lib/auth/auth-client"
import { Navigate, Outlet } from "react-router-dom"
import { AUTH_ROUTES, PROTECTED_ROUTES } from "./common/route-paths"
import { Spinner } from "@/components/ui/spinner"
import { needsProfileSetup } from "@/lib/auth/profile"

const ProfileSetupRoute = () => {
  const { data: session, isPending: isLoading } = authClient.useSession()

  if (isLoading) {
    return <Spinner />
  }

  if (session == null) {
    return <Navigate to={AUTH_ROUTES.LOGIN} replace />
  }

  if (!session.user.emailVerified) {
    return <Navigate to={AUTH_ROUTES.REQUEST_EMAIL} replace />
  }

  if (!needsProfileSetup(session)) {
    return <Navigate to={PROTECTED_ROUTES.DASHBOARD} replace />
  }

  return <Outlet />
}

export default ProfileSetupRoute
