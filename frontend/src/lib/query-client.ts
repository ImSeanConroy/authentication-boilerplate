import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

type QueryToastMeta = {
  errorMessage?: string
}

type MutationToastMeta = {
  successMessage?: string
  errorMessage?: string | false
}

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: QueryToastMeta
    mutationMeta: MutationToastMeta
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (_error, query) => {
      const message = query.meta?.errorMessage
      if (message) toast.error(message)
    },
  }),
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      const message = mutation.meta?.successMessage
      if (message) toast.success(message)
    },
    onError: (error, _variables, _context, mutation) => {
      const message = mutation.meta?.errorMessage
      if (message === false) return
      toast.error(message ?? error.message ?? "Something went wrong.")
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export const taskKeys = {
  all: ["tasks"] as const,
  list: (userId: string) => [...taskKeys.all, userId] as const,
}

export const subscriptionKeys = {
  all: ["subscriptions"] as const,
  list: (userId: string) => [...subscriptionKeys.all, userId] as const,
}

export const sessionKeys = {
  all: ["sessions"] as const,
  list: (userId: string) => [...sessionKeys.all, userId] as const,
}

export type AdminUserListParams = {
  page: number
  search: string
  searchField: "email" | "name"
}

export const adminUserKeys = {
  all: ["admin-users"] as const,
  list: (params: AdminUserListParams) => [...adminUserKeys.all, "list", params] as const,
  sessions: (userId: string) => [...adminUserKeys.all, "sessions", userId] as const,
}

export const adminAccessKeys = {
  all: ["admin-access"] as const,
  check: (userId: string) => [...adminAccessKeys.all, userId] as const,
}

export const accountKeys = {
  all: ["accounts"] as const,
  list: (userId: string) => [...accountKeys.all, userId] as const,
}
