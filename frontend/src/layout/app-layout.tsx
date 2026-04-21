import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import NavSidebar from "@/components/nav/nav-sidebar"
import Modals from "@/components/modals/modals"

const AppLayout = () => {
  return (
    <SidebarProvider defaultOpen={true} className="p-2 sm:ps-0">
      <NavSidebar variant="inset" />
      <SidebarInset className="ms-0! rounded-xl border">
        <Outlet />
        <Modals />
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AppLayout
