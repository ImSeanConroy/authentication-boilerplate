import { authClient } from "@/lib/auth/auth-client"
import { Navigate, Outlet } from "react-router-dom"
import { AUTH_ROUTES } from "./common/route-paths"
import { Spinner } from "@/components/ui/spinner"

import { TasksContext, useTasksProvider } from "@/lib/use-tasks"
import { ModalProvider } from "@/context/modal-context"

const ProtectedRoute = () => {
  const { data: session, isPending: isLoading } = authClient.useSession()
  const tasksValue = useTasksProvider()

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

  return (
    <TasksContext.Provider value={tasksValue}>
      <ModalProvider>
        <Outlet />
      </ModalProvider>
    </TasksContext.Provider>
  )
}

export default ProtectedRoute
