import { apiRequest } from "@/lib/api-client"

export interface Task {
  id: string
  userId: string
  title: string
  description?: string | null
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateTaskInput {
  title: string
  description?: string
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  completed?: boolean
}

export const fetchTasks = async (signal?: AbortSignal) => {
  const data = await apiRequest<{ tasks: Task[] }>(
    "/tasks",
    "Couldn't load your tasks. Please try again.",
    { signal }
  )
  return data.tasks ?? []
}

export const createTask = async (payload: CreateTaskInput) => {
  const data = await apiRequest<{ task: Task }>(
    "/tasks",
    "Couldn't create the task. Please try again.",
    { method: "POST", body: JSON.stringify(payload) }
  )
  return data.task
}

export const updateTask = async (taskId: string, payload: UpdateTaskInput) => {
  const data = await apiRequest<{ task: Task }>(
    `/tasks/${taskId}`,
    "Couldn't update the task. Please try again.",
    { method: "PUT", body: JSON.stringify(payload) }
  )
  return data.task
}

export const deleteTask = async (taskId: string) => {
  await apiRequest<{ message: string }>(
    `/tasks/${taskId}`,
    "Couldn't delete the task. Please try again.",
    { method: "DELETE" }
  )
}
