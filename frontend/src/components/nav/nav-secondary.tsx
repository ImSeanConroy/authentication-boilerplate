import { Link, useLocation } from "react-router-dom"
import { type LucideIcon } from "lucide-react"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

type NavItem = {
  title: string
  url: string
  icon: LucideIcon
}

interface NavSecondaryProps {
  items: NavItem[]
  groupLabel?: string
}

const NavSecondary = ({ items, groupLabel }: NavSecondaryProps) => {
  const { pathname } = useLocation()

  return (
    <SidebarGroup>
      {groupLabel && (
        <SidebarGroupLabel className="px-2 text-[11px] font-medium uppercase tracking-wide text-sidebar-foreground/60">
          {groupLabel}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                size="sm"
                isActive={pathname === item.url}
              >
                <Link to={item.url}>
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export default NavSecondary
