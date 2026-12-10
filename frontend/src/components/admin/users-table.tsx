import {
  Ban,
  KeyRound,
  MonitorSmartphone,
  MoreHorizontal,
  Pencil,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
} from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { formatDate, isAdminUser, type AdminUser } from "@/lib/auth/admin"
import { useModal } from "@/context/modal-context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface UsersTableProps {
  users: AdminUser[]
  loading: boolean
}

const initials = (name?: string) =>
  name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?"

const isCurrentlyBanned = (user: AdminUser) =>
  !!user.banned &&
  (!user.banExpires || new Date(user.banExpires).getTime() > Date.now())

const UsersTable = ({ users, loading }: UsersTableProps) => {
  const { onOpen } = useModal()
  const { data: session } = authClient.useSession()
  const currentUserId = session?.user?.id

  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground uppercase">
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">
              Joined
            </th>
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && users.length === 0
            ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="px-4 py-3" colSpan={5}>
                    <Skeleton className="h-8 w-full" />
                  </td>
                </tr>
              ))
            : users.map((user) => {
                const isSelf = user.id === currentUserId
                const banned = isCurrentlyBanned(user)
                return (
                  <tr key={user.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback>{initials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div className="grid min-w-0 leading-tight">
                          <span className="truncate font-medium">
                            {user.name}
                            {isSelf && (
                              <span className="ml-1 text-xs text-muted-foreground">
                                (you)
                              </span>
                            )}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={isAdminUser(user) ? "default" : "secondary"}>
                        {isAdminUser(user) && <ShieldCheck className="size-3" />}
                        {user.role || "user"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {banned ? (
                          <Badge
                            variant="destructive"
                            title={user.banReason ?? undefined}
                          >
                            Banned
                            {user.banExpires &&
                              ` until ${formatDate(user.banExpires)}`}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Active</Badge>
                        )}
                        {!user.emailVerified && (
                          <Badge variant="outline" className="text-muted-foreground">
                            Unverified
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${user.email}`}
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="dark w-48">
                          <DropdownMenuItem onClick={() => onOpen("editUser", { user })}>
                            <Pencil className="size-4" />
                            Edit user
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onOpen("resetUserPassword", { user })}
                          >
                            <KeyRound className="size-4" />
                            Send reset email
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onOpen("userSessions", { user })}
                          >
                            <MonitorSmartphone className="size-4" />
                            Sessions
                          </DropdownMenuItem>
                          {!isSelf && (
                            <>
                              <DropdownMenuItem
                                onClick={() => onOpen("impersonateUser", { user })}
                                disabled={banned}
                              >
                                <UserCog className="size-4" />
                                Impersonate
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {banned ? (
                                <DropdownMenuItem
                                  onClick={() => onOpen("unbanUser", { user })}
                                >
                                  <UserCheck className="size-4" />
                                  Unban user
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => onOpen("banUser", { user })}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Ban className="size-4" />
                                  Ban user
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => onOpen("deleteUser", { user })}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="size-4" />
                                Delete user
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                )
              })}
          {!loading && users.length === 0 && (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-10 text-center text-muted-foreground"
              >
                No users found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default UsersTable
