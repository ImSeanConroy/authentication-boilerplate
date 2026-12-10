import { Navigate, Outlet } from "react-router-dom"
import { useIsAdmin } from "@/lib/auth/use-is-admin"
import { PROTECTED_ROUTES } from "./common/route-paths"
import { Spinner } from "@/components/ui/spinner"

const AdminRoute = () => {
  const { isAdmin, isPending } = useIsAdmin()

  if (isPending) {
    return <Spinner />
  }

  if (!isAdmin) {
    return <Navigate to={PROTECTED_ROUTES.DASHBOARD} replace />
  }

  return <Outlet />
}

export default AdminRoute
