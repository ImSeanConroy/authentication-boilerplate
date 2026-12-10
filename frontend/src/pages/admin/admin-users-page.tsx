import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Search } from "lucide-react"

import { useModal } from "@/context/modal-context"
import {
  ADMIN_USERS_PAGE_SIZE,
  useAdminUsers,
} from "@/hooks/queries/use-admin-queries"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import UsersTable from "@/components/admin/users-table"

const PAGE_SIZE = ADMIN_USERS_PAGE_SIZE

type SearchField = "email" | "name"

const AdminUsersPage = () => {
  const { onOpen } = useModal()
  const [page, setPage] = useState(0)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [searchField, setSearchField] = useState<SearchField>("email")

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(0)
    }, 300)
    return () => clearTimeout(t)
  }, [searchInput])

  const { data, isPending, isFetching, refetch } = useAdminUsers({
    page,
    search,
    searchField,
  })
  const users = data?.users ?? []
  const total = data?.total ?? 0

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const from = total === 0 ? 0 : page * PAGE_SIZE + 1
  const to = Math.min(total, (page + 1) * PAGE_SIZE)

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="mt-1 flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mt-2 mr-2 bg-muted-foreground/50 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Users</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-7 pt-1">
        <div className="flex w-full flex-col gap-6 py-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold tracking-tight">
                User Management
              </h2>
              <p className="text-sm text-muted-foreground">
                Create, edit, ban and impersonate users, and manage their
                sessions.
              </p>
            </div>
            <Button onClick={() => onOpen("createUser")}>
              <Plus className="size-4" />
              Add user
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={`Search by ${searchField}...`}
                className="pl-8"
                aria-label="Search users"
              />
            </div>
            <Select
              value={searchField}
              onValueChange={(v) => {
                setSearchField(v as SearchField)
                setPage(0)
              }}
            >
              <SelectTrigger className="w-full sm:w-32" aria-label="Search field">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark">
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => refetch()}
              disabled={isFetching}
              aria-label="Refresh"
            >
              <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />
            </Button>
          </div>

          <UsersTable
            users={users}
            loading={isPending}
          />

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {total === 0 ? "No users" : `Showing ${from}–${to} of ${total}`}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || isFetching}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span>
                Page {page + 1} of {pageCount}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page + 1 >= pageCount || isFetching}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default AdminUsersPage
