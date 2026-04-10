"use client"

import { useTasks } from "@/lib/use-tasks"

import { useState } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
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
  CheckCircle2,
  Circle,
  ClipboardList,
  LayoutGrid,
  List,
  Plus,
  ClipboardCheck,
} from "lucide-react"

import { useModal } from "@/context/modal-context"
import TaskItem from "@/components/tasks/task-item"

const TasksPage = () => {
  const { tasks, loading } = useTasks()
  const { onOpen } = useModal()

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const completedCount = tasks.filter((t) => t.completed).length
  const pendingCount = tasks.length - completedCount

  if (loading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center p-3 sm:p-4 md:p-6">
        <Card className="w-full max-w-2xl">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Loading your tasks...
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 mt-2 data-[orientation=vertical]:h-4 bg-muted-foreground/50"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Tasks</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="h-full flex-1 px-0 py-2 md:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold tracking-tight">
                Your Tasks
              </h2>
              <p className="text-sm text-muted-foreground">
                Track what needs doing and stay on top of your to-dos.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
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
                    viewMode === "grid" ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {tasks.map((task) => (
                          <TaskItem key={task.id} task={task} />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {tasks.map((task) => (
                          <TaskItem key={task.id} task={task} variant="list" />
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="rounded-lg border h-100 flex items-center justify-center">
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia
                            variant="icon"
                            className="bg-accent text-primary"
                          >
                            <ClipboardCheck className="text-primary" />
                          </EmptyMedia>
                          <EmptyTitle>No tasks yet</EmptyTitle>
                          <EmptyDescription>
                            Get started by creating your first task.
                          </EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                          <Button
                            variant="outline"
                            onClick={() => onOpen("createTask")}
                          >
                            <Plus className="size-4" />
                            Create Task
                          </Button>
                        </EmptyContent>
                      </Empty>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="gap-4">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <CheckCircle2 className="size-6 text-primary" />
                    </span>
                    <div>
                      <CardTitle>Pending Tasks</CardTitle>
                      <CardDescription>
                        What needs your attention?
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full justify-start gap-2"
                    onClick={() => onOpen("createTask")}
                  >
                    <Plus className="size-4" />
                    Create New Task
                  </Button>
                  <div className="rounded-md border bg-accent/30 px-3 py-2 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Circle className="size-4 text-muted-foreground" />
                      <p className="text-sm font-medium">
                        {pendingCount} Pending
                      </p>
                    </div>
                  </div>
                  <div className="rounded-md border bg-accent/30 px-3 py-2 shadow-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-primary" />
                      <p className="text-sm font-medium">
                        {completedCount} Completed
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default TasksPage
