"use client"

import BetterAuthButton from "@/components/general/better-auth-button"
import { authClient } from "@/lib/auth/auth-client"
import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"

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
          <Button asChild className="w-full" variant="outline" size="lg">
            <Link to={PROTECTED_ROUTES.SETTINGS}>Settings</Link>
          </Button>
          <Button asChild className="w-full" variant="outline" size="lg">
            <Link to={PROTECTED_ROUTES.TASKS}>Tasks</Link>
          </Button>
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
