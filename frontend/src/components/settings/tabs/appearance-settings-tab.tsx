"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import SettingsHeader from "@/components/settings/settings-header"
import { cn } from "@/lib/utils"

const ThemePreview = ({ mode }: { mode: "light" | "dark" | "split" }) => {
  const light = {
    bg: "bg-white",
    sidebar: "bg-gray-100",
    text: "bg-gray-300",
    accent: "bg-gray-200",
    bar: "bg-gray-400",
  }
  const dark = {
    bg: "bg-zinc-900",
    sidebar: "bg-zinc-800",
    text: "bg-zinc-600",
    accent: "bg-zinc-700",
    bar: "bg-zinc-500",
  }

  const renderHalf = (s: typeof light, style?: React.CSSProperties) => (
    <div className="absolute inset-0 flex" style={style}>
      <div className={cn("w-1/3 space-y-1.5 p-1.5", s.sidebar)}>
        <div className={cn("h-1 w-3/4 rounded-full", s.bar)} />
        <div className={cn("h-1 w-full rounded-full", s.text)} />
        <div className={cn("h-1 w-full rounded-full", s.text)} />
        <div className={cn("h-1 w-2/3 rounded-full", s.text)} />
      </div>
      <div className={cn("flex-1 space-y-1.5 p-2", s.bg)}>
        <div className={cn("h-1.5 w-1/2 rounded-full", s.bar)} />
        <div className={cn("h-1 w-full rounded-full", s.text)} />
        <div className={cn("h-1 w-5/6 rounded-full", s.text)} />
        <div className={cn("h-6 rounded", s.accent)} />
      </div>
    </div>
  )

  return (
    <div className="relative mx-auto aspect-[16/10] w-full overflow-hidden rounded-md border">
      {mode === "light" && renderHalf(light)}
      {mode === "dark" && renderHalf(dark)}
      {mode === "split" && (
        <>
          {renderHalf(light, { clipPath: "inset(0 50% 0 0)" })}
          {renderHalf(dark, { clipPath: "inset(0 0 0 50%)" })}
          <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
        </>
      )}
    </div>
  )
}

const THEME_OPTIONS = [
  {
    value: "light" as const,
    label: "Light",
    description: "A clean, bright interface.",
    icon: Sun,
    preview: "light" as const,
  },
  {
    value: "dark" as const,
    label: "Dark",
    description: "Easier on the eyes in low light.",
    icon: Moon,
    preview: "dark" as const,
  },
  {
    value: "system" as const,
    label: "System",
    description: "Matches your operating system.",
    icon: Monitor,
    preview: "split" as const,
  },
]

const AppearanceSettingsTab = () => {
  const { theme, setTheme } = useTheme()

  return (
    <>
      <SettingsHeader
        title="Theme"
        description="Select a theme for the application interface."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {THEME_OPTIONS.map((option) => {
          const isActive = theme === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setTheme(option.value)}
              className={cn(
                "group relative flex flex-col gap-2.5 rounded-lg border p-2.5 text-left transition-all",
                isActive
                  ? "border-primary ring-1 ring-primary/20"
                  : "border-border hover:border-primary/40"
              )}
            >
              <ThemePreview mode={option.preview} />
              <div className="flex items-center gap-2 px-0.5">
                {/* <option.icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                /> */}
                <div className="min-w-0">
                  <span className="text-xs font-medium">{option.label}</span> -{" "}
                  <span className="text-xs text-muted-foreground">
                    {option.description}
                  </span>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <SettingsHeader
        title="Keyboard shortcut"
        description="You can quickly toggle the theme using a keyboard shortcut."
      />
      <div className="rounded-md border p-3 text-sm text-muted-foreground">
        Press{" "}
        <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
          D
        </kbd>{" "}
        to toggle between light and dark mode.
      </div>
    </>
  )
}

export default AppearanceSettingsTab
