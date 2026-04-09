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
import { ClipboardList, Sparkles } from "lucide-react"
import type { Task } from "@/lib/task-api"
import TaskItem from "@/components/tasks/task-item"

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
            <TaskItem key={task.id} task={task} variant="list" />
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
