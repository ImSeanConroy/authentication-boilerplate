"use client"

import BetterAuthButton from "@/components/general/better-auth-button"
import { authClient } from "@/lib/auth/auth-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  const { data: session, isPending: loading } = authClient.useSession()

  if (loading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
        <Card className="w-full max-w-sm">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Loading your workspace...
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 pb-1">
          <CardTitle className="text-lg">You're signed in</CardTitle>
          <CardDescription>
            Welcome back, {session?.user.name ?? "there"}. Your account is ready.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <BetterAuthButton
            className="w-full"
            size="lg"
            variant="destructive"
            successMessage="Successfully logged out"
            action={() => authClient.signOut()}
          >
            Log out
          </BetterAuthButton>
        </CardContent>
      </Card>
    </div>
  )
}
