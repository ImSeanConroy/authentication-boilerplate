import { useTasks } from "@/lib/use-tasks"
import { Progress } from "@/components/ui/progress"

const UsageIndicators = () => {
  const { tasks, taskLimit, isAtLimit } = useTasks()
  const taskPercentage = taskLimit === -1 ? 0 : Math.min((tasks.length / taskLimit) * 100, 100)

  return (
    <>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-sidebar-foreground/70">
          <span>Tasks</span>
          <span>
            {tasks.length} / {taskLimit === -1 ? "∞" : taskLimit}
          </span>
        </div>
        <Progress
          value={taskPercentage}
          className={`bg-sidebar-foreground/20 ${isAtLimit ? "*:bg-destructive" : "*:bg-sidebar-primary"}`}
        />
      </div>
      <div className="space-y-1.5 mt-2.5">
        <div className="flex items-center justify-between text-xs text-sidebar-foreground/70">
          <span>Emails</span>
          <span>
            {tasks.length} / {taskLimit === -1 ? "∞" : taskLimit}
          </span>
        </div>
        <Progress
          value={taskPercentage}
          className={`bg-sidebar-foreground/20 ${isAtLimit ? "*:bg-destructive" : "*:bg-sidebar-primary"}`}
        />
      </div>
    </>
  )
}

export default UsageIndicators
