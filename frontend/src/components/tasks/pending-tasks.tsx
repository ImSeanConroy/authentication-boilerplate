"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  CheckCircle2,
  Circle,
  Plus,
} from "lucide-react"
import type { ModalType } from "@/context/modal-context"
import type { Task } from "@/lib/api/tasks"

const PendingTasks = ({ tasks, onOpen }: { tasks: Task[], onOpen: (type: ModalType) => void }) => {
  const completedCount = tasks.filter((t) => t.completed).length
  const pendingCount = tasks.length - completedCount

  return (
    <Card className="gap-4">
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <CheckCircle2 className="size-6 text-primary" />
          </span>
          <div>
            <CardTitle>Pending Tasks</CardTitle>
            <CardDescription>What needs your attention?</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          className="w-full justify-start gap-2 py-4.5"
          onClick={() => onOpen("createTask")}
        >
          <Plus className="size-4" />
          Create New Task
        </Button>
        <div className="rounded-md border bg-accent/30 px-3 py-1.5 shadow-xs">
          <div className="flex items-center gap-2">
            <Circle className="size-4 text-muted-foreground" />
            <p className="text-sm font-medium">{pendingCount} Pending</p>
          </div>
        </div>
        <div className="rounded-md border bg-accent/30 px-3 py-1.5 shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-primary" />
            <p className="text-sm font-medium">{completedCount} Completed</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default PendingTasks
