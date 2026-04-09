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
import { CalendarClock, PartyPopper } from "lucide-react"
import type { Task } from "@/lib/task-api"
import TaskItem from "@/components/tasks/task-item"

const RecentlyCompleted = ({ tasks }: { tasks: Task[] }) => {
  return (
    <Card className="gap-4">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <CalendarClock className="size-4" />
          </span>
          <CardTitle>Recently Completed</CardTitle>
        </div>
        <CardDescription>Nice work!</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskItem key={task.id} task={task} variant="list" />
          ))
        ) : (
          <div className="rounded-lg border">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PartyPopper />
                </EmptyMedia>
                <EmptyTitle>Nothing yet</EmptyTitle>
                <EmptyDescription>
                  Completed tasks will appear here.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default RecentlyCompleted
