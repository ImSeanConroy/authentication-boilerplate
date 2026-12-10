import { useTaskUsage } from "@/hooks/queries/use-task-queries"
import { Progress } from "@/components/ui/progress"

const UsageIndicators = () => {
  const { taskCount, taskLimit, isAtLimit } = useTaskUsage()
  const taskPercentage = taskLimit === -1 ? 0 : Math.min((taskCount / taskLimit) * 100, 100)

  return (
    <>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-sidebar-foreground/70">
          <span>Tasks</span>
          <span>
            {taskCount} / {taskLimit === -1 ? "∞" : taskLimit}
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
            {taskCount} / {taskLimit === -1 ? "∞" : taskLimit}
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
