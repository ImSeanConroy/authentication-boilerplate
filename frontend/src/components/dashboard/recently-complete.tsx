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
import { CalendarClock, CheckCircle2, PartyPopper } from "lucide-react"
import type { Task } from "@/lib/task-api"

const formatRelativeDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
};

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
            <div
              key={task.id}
              className="block rounded-lg border bg-accent/30 px-4 py-3 shadow-xs transition-colors hover:bg-accent/40"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                <p className="font-medium text-muted-foreground line-through">
                  {task.title}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Completed {formatRelativeDate(task.updatedAt)}
              </p>
            </div>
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
