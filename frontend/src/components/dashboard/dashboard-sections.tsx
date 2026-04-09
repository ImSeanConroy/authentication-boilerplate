import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Circle, ClipboardList, Sparkles } from "lucide-react"
import type { Task } from "@/lib/task-api"

const formatRelativeDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Yesterday"
  return `${diffDays} days ago`
}

const PendingTasks = ({ tasks }: { tasks: Task[] }) => {
  return (
    <Card className="col-span-2 gap-4">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <ClipboardList className="size-4" />
          </span>
          <CardTitle>Pending Tasks</CardTitle>
        </div>
        <CardDescription>What needs your attention right now?</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {tasks.length ? (
          tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-lg border bg-primary/5 p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Circle className="size-3.5 text-muted-foreground" />
                    <p className="font-medium">{task.title}</p>
                    <Badge variant="secondary">Pending</Badge>
                  </div>
                  {task.description && (
                    <p className="text-sm text-muted-foreground">
                      {task.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground/60">
                    Created {formatRelativeDate(task.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-lg border">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Sparkles />
                </EmptyMedia>
                <EmptyTitle>All caught up!</EmptyTitle>
                <EmptyDescription>
                  You have no pending tasks right now.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default PendingTasks
