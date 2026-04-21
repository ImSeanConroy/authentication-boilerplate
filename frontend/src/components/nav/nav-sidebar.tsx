"use client"

import * as React from "react"
import { Link } from "react-router-dom"
import {
  CheckSquare,
  Command,
  LayoutDashboard,
  // LifeBuoy,
  // Send,
} from "lucide-react"
import NavMain from "@/components/nav/nav-main"
// import NavSecondary from "@/components/nav/nav-secondary"
import NavUsage from "@/components/nav/nav-usage"
import NavUser from "@/components/nav/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"

const navMain = [
  {
    title: "Dashboard",
    url: PROTECTED_ROUTES.DASHBOARD,
    icon: LayoutDashboard,
  },
  { title: "Tasks", url: PROTECTED_ROUTES.TASKS, icon: CheckSquare },
]

// const navSecondary = [
//   { title: "Support", url: PROTECTED_ROUTES.NOT_IMPLEMENTED, icon: LifeBuoy },
//   { title: "Feedback", url: PROTECTED_ROUTES.NOT_IMPLEMENTED, icon: Send },
// ]

const NavSidebar = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to={PROTECTED_ROUTES.DASHBOARD}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Authentication</span>
                  <span className="truncate text-xs">Proof of Concept</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="py-0">
        <NavMain items={navMain} />
        <div className="my-auto" />
        {/* <NavSecondary items={navSecondary} /> */}
        <NavUsage />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}

export default NavSidebar
