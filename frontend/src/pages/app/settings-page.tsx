"use client"

import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { authClient } from "@/lib/auth/auth-client"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  Bell,
  CreditCard,
  Link,
  Monitor,
  Palette,
  Shield,
  User,
} from "lucide-react"
import ProfileSettingsTab from "@/components/settings/tabs/profile-settings-tab"
import SecuritySettingsTab from "@/components/settings/tabs/security-settings-tab"
import SessionManagementTab from "@/components/settings/tabs/session-management-tab"
import SubscriptionSettingsTab from "@/components/settings/tabs/subscription-settings-tab"
import SocialAuthTab from "@/components/settings/tabs/social-auth-tab"
import AppearanceSettingsTab from "@/components/settings/tabs/appearance-settings-tab"
import NotificationSettingsTab from "@/components/settings/tabs/notification-settings-tab"

type SettingsTab = "profile" | "security" | "social" | "sessions" | "billing" | "appearance" | "notifications"

const isSettingsTab = (value: string | null): value is SettingsTab =>
  value === "profile" ||
  value === "security" ||
  value === "social" ||
  value === "sessions" ||
  value === "billing" ||
  value === "appearance" ||
  value === "notifications"

const SETTINGS_TABS: {
  value: SettingsTab
  label: string
  description: string
  icon: React.ElementType
}[] = [
  {
    value: "profile",
    label: "Profile",
    description: "Update your name, email address, and account preferences.",
    icon: User,
  },
  {
    value: "security",
    label: "Security",
    description: "Manage your password and two-factor authentication.",
    icon: Shield,
  },
  {
    value: "social",
    label: "Linked Accounts",
    description: "Manage your linked social accounts for faster sign-in.",
    icon: Link,
  },
  {
    value: "sessions",
    label: "Sessions",
    description: "View and manage your active sessions across devices.",
    icon: Monitor,
  },
  {
    value: "billing",
    label: "Billing",
    description: "View your current plan and manage your subscription.",
    icon: CreditCard,
  },
  {
    value: "appearance",
    label: "Appearance",
    description: "Customize the look and feel of the application.",
    icon: Palette,
  },
  {
    value: "notifications",
    label: "Notifications",
    description: "Choose which emails and alerts you receive.",
    icon: Bell,
  },
]

const SettingsPage = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    data: session,
    isPending: loadingSession,
    refetch: refetchSession,
  } = authClient.useSession()
  const requestedTab = searchParams.get("tab")
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    isSettingsTab(requestedTab) ? requestedTab : "profile"
  )

  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab)
    const nextParams = new URLSearchParams(searchParams)
    if (tab === "profile") {
      nextParams.delete("tab")
    } else {
      nextParams.set("tab", tab)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const activeItem = SETTINGS_TABS.find((t) => t.value === activeTab)

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Settings</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar nav */}
        <aside className="hidden w-56 shrink-0 flex-col border-r bg-muted/25 md:flex">
          <div className="overflow-y-auto px-2 py-3">
            <div className="px-2 pb-3">
              <p className="text-sm font-semibold">Settings</p>
              <p className="text-xs text-muted-foreground">
                Manage your account and preferences
              </p>
            </div>
            <nav className="space-y-0.5">
              {SETTINGS_TABS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleTabChange(value)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                    activeTab === value
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="space-y-5 px-6 py-6 pb-36">
            <div>
              <h2 className="text-lg font-semibold">{activeItem?.label}</h2>
              <p className="text-sm text-muted-foreground">{activeItem?.description}</p>
            </div>

            {loadingSession ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-48 rounded-md" />
                <Skeleton className="h-64 w-full rounded-md" />
              </div>
            ) : session?.user ? (
              <>
                {activeTab === "profile" && (
                  <ProfileSettingsTab
                    user={{
                      name: session.user.name,
                      email: session.user.email,
                    }}
                    onSaved={async () => {
                      await refetchSession()
                    }}
                  />
                )}
                {activeTab === "security" && (
                  <SecuritySettingsTab
                    email={session.user.email}
                    isTwoFactorEnabled={Boolean(
                      (session.user as { twoFactorEnabled?: boolean })
                        .twoFactorEnabled
                    )}
                    onStatusChanged={() => navigate(0)}
                  />
                )}
                {activeTab === "social" && <SocialAuthTab />}
                {activeTab === "sessions" && (
                  <SessionManagementTab
                    currentSessionToken={session.session.token}
                  />
                )}
                {activeTab === "billing" && <SubscriptionSettingsTab />}
                {activeTab === "appearance" && <AppearanceSettingsTab />}
                {activeTab === "notifications" && <NotificationSettingsTab />}
              </>
            ) : null}
          </div>
        </main>
      </div>
    </>
  )
}

export default SettingsPage

