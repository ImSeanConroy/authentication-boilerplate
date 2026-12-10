import type { ReactElement, ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, type RenderOptions } from "@testing-library/react"
import { vi } from "vitest"
import { authClient } from "@/lib/auth/auth-client"

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })

export const createQueryWrapper = (queryClient = createTestQueryClient()) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return Wrapper
}

export const renderWithQueryClient = (
  ui: ReactElement,
  { queryClient = createTestQueryClient(), ...options }: RenderOptions & { queryClient?: QueryClient } = {}
) => ({
  queryClient,
  ...render(ui, { wrapper: createQueryWrapper(queryClient), ...options }),
})

type SessionState = ReturnType<typeof authClient.useSession>

export const mockSession = (state: { data: unknown; isPending?: boolean }) =>
  vi.mocked(authClient.useSession).mockReturnValue({
    isPending: false,
    error: null,
    refetch: vi.fn(),
    ...state,
  } as unknown as SessionState)
