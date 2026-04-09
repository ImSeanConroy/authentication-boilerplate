"use client"

import { useNavigate } from "react-router-dom"
import { useTasks } from "@/lib/use-tasks"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"
import { ClipboardList } from "lucide-react"
import CreateTaskDialog from "@/components/tasks/create-task-dialog"
import TaskItem from "@/components/tasks/task-item"

const TasksPage = () => {
  const navigate = useNavigate()
  const { tasks, loading, fetchTasks, completedCount } = useTasks()

  if (loading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
        <Card className="w-full max-w-2xl">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Loading your tasks...
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full items-start justify-center bg-accent p-3 sm:p-4 md:p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1 pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-xl">Tasks</CardTitle>
            <div className="flex items-center gap-2">
              <CreateTaskDialog onTaskCreated={fetchTasks} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate(PROTECTED_ROUTES.DASHBOARD)}
              >
                Back
              </Button>
            </div>
          </div>
          <CardDescription>
            {tasks.length === 0
              ? "Create, manage, and track your tasks."
              : `${completedCount} of ${tasks.length} completed`}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-8 text-muted-foreground">
              <ClipboardList className="size-8" />
              <p className="text-sm">No tasks yet. Create one above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onTaskUpdated={fetchTasks}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default TasksPage
