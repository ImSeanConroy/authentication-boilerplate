"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useModal } from "@/context/modal-context"
import { useTasks, useUpdateTask } from "@/hooks/queries/use-task-queries"

const editTaskSchema = z.object({
  title: z
    .string()
    .min(1, { message: "A title is required" })
    .max(200, { message: "Title must be 200 characters or fewer" }),
  description: z.string().max(1000, { message: "Description must be 1000 characters or fewer" }).optional(),
  completed: z.boolean(),
})

type EditTaskFormValues = z.infer<typeof editTaskSchema>

const EditTaskModal = () => {
  const { isOpen, onClose, type, data } = useModal()
  const { data: tasks = [] } = useTasks()
  const updateTask = useUpdateTask()
  const isModalOpen = isOpen && type === "editTask"

  const form = useForm<EditTaskFormValues>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      completed: false,
    },
  })

  const { isSubmitting } = form.formState

  useEffect(() => {
    if (!isModalOpen || !data?.taskId) return

    const task = tasks.find((t) => t.id === data.taskId)
    if (task) {
      form.reset({
        title: task.title,
        description: task.description ?? "",
        completed: task.completed,
      })
    }
  }, [isModalOpen, data?.taskId])

  async function onSubmit(values: EditTaskFormValues) {
    if (!data?.taskId) return
    try {
      await updateTask.mutateAsync({
        taskId: data.taskId,
        payload: {
          title: values.title,
          description: values.description || undefined,
          completed: values.completed,
        },
      })
      form.reset()
      onClose()
    } catch {
      // Error toast is shown by the query client.
    }
  }

  function handleClose() {
    form.reset()
    onClose()
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md dark">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>Update your task details.</DialogDescription>
        </DialogHeader>
        {
          <form
            id="form-edit-task"
            className="space-y-5"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FieldGroup className="gap-5">
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor="form-edit-task-title">Title</FieldLabel>
                    <FieldContent className="gap-2">
                      <Input
                        {...field}
                        id="form-edit-task-title"
                        aria-invalid={fieldState.invalid}
                        disabled={isSubmitting}
                        placeholder="Task title"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />
              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor="form-edit-task-description">
                      Description
                    </FieldLabel>
                    <FieldContent className="gap-2">
                      <Input
                        {...field}
                        id="form-edit-task-description"
                        aria-invalid={fieldState.invalid}
                        disabled={isSubmitting}
                        placeholder="Add some details (optional)"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />
              <Controller
                name="completed"
                control={form.control}
                render={({ field }) => (
                  <Field className="gap-2">
                    <FieldContent className="gap-2">
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                          id="form-edit-task-completed"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isSubmitting}
                        />
                        Mark as completed
                      </label>
                    </FieldContent>
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        }
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="form-edit-task"
            disabled={isSubmitting}
          >
            {isSubmitting && <Spinner />} Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default EditTaskModal
