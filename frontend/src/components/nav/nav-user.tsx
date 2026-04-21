"use client"

import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useEffect, useState } from "react"
import {
  ChevronsUpDown,
  CreditCard,
  Lock,
  LogOut,
  Palette,
  Sparkles,
  User,
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { authClient } from "@/lib/auth/auth-client"
import { AUTH_ROUTES } from "@/routes/common/route-paths"
import { useModal } from "@/context/modal-context"

const NavUser = () => {
  const { isMobile } = useSidebar()
  const { data: session } = authClient.useSession()
  const navigate = useNavigate()
  const { onOpen } = useModal()
  const [isProPlan, setIsProPlan] = useState(false)

  const userId = session?.user?.id

  useEffect(() => {
    if (!userId) return
    let isMounted = true
    const checkPlan = async () => {
      const result = await authClient.subscription.list({
        query: { referenceId: userId },
      })
      if (!isMounted) return
      if (!result.error) {
        const activeSub = result.data.find(
          (sub: { status: string }) =>
            sub.status === "active" || sub.status === "trialing"
        )
        setIsProPlan(activeSub?.plan === "pro")
      }
    }
    checkPlan()
    return () => {
      isMounted = false
    }
  }, [userId])

  const user = session?.user

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?"

    const handleSignOut = async () => {
    const res = await authClient.signOut()
    if (res.error) {
      toast.error(res.error.message || "Failed to sign out")
    } else {
      toast.success("Signed out successfully")
      navigate(AUTH_ROUTES.LOGIN)
    }
  }
  
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                      {initials}
                    </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user?.name}</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    {user?.email}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4 text-sidebar-foreground/70" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-lg dark"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarFallback className="bg-accent text-sidebar-accent-foreground">
                        {initials}
                      </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium text-sidebar-accent-foreground">{user?.name}</span>
                    <span className="truncate text-xs text-sidebar-foreground/70">
                      {user?.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-muted-foreground/40" />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => onOpen("settings", { settingPage: "account" })}
                  aria-label="My Profile"
                >
                  <User className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onOpen("settings", { settingPage: "security" })}
                  aria-label="Security Settings"
                >
                  <Lock className="size-4" />
                  Security
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onOpen("settings", { settingPage: "billing" })}
                  aria-label="Subscription & Billing"
                >
                  <CreditCard className="size-4" />
                  Subscription & Billing
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onOpen("settings", { settingPage: "appearance" })}
                  aria-label="Appearance Settings"
                >
                  <Palette className="size-4" />
                  Appearance
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator className="bg-muted-foreground/40" />

              {!isProPlan && (
                <>
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => onOpen("settings", { settingPage: "billing" })}
                      aria-label="Upgrade to Pro"
                    >
                      <Sparkles />
                      Upgrade to Pro
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

              <DropdownMenuSeparator className="bg-muted-foreground/40" />
                </>
              )}

              <DropdownMenuItem
                onClick={handleSignOut}
                className="text-destructive focus:text-destructive"
                aria-label="Log out"
              >
                <LogOut className="size-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    )
}

export default NavUser;
