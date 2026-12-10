import { useEffect } from "react"
import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import NavSidebar from "@/components/nav/nav-sidebar"
import Modals from "@/components/modals/modals"
import ImpersonationBanner from "@/components/admin/impersonation-banner"
import { authClient } from "@/lib/auth/auth-client"
import { useModal } from "@/context/modal-context"

const AppLayout = () => {
  const { data: session } = authClient.useSession()
  const { onOpen } = useModal()

  useEffect(() => {
    const user = session?.user as ({ onboarded?: boolean } & NonNullable<typeof session>["user"]) | undefined
    if (session && user?.onboarded === false) {
      onOpen("onboarding")
    }
  }, [session, onOpen])

  return (
    <SidebarProvider defaultOpen={true} className="p-2 sm:ps-0">
      <NavSidebar variant="inset" />
      <SidebarInset className="ms-0! rounded-xl border">
        <ImpersonationBanner />
        <Outlet />
        <Modals />
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AppLayout
