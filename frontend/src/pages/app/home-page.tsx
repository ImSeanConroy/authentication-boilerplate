"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { useTasks } from "@/hooks/queries/use-task-queries"
import RecentlyCompleted from "@/components/dashboard/recently-complete"
import PendingTasks from "@/components/dashboard/dashboard-sections"
import { authClient } from "@/lib/auth/auth-client"

const HomePage = () => {
  const { data: tasks = [], isPending } = useTasks()
  const { data: session } = authClient.useSession()

  const pendingTasks = tasks.filter((t) => !t.completed)
  const completedTasks = tasks
    .filter((t) => t.completed)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 5)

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
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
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
                Welcome back, {session?.user?.name?.split(" ")[0] || "there"}!
              </h2>
              <p className="text-sm text-muted-foreground">
                A quick overview of what needs your attention.
              </p>
            </div>

            {isPending ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Loading...
              </p>
            ) : (
              <div className="grid gap-5 grid-cols-1 lg:grid-cols-3">
                <PendingTasks tasks={pendingTasks} />
                <RecentlyCompleted tasks={completedTasks} />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default HomePage
