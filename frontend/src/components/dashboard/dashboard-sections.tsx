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
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
            <ClipboardList className="size-6" />
          </span>
          <div>
            <CardTitle>Pending Tasks</CardTitle>
            <CardDescription>
              What needs your attention right now?
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-3">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskItem key={task.id} task={task} variant="list" />
          ))
        ) : (
          <div className="rounded-lg border h-100 flex items-center justify-center">
            <Empty>
              <EmptyHeader>
                <EmptyMedia
                  variant="icon"
                  className="bg-accent"
                >
                  <Sparkles className="text-primary" />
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
