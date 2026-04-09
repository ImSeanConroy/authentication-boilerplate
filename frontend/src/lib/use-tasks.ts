import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { getTasks, type Task } from "@/lib/task-api"

export function useTasks() {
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
