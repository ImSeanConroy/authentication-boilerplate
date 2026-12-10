import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  type CreateTaskInput,
  type Task,
  type UpdateTaskInput,
} from "@/lib/api/tasks"
import { authClient } from "@/lib/auth/auth-client"
import { taskKeys } from "@/lib/query-client"
import { useTaskLimit } from "@/hooks/queries/use-subscription-queries"

const byStatusThenTitle = (a: Task, b: Task) =>
  Number(a.completed) - Number(b.completed) || a.title.localeCompare(b.title)

const useTaskListKey = () => {
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id
  return { userId, queryKey: taskKeys.list(userId ?? "") }
}

export const useTasks = () => {
  const { userId, queryKey } = useTaskListKey()

  return useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchTasks(signal),
    enabled: !!userId,
    meta: { errorMessage: "Failed to load tasks" },
  })
}

export const useTaskUsage = () => {
  const { data: tasks = [] } = useTasks()
  const taskLimit = useTaskLimit()
  const isAtLimit = taskLimit !== -1 && tasks.length >= taskLimit
  return { taskCount: tasks.length, taskLimit, isAtLimit }
}

export const useCreateTask = () => {
  const queryClient = useQueryClient()
  const { queryKey } = useTaskListKey()

  return useMutation({
    mutationFn: (payload: CreateTaskInput) => createTask(payload),
    meta: { successMessage: "Task created" },
    onSuccess: (created) => {
      queryClient.setQueryData<Task[]>(queryKey, (prev = []) =>
        [...prev, created].sort(byStatusThenTitle)
      )
    },
  })
}

export const useUpdateTask = () => {
  const queryClient = useQueryClient()
  const { queryKey } = useTaskListKey()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: UpdateTaskInput }) =>
      updateTask(taskId, payload),
    meta: { successMessage: "Task updated" },
    onSuccess: (updated) => {
      queryClient.setQueryData<Task[]>(queryKey, (prev) =>
        prev
          ?.map((task) => (task.id === updated.id ? updated : task))
          .sort(byStatusThenTitle)
      )
    },
  })
}

export const useDeleteTask = () => {
  const queryClient = useQueryClient()
  const { queryKey } = useTaskListKey()

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    meta: { successMessage: "Task deleted" },
    onSuccess: (_, taskId) => {
      queryClient.setQueryData<Task[]>(queryKey, (prev) =>
        prev?.filter((task) => task.id !== taskId)
      )
    },
  })
}
