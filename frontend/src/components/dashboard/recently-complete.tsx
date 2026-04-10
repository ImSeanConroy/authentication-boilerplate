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
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <CalendarClock className="size-6 text-primary" />
          </span>
          <div>
            <CardTitle>Recently Completed</CardTitle>
            <CardDescription>Nice work!</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskItem key={task.id} task={task} variant="list" />
          ))
        ) : (
          <div className="rounded-lg border h-100 flex items-center justify-center">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-accent">
                  <PartyPopper className="text-primary" />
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
