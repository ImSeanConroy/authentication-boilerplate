"use client"

import { useState } from "react"
import { toast } from "sonner"
import { updateTask, type Task } from "@/lib/task-api"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Check } from "lucide-react"

interface EditTaskDialogProps {
  task: Task
  open: boolean
  onOpenChange: (open: boolean) => void
  onTaskUpdated: () => Promise<void>
}

export default function EditTaskDialog({
  task,
  open,
  onOpenChange,
  onTaskUpdated,
}: EditTaskDialogProps) {
  const [submitting, setSubmitting] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? "")
  const [completed, setCompleted] = useState(task.completed)

  const resetForm = () => {
    setTitle(task.title)
    setDescription(task.description ?? "")
    setCompleted(task.completed)
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    try {
      await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        completed,
      })
      toast.success("Task updated")
      onOpenChange(false)
      await onTaskUpdated()
    } catch {
      toast.error("Failed to update task")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value)
        if (value) resetForm()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit task</DialogTitle>
          <DialogDescription>
            Update the details of your task.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`edit-title-${task.id}`}>Title</Label>
            <Input
              id={`edit-title-${task.id}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={submitting}
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`edit-desc-${task.id}`}>Description</Label>
            <Input
              id={`edit-desc-${task.id}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id={`edit-completed-${task.id}`}
              checked={completed}
              onCheckedChange={(checked) => setCompleted(checked === true)}
              disabled={submitting}
            />
            <Label htmlFor={`edit-completed-${task.id}`}>Completed</Label>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Spinner /> : <Check className="size-4" />}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
