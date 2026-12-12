import { Link, useNavigate } from "react-router-dom"
import { useEffect, useState, type CSSProperties } from "react"
import { authClient } from "@/lib/auth/auth-client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Bell,
  CreditCard,
  FileText,
  Link as LinkIcon,
  Monitor,
  Palette,
  Search,
  Send,
  Shield,
  ShieldCheck,
  User,
} from "lucide-react"
import ProfileSettingsTab from "@/components/settings/tabs/profile-settings-tab"
import SecuritySettingsTab from "@/components/settings/tabs/security-settings-tab"
import SessionManagementTab from "@/components/settings/tabs/session-management-tab"
import SubscriptionSettingsTab from "@/components/settings/tabs/subscription-settings-tab"
import SocialAuthTab from "@/components/settings/tabs/social-auth-tab"
import AppearanceSettingsTab from "@/components/settings/tabs/appearance-settings-tab"
// import NotificationSettingsTab from "@/components/settings/tabs/notification-settings-tab"
import { useModal, type SettingsTab } from "@/context/modal-context"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"
import NotificationSettingsTab from "../settings/tabs/notification-settings-tab"

const SETTINGS_TABS: {
  value: SettingsTab
  label: string
  description: string
  icon: React.ElementType
  keywords: string[]
}[] = [
  {
    value: "account",
    label: "Profile",
    description: "Manage your personal information and account details.",
    icon: User,
    keywords: ["name", "email", "avatar", "username", "account", "personal"],
  },
  {
    value: "security",
    label: "Security",
    description:
      "Update your password and configure two-factor authentication.",
    icon: Shield,
    keywords: [
      "password",
      "reset",
      "2fa",
      "two-factor",
      "authenticator",
      "otp",
      "login",
    ],
  },
  {
    value: "social",
    label: "Connected Accounts",
    description: "Connect or remove third-party login providers.",
    icon: LinkIcon,
    keywords: [
      "google",
      "github",
      "facebook",
      "twitter",
      "oauth",
      "sso",
      "social",
      "provider",
      "link",
    ],
  },
  {
    value: "sessions",
    label: "Active Sessions",
    description: "Review and manage devices with account access.",
    icon: Monitor,
    keywords: ["device", "logout", "revoke", "browser", "token", "active"],
  },
  {
    value: "billing",
    label: "Subscription & Billing",
    description: "View your plan, payment methods, and invoices.",
    icon: CreditCard,
    keywords: [
      "plan",
      "payment",
      "invoice",
      "upgrade",
      "downgrade",
      "card",
      "stripe",
      "pro",
      "trial",
    ],
  },
  {
    value: "appearance",
    label: "Appearance",
    description: "Personalize your theme and interface preferences.",
    icon: Palette,
    keywords: ["theme", "dark", "light", "color", "font", "display", "ui"],
  },
  {
    value: "notifications",
    label: "Notifications",
    description: "Control which notifications and emails you receive.",
    icon: Bell,
    keywords: ["email", "alert", "push", "digest", "unsubscribe", "remind"],
  },
]

const SECONDARY_ITEMS = [
  {
    key: "feedback",
    label: "Feedback",
    icon: Send,
    link: PROTECTED_ROUTES.NOT_IMPLEMENTED,
  },
  {
    key: "privacy",
    label: "Privacy Policy",
    icon: ShieldCheck,
    link: PROTECTED_ROUTES.NOT_IMPLEMENTED,
  },
  {
    key: "terms",
    label: "Terms of Service",
    icon: FileText,
    link: PROTECTED_ROUTES.NOT_IMPLEMENTED,
  },
]

const SettingsModal = () => {
  const { isOpen, onClose, type, data } = useModal()
  const isModalOpen = isOpen && type === "settings"

  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [activeMenu, setActiveMenu] = useState<SettingsTab | null>(null)
  const {
    data: session,
    isPending: loadingSession,
    refetch: refetchSession,
  } = authClient.useSession()

  const resolvedActiveMenu: SettingsTab =
    activeMenu ??
    (SETTINGS_TABS.some((t) => t.value === data?.settingPage)
      ? (data!.settingPage as SettingsTab)
      : "account")

  const activeItem = SETTINGS_TABS.find((t) => t.value === resolvedActiveMenu)

  const filteredTabs = SETTINGS_TABS.filter((tab) => {
    const q = search.toLowerCase()
    return (
      tab.label.toLowerCase().includes(q) ||
      tab.description.toLowerCase().includes(q) ||
      tab.keywords.some((k) => k.includes(q))
    )
  })

  useEffect(() => {
    if (isModalOpen) {
      void refetchSession()
    }
  }, [isModalOpen, refetchSession])

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setActiveMenu(null)
      onClose()
    }
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="h-[90vh] overflow-hidden p-0 md:max-w-212.5 dark">
        <SidebarProvider
          className="flex w-full"
          style={{ "--sidebar-width": "18rem" } as CSSProperties}
        >
          <Sidebar className="hidden h-full border-r bg-muted/25 md:flex">
            <SidebarContent className="flex h-full flex-col overflow-y-auto px-2 py-3">
              <SidebarGroup className="pb-3">
                <div className="px-2 pb-2">
                  <p className="text-sm font-semibold">Settings</p>
                  <p className="text-xs text-muted-foreground">
                    Manage your account and preferences
                  </p>
                </div>
                <SidebarGroupContent className="flex flex-col gap-2">
                  <div className="relative py-2">
                    <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <SidebarInput
                      placeholder="Search..."
                      className="border-none bg-sidebar-accent pl-8 text-white"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <SidebarMenu>
                    {filteredTabs.map((item) => (
                      <SidebarMenuItem key={item.value}>
                        <SidebarMenuButton
                          asChild
                          isActive={resolvedActiveMenu === item.value}
                          onClick={() => setActiveMenu(item.value)}
                        >
                          <button className="flex w-full cursor-pointer items-center gap-2 text-left">
                            <item.icon className="size-4" />
                            <span>{item.label}</span>
                          </button>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                    {filteredTabs.length === 0 && (
                      <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                        No results for &ldquo;{search}&rdquo;
                      </p>
                    )}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              <SidebarGroup className="mt-auto">
                <SidebarGroupContent>
                  <SidebarMenu>
                    {SECONDARY_ITEMS.map(({ key, label, icon: Icon, link }) => (
                      <SidebarMenuItem key={key}>
                        <SidebarMenuButton asChild size="sm" onClick={onClose}>
                          <Link
                            to={link}
                            className="flex w-full cursor-pointer items-center gap-2 text-left"
                          >
                            <Icon className="size-4" />
                            <span>{label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>

          <main className="flex flex-1 flex-col overflow-y-auto">
            <div className="space-y-5 px-6 py-6 pb-36">
              <DialogHeader>
                <DialogTitle>{activeItem?.label ?? "Settings"}</DialogTitle>
                <DialogDescription>{activeItem?.description}</DialogDescription>
              </DialogHeader>

              {loadingSession ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-64 w-full" />
                </div>
              ) : session?.user ? (
                <>
                  {resolvedActiveMenu === "account" && (
                    <ProfileSettingsTab
                      user={{
                        name: session.user.name,
                        email: session.user.email,
                        username: session.user.username ?? "",
                        bio: session.user.bio ?? "",
                      }}
                      onSaved={async () => {
                        await refetchSession()
                      }}
                    />
                  )}
                  {resolvedActiveMenu === "security" && (
                    <SecuritySettingsTab
                      email={session.user.email}
                      isTwoFactorEnabled={Boolean(
                        (session.user as { twoFactorEnabled?: boolean })
                          .twoFactorEnabled
                      )}
                      onStatusChanged={() => navigate(0)}
                    />
                  )}
                  {resolvedActiveMenu === "social" && <SocialAuthTab />}
                  {resolvedActiveMenu === "sessions" && (
                    <SessionManagementTab
                      currentSessionToken={session.session.token}
                    />
                  )}
                  {resolvedActiveMenu === "billing" && (
                    <SubscriptionSettingsTab />
                  )}
                  {resolvedActiveMenu === "appearance" && (
                    <AppearanceSettingsTab />
                  )}
                  {resolvedActiveMenu === "notifications" && (
                    <NotificationSettingsTab />
                  )}
                </>
              ) : null}
            </div>
          </main>
        </SidebarProvider>
      </DialogContent>
    </Dialog>
  )
}

export default SettingsModal
