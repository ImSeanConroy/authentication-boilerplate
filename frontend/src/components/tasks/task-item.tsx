"use client"

import { type Task } from "@/lib/api/tasks"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Calendar, Clock, Ellipsis, Pencil, Trash2 } from "lucide-react"
import { useModal } from "@/context/modal-context"
import { cn } from "@/lib/utils"

interface TaskItemProps {
  task: Task
}

const formatRelativeDate = (value: string) => {
  const now = Date.now()
  const date = new Date(value).getTime()
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60_000)

  if (diffMin < 1) return "Just now"
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

const TaskItem = ({ task }: TaskItemProps) => {
  const { onOpen } = useModal()

  const ActionsMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
        >
          <Ellipsis className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => onOpen("editTask", { taskId: task.id })}
        >
          <Pencil className="size-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => onOpen("deleteTask", { taskId: task.id })}
        >
          <Trash2 className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div
      className={cn(
        "group flex items-center justify-between gap-3 rounded-lg border px-4 py-3 shadow-xs transition-colors hover:bg-accent/40",
        task.completed ? "bg-muted/30" : "bg-accent/30"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <p
              className={cn(
                "truncate font-medium",
                task.completed && "text-muted-foreground line-through"
              )}
            >
              {task.title}
            </p>
            {/* <Badge
               variant={task.completed ? "secondary" : "outline"}
               className={cn(
                 "shrink-0 px-1.5 py-0 text-[10px]",
                 task.completed && "text-green-600"
               )}
             >
               {task.completed ? "Done" : "Pending"}
             </Badge> */}
          </div>

          <div className="flex flex-row items-center gap-4">
            {task.description && (
              <p className="text-xs text-muted-foreground/60">
                {task.description}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="flex h-full flex-col items-end justify-between">
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground/60">
          <span className="flex items-center gap-1">
            <Calendar className="size-3" />
            {new Date(task.createdAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
          {task.updatedAt !== task.createdAt && (
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {formatRelativeDate(task.updatedAt)}
            </span>
          )}
        </div>
        {ActionsMenu}
      </div>
    </div>
  )
}

export default TaskItem
