"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  ClipboardList,
  LayoutGrid,
  List,
  Plus,
  ClipboardCheck,
} from "lucide-react"

import TaskItem from "@/components/tasks/task-item"
import type { Task } from "@/lib/api/tasks"
import type { ModalType } from "@/context/modal-context"

const AllTasks = ({
  tasks,
  onOpen,
}: {
  tasks: Task[]
  onOpen: (type: ModalType) => void
}) => {
  const completedCount = tasks.filter((t) => t.completed).length
  const pendingCount = tasks.length - completedCount

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  return (
    <Card className="col-span-2 gap-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
              <ClipboardList className="size-6" />
            </span>
            <div>
              <CardTitle>All Tasks</CardTitle>
              <CardDescription>
                {tasks.length
                  ? `${pendingCount} pending · ${completedCount} completed`
                  : "No tasks yet — create one to get started."}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant={viewMode === "grid" ? "default" : "outline"}
              className="size-8"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="size-3.5" />
            </Button>
            <Button
              size="icon"
              variant={viewMode === "list" ? "default" : "outline"}
              className="size-8"
              onClick={() => setViewMode("list")}
            >
              <List className="size-3.5" />
            </Button>
          </div>
        </div>
        <CardDescription></CardDescription>
      </CardHeader>
      <CardContent>
        {tasks.length ? (
          <div
            className={
              viewMode === "grid" ? "grid gap-3 sm:grid-cols-2" : "space-y-3"
            }
          >
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="flex h-100 items-center justify-center rounded-lg border">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-accent text-primary">
                  <ClipboardCheck className="text-primary" />
                </EmptyMedia>
                <EmptyTitle>No tasks yet</EmptyTitle>
                <EmptyDescription>
                  Get started by creating your first task.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" onClick={() => onOpen("createTask")}>
                  <Plus className="size-4" />
                  Create Task
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default AllTasks
