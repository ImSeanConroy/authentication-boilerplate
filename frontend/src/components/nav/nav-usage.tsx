import { useTasks } from "@/lib/use-tasks"
import { useModal } from "@/context/modal-context"
import { Progress } from "@/components/ui/progress"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar"

const NavUsage = () => {
  const { tasks, taskLimit, isAtLimit } = useTasks()
  const { state } = useSidebar()
  const { onOpen } = useModal()
  const isCollapsed = state === "collapsed"

  if (taskLimit === -1) return null

  const usagePercent = Math.min((tasks.length / taskLimit) * 100, 100)

  if (isCollapsed) {
    return (
      <SidebarGroup className="px-2 py-1">
        <button
          onClick={() => onOpen("settings", { settingPage: "billing" })}
          className="flex size-8 items-center justify-center rounded-md text-[10px] font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent"
          title={`${tasks.length} / ${taskLimit} tasks used`}
        >
          {tasks.length}/{taskLimit}
        </button>
      </SidebarGroup>
    )
  }

  return (
    <SidebarGroup className="px-2 -mt-2">
      <div className="rounded-lg border border-sidebar-foreground/20 px-3 pt-1 pb-4">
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
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-sidebar-foreground/70">
              <span>Tasks</span>
              <span>
                {tasks.length} / {taskLimit}
              </span>
            </div>
            <Progress
              value={usagePercent}
              className={`bg-sidebar-foreground/20 ${isAtLimit ? "*:bg-destructive" : "*:bg-sidebar-primary"}`}
            />
          </div>
          {/* <div className="space-y-1.5 pt-3">
            <div className="flex items-center justify-between text-xs text-sidebar-foreground/70">
              <span>Emails</span>
              <span>
                {tasks.length} / {taskLimit}
              </span>
            </div>
            <Progress
              value={usagePercent}
              className={`bg-sidebar-foreground/20 ${isAtLimit ? "*:bg-destructive" : "*:bg-sidebar-primary"}`}
            />
          </div> */}
        </SidebarGroupContent>
      </div>
    </SidebarGroup>
  )
}

export default NavUsage
