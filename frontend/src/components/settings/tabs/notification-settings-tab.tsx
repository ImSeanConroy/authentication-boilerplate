"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Bell, Lock, Mail, Megaphone, ShieldAlert } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import SettingsHeader from "@/components/settings/settings-header"

interface NotificationPreferences {
  productUpdates: boolean
  securityAlerts: boolean
  accountActivity: boolean
  marketing: boolean
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  productUpdates: true,
  securityAlerts: true,
  accountActivity: true,
  marketing: false,
}

const NOTIFICATION_OPTIONS: {
  key: keyof NotificationPreferences
  label: string
  description: string
  icon: React.ElementType
  disabled?: boolean
}[] = [
  {
    key: "securityAlerts",
    label: "Security alerts",
    description: "Password changes, new sign-ins, and two-factor updates.",
    icon: ShieldAlert,
    disabled: true,
  },
  {
    key: "accountActivity",
    label: "Account activity",
    description: "Subscription changes, billing updates, and account modifications.",
    icon: Bell,
  },
  {
    key: "productUpdates",
    label: "Product updates",
    description: "New features, improvements, and release notes.",
    icon: Megaphone,
  },
  {
    key: "marketing",
    label: "Marketing emails",
    description: "Tips, promotions, and occasional newsletters.",
    icon: Mail,
  },
]

const NotificationSettingsTab = () => {
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(DEFAULT_PREFERENCES)

  const enabledCount = Object.values(preferences).filter(Boolean).length

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      console.log("Notification preferences updated", next)
      toast.success("Notification preferences updated")
      return next
    })
  }

  return (
    <>
      <SettingsHeader
        title="Email notifications"
        description="Choose which emails you'd like to receive."
      />

      <div className="flex items-center gap-2 rounded-lg border border-muted-foreground/40 p-3">
        <Mail className="size-4 text-muted-foreground" />
        <p className="text-sm">
          <span className="font-medium">{enabledCount}</span>{" "}
          <span className="text-muted-foreground">
            of {NOTIFICATION_OPTIONS.length} email types enabled
          </span>
        </p>
      </div>

      <div className="space-y-2">
        {NOTIFICATION_OPTIONS.map((option) => {
          const isEnabled = preferences[option.key]
          return (
            <div
              key={option.key}
              className={cn(
                "flex items-center justify-between gap-4 rounded-lg border border-muted-foreground/40 p-3 transition-colors",
                isEnabled && "border-primary/20 bg-primary/5"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-primary/10 text-primary p-2">
                  <option.icon className="size-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">{option.label}</Label>
                    {option.disabled && (
                      <Badge variant="outline" className="gap-1 text-[10px] px-1.5 py-0">
                        <Lock className="size-2.5" /> Required
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </div>
              <Switch
                checked={isEnabled}
                onCheckedChange={() => handleToggle(option.key)}
                disabled={option.disabled}
                aria-label={option.label}
              />
            </div>
          )
        })}
      </div>
    </>
  )
}

export default NotificationSettingsTab
