import { useTaskUsage } from "@/hooks/queries/use-task-queries"
import { useModal } from "@/context/modal-context"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar"
import UsageIndicators from "../settings/usage-indicators"

const NavUsage = () => {
  const { taskCount, taskLimit } = useTaskUsage()
  const { state } = useSidebar()
  const { onOpen } = useModal()
  const isCollapsed = state === "collapsed"

  if (taskLimit === -1) return null

  if (isCollapsed) {
    return (
      <SidebarGroup className="px-2 py-1">
        <button
          onClick={() => onOpen("settings", { settingPage: "billing" })}
          className="flex size-8 items-center justify-center rounded-md text-[10px] font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent"
          title={`${taskCount} / ${taskLimit} tasks used`}
        >
          {taskCount}/{taskLimit}
        </button>
      </SidebarGroup>
    )
  }

  return (
    <SidebarGroup className="px-2 -mt-2">
      <div className="rounded-lg border border-sidebar-foreground/10 px-3 pt-1 pb-4">
        <SidebarGroupLabel className="mb-0.5 flex justify-between px-0 text-[11px] font-medium tracking-wide text-sidebar-foreground/60 uppercase">
          <p>Usage</p>

          {/* {isAtLimit && ( */}
            <button
              onClick={() => onOpen("settings", { settingPage: "billing" })}
              className="text-xs text-sidebar-primary hover:underline"
            >
              Upgrade plan
            </button>
          {/* )} */}
        </SidebarGroupLabel>
        <SidebarGroupContent>
          
          <UsageIndicators />

        </SidebarGroupContent>
      </div>
    </SidebarGroup>
  )
}

export default NavUsage
