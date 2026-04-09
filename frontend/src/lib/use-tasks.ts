import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { toast } from "sonner"
import { getTasks, type Task } from "@/lib/task-api"

interface TasksContextType {
  tasks: Task[]
  loading: boolean
  fetchTasks: () => Promise<void>
  completedCount: number
}

export const TasksContext = createContext<TasksContextType | undefined>(undefined)

export function useTasksProvider() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTasks = useCallback(async () => {
    try {
      const data = await getTasks()
      setTasks(data.tasks ?? [])
    } catch {
      toast.error("Failed to load tasks")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchTasks()
  }, [fetchTasks])

  const completedCount = tasks.filter((t) => t.completed).length

  return { tasks, loading, fetchTasks, completedCount }
}

export function useTasks() {
  const context = useContext(TasksContext)
  if (!context) {
    throw new Error("useTasks must be used within a TasksProvider")
  }
  return context
}
