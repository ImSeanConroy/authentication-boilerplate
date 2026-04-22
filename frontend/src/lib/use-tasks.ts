import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { toast } from "sonner"
import { getTasks, type Task } from "@/lib/task-api"
import { authClient } from "@/lib/auth/auth-client"
import { STRIPE_PLANS, FREE_PLAN_TASK_LIMIT } from "@/lib/auth/stripe"

interface TasksContextType {
  tasks: Task[]
  loading: boolean
  fetchTasks: () => Promise<void>
  completedCount: number
  taskLimit: number
  isAtLimit: boolean
}

export const TasksContext = createContext<TasksContextType | undefined>(undefined)

export function useTasksProvider() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [taskLimit, setTaskLimit] = useState<number>(FREE_PLAN_TASK_LIMIT)
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id

  const fetchTasks = useCallback(async () => {
    try {
      const data = await getTasks()
      setTasks(data.tasks ?? [])
    } catch (err) {
      if (err instanceof Error && err.message === "UNAUTHENTICATED") return
      toast.error("Failed to load tasks")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!userId) {
      setTasks([])
      setLoading(false)
      return
    }
    void fetchTasks()
  }, [userId, fetchTasks])

  useEffect(() => {
    if (!userId) return
    const fetchLimit = async () => {
      const result = await authClient.subscription.list({
        query: { referenceId: userId },
      })
      if (result.error || !result.data) {
        setTaskLimit(FREE_PLAN_TASK_LIMIT)
        return
      }
      const activeSub = result.data.find(
        (sub) => sub.status === "active" || sub.status === "trialing"
      )
      if (!activeSub) {
        setTaskLimit(FREE_PLAN_TASK_LIMIT)
        return
      }
      const plan = STRIPE_PLANS.find((p) => p.name === activeSub.plan)
      setTaskLimit(plan ? plan.limits.tasks : FREE_PLAN_TASK_LIMIT)
    }
    fetchLimit()
  }, [userId])

  const completedCount = tasks.filter((t) => t.completed).length
  const isAtLimit = taskLimit !== -1 && tasks.length >= taskLimit

  return { tasks, loading, fetchTasks, completedCount, taskLimit, isAtLimit }
}

export function useTasks() {
  const context = useContext(TasksContext)
  if (!context) {
    throw new Error("useTasks must be used within a TasksProvider")
  }
  return context
}
