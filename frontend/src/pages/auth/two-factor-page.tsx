"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import CardWrapper from "@/components/auth/card-wrapper"
import TotpForm from "@/components/auth/totp-form"
import BackupCodeTab from "@/components/auth/backup-code-tab"
import { authClient } from "@/lib/auth/auth-client"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"

const TwoFactorPage = () => {
  const navigate = useNavigate()
  const { data: session, isPending: loading } = authClient.useSession()
  const [usingBackupCode, setUsingBackupCode] = useState(false)

  useEffect(() => {
    if (!loading && session != null) {
      navigate(PROTECTED_ROUTES.DASHBOARD)
    }
  }, [loading, navigate, session])

  if (loading) {
    return <div>Loading...</div>
  }

  if (session != null) {
    return null
  }

  return (
    <CardWrapper
      headerTitle="Two-factor authentication"
      headerLabel={
        usingBackupCode
          ? "Enter a backup code to continue"
          : "Enter your authenticator code to continue"
      }
    >
      <div className="space-y-4">
        {usingBackupCode ? <BackupCodeTab /> : <TotpForm />}

        <div className="text-center">
          <button
            type="button"
            className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            onClick={() => setUsingBackupCode((prev) => !prev)}
          >
            {usingBackupCode
              ? "Use authenticator app instead"
              : "Use a backup code instead"}
          </button>
        </div>
      </div>
    </CardWrapper>
  )
}

export default TwoFactorPage