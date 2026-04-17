"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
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
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useModal } from "@/context/modal-context"
import { createTask } from "@/lib/task-api"
import { useTasks } from "@/lib/use-tasks"
import { toast } from "sonner"

const createTaskSchema = z.object({
  title: z
    .string()
    .min(1, { message: "A title is required" })
    .max(200, { message: "Title must be 200 characters or fewer" }),
  description: z.string().max(1000, { message: "Description must be 1000 characters or fewer" }).optional(),
})

type CreateTaskFormValues = z.infer<typeof createTaskSchema>

const CreateTaskModal = () => {
  const { isOpen, onClose, type, onOpen } = useModal()
  const { fetchTasks, taskLimit, isAtLimit } = useTasks()
  const isModalOpen = isOpen && type === "createTask"

  const form = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  })

  const { isSubmitting } = form.formState
  async function onSubmit(data: CreateTaskFormValues) {
    try {
      await createTask({
        title: data.title,
        description: data.description || undefined,
      })
      toast.success("Task created")
      form.reset()
      onClose()
      await fetchTasks()
    } catch {
      toast.error("Failed to create task")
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
          <DialogTitle>Create Task</DialogTitle>
          <DialogDescription>Add a new task to your list.</DialogDescription>
        </DialogHeader>
        {isAtLimit ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm">
            <p className="font-medium text-destructive">You have reached your Task limit</p>
            <p className="mt-1 text-muted-foreground">
              You've hit the {taskLimit}-task limit on your current plan. Upgrade to keep creating without interruptions.
            </p>
            <Button
              variant="default"
              size="sm"
              className="mt-3"
              onClick={() => {
                handleClose()
                onOpen("settings", { settingPage: "billing" })
              }}
            >
              View Plans
            </Button>
          </div>
        ) : (
        <form
          id="form-create-task"
          className="space-y-5"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup className="gap-5">
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor="form-create-task-title">Title</FieldLabel>
                  <FieldContent className="gap-2">
                    <Input
                      {...field}
                      id="form-create-task-title"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                      placeholder="What needs to be done?"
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
                  <FieldLabel htmlFor="form-create-task-description">
                    Description
                  </FieldLabel>
                  <FieldContent className="gap-2">
                    <Input
                      {...field}
                      id="form-create-task-description"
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
          </FieldGroup>
        </form>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          {!isAtLimit && (
            <Button type="submit" form="form-create-task" disabled={isSubmitting}>
              {isSubmitting && <Spinner />} Create Task
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CreateTaskModal