import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import NavSidebar from "@/components/nav/nav-sidebar"
import { ModalProvider } from "@/context/modal-context"
import Modals from "@/components/modals/modals"
import { TasksContext, useTasksProvider } from "@/lib/use-tasks"

const AppLayout = () => {
  const tasksValue = useTasksProvider()

  return (
    <TasksContext.Provider value={tasksValue}>
      <ModalProvider>
        <SidebarProvider defaultOpen={true} className="p-2 sm:ps-0">
          <NavSidebar variant="inset" />
          <SidebarInset className="border rounded-xl ms-0!">
            <Outlet />
          </SidebarInset>
        </SidebarProvider>
        <Modals />
      </ModalProvider>
    </TasksContext.Provider>
  )
}

export default AppLayout
