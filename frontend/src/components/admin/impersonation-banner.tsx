import { useState } from "react"
import { UserCog } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth/auth-client"
import { ADMIN_ROUTES } from "@/routes/common/route-paths"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const ImpersonationBanner = () => {
  const { data: session } = authClient.useSession()
  const [stopping, setStopping] = useState(false)

  if (!session?.session.impersonatedBy) return null

  const handleStop = async () => {
    setStopping(true)
    const { error } = await authClient.admin.stopImpersonating()
    if (error) {
      setStopping(false)
      toast.error(error.message || "Failed to stop impersonating")
      return
    }
    window.location.href = ADMIN_ROUTES.USERS
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm">
      <span className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
        <UserCog className="size-4" />
        You are impersonating{" "}
        <span className="font-medium">{session.user.email}</span>
      </span>
      <Button size="sm" variant="outline" onClick={handleStop} disabled={stopping}>
        {stopping && <Spinner />} Stop impersonating
      </Button>
    </div>
  )
}

export default ImpersonationBanner
