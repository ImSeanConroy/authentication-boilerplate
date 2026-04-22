import { config } from "@/config"

export interface Task {
  id: string
  userId: string
  title: string
  description?: string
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

export async function getTasks(): Promise<{ message: string; tasks: Task[] }> {
  const res = await fetch(`${config.BACKEND_URL}/api/tasks`, { credentials: "include" })
  if (res.status === 401) throw new Error("UNAUTHENTICATED")
  if (!res.ok) throw new Error("Failed to fetch tasks")
  return res.json()
}

export async function createTask(
  data: CreateTaskInput
): Promise<{ message: string; task: Task }> {
  const res = await fetch(`${config.BACKEND_URL}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Failed to create task")
  return res.json()
}

export async function updateTask(
  id: string,
  data: UpdateTaskInput
): Promise<{ message: string; task: Task }> {
  const res = await fetch(`${config.BACKEND_URL}/api/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Failed to update task")
  return res.json()
}

export async function deleteTask(
  id: string
): Promise<{ message: string; deleted: Task }> {
  const res = await fetch(`${config.BACKEND_URL}/api/tasks/${id}`, {
    method: "DELETE",
    credentials: "include",
  })
  if (!res.ok) throw new Error("Failed to delete task")
  return res.json()
}
