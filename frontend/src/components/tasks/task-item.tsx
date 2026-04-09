"use client"

import { useState } from "react"
import { toast } from "sonner"
import { updateTask, deleteTask, type Task } from "@/lib/task-api"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import {
  Calendar,
  CircleCheck,
  CircleDashed,
  Ellipsis,
  Pencil,
  Trash2,
} from "lucide-react"
import EditTaskDialog from "./edit-task-dialog"

interface TaskItemProps {
  task: Task
  onTaskUpdated: () => Promise<void>
}

export default function TaskItem({ task, onTaskUpdated }: TaskItemProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleToggleComplete = async () => {
    try {
      await updateTask(task.id, { completed: !task.completed })
      await onTaskUpdated()
    } catch {
      toast.error("Failed to update task")
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteTask(task.id)
      toast.success("Task deleted")
      setDeleteOpen(false)
      await onTaskUpdated()
    } catch {
      toast.error("Failed to delete task")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div
        className={`flex items-center justify-between gap-3 rounded-md border p-3${
          task.completed ? " opacity-60" : ""
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-sm font-medium ${
                task.completed
                  ? "line-through text-muted-foreground"
                  : ""
              }`}
            >
              {task.title}
            </span>
            <Badge
              variant={task.completed ? "secondary" : "outline"}
              className="gap-1"
            >
              {task.completed ? (
                <CircleCheck className="size-3" />
              ) : (
                <CircleDashed className="size-3" />
              )}
              {task.completed ? "Done" : "Pending"}
            </Badge>
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground/60">
            <Calendar className="size-3" />
            {new Date(task.createdAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 shrink-0">
              <Ellipsis className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleToggleComplete}>
              {task.completed ? (
                <CircleDashed className="size-4" />
              ) : (
                <CircleCheck className="size-4" />
              )}
              {task.completed ? "Mark pending" : "Mark done"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <EditTaskDialog
        task={task}
        open={editOpen}
        onOpenChange={setEditOpen}
        onTaskUpdated={onTaskUpdated}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete task</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{task.title}"? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting && <Spinner />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
