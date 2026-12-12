import { authClient } from "@/lib/auth/auth-client"
import { Navigate, Outlet } from "react-router-dom"
import { AUTH_ROUTES, SETUP_ROUTES } from "./common/route-paths"
import { needsProfileSetup } from "@/lib/auth/profile"
import { Spinner } from "@/components/ui/spinner"

import { ModalProvider } from "@/context/modal-context"

const ProtectedRoute = () => {
  const { data: session, isPending: isLoading } = authClient.useSession()

  const isAuthenticated = session != null
  const user = session?.user
  if (isLoading) {
    return <Spinner />
  }

  if (!isAuthenticated) {
    return <Navigate to={AUTH_ROUTES.LOGIN} replace />
  }

  if (!user?.emailVerified) {
    return <Navigate to={AUTH_ROUTES.REQUEST_EMAIL} replace />
  }

  if (needsProfileSetup(session)) {
    return <Navigate to={SETUP_ROUTES.PROFILE} replace />
  }

  return (
    <ModalProvider>
      <Outlet />
    </ModalProvider>
  )
}

export default ProtectedRoute
