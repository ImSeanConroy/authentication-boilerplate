"use client"

import { useTasks } from "@/hooks/queries/use-task-queries"
import { useModal } from "@/context/modal-context"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import {
  Card,
  CardContent,
} from "@/components/ui/card"

import AllTasks from "@/components/tasks/all-tasks"
import PendingTasks from "@/components/tasks/pending-tasks"

const TasksPage = () => {
  const { data: tasks = [], isPending } = useTasks()
  const { onOpen } = useModal()

  if (isPending) {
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
        <div className="flex items-center gap-2 px-4 mt-1">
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

      <div className="flex flex-1 flex-col gap-4 p-7 pt-1">
        <div className="h-full flex-1 px-0 py-2">
          <div className="flex w-full flex-col gap-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold tracking-tight">
                Your Tasks
              </h2>
              <p className="text-sm text-muted-foreground">
                Track what needs doing and stay on top of your to-dos.
              </p>
            </div>

            <div className="grid gap-5 grid-cols-1 lg:grid-cols-3">
              <AllTasks tasks={tasks} onOpen={onOpen} />
              <PendingTasks tasks={tasks} onOpen={onOpen} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default TasksPage
