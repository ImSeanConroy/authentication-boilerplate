"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useModal } from "@/context/modal-context"
import { deleteTask } from "@/lib/task-api"
import { useTasks } from "@/lib/use-tasks"
import { toast } from "sonner"

const DeleteTaskModal = () => {
  const { isOpen, onClose, type, data } = useModal()
  const { fetchTasks } = useTasks()
  const isModalOpen = isOpen && type === "deleteTask"
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!data?.taskId) return
    setDeleting(true)
    try {
      await deleteTask(data.taskId)
      toast.success("Task deleted")
      onClose()
      await fetchTasks()
    } catch {
      toast.error("Failed to delete task")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md dark">
        <DialogHeader>
          <DialogTitle>Delete Task</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this task? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting && <Spinner />} Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteTaskModal