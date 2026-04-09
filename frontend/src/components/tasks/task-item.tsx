"use client"

import { type Task } from "@/lib/task-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Calendar,
  CheckCircle2,
  Circle,
  Ellipsis,
  Pencil,
  Trash2,
} from "lucide-react"
import { useModal } from "@/context/modal-context"

interface TaskItemProps {
  task: Task
  variant?: "grid" | "list"
}

const TaskItem = ({ task, variant = "grid" }: TaskItemProps) => {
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

  if (variant === "list") {
    return (
      <div className="group flex items-center justify-between gap-3 rounded-lg border bg-accent/30 px-4 py-3 shadow-xs transition-colors hover:bg-accent/40">
        <div className="flex items-center gap-3">
          {task.completed ? (
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
          ) : (
            <Circle className="size-4 shrink-0 text-muted-foreground" />
          )}
          <span className={task.completed ? "text-sm line-through text-muted-foreground" : "text-sm font-medium"}>
            {task.title}
          </span>
          {task.description && (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              — {task.description}
            </span>
          )}
        </div>
        {ActionsMenu}
      </div>
    )
  }

  return (
    <div className="group rounded-lg border bg-primary/5 p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <p className="font-medium">{task.title}</p>
            <Badge variant={task.completed ? "default" : "secondary"}>
              {task.completed ? "Done" : "Pending"}
            </Badge>
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground">{task.description}</p>
          )}
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground/60">
            <Calendar className="size-3" />
            <span>
              {new Date(task.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
        {ActionsMenu}
      </div>
    </div>
  )
}

export default TaskItem
