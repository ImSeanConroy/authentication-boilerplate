"use client"

import { useNavigate } from "react-router-dom"
import CardWrapper from "@/components/auth/card-wrapper"
import ProfileSetupForm from "@/components/auth/profile-setup-form"
import { authClient } from "@/lib/auth/auth-client"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"

const ProfileSetupPage = () => {
  const navigate = useNavigate()
  const { data: session } = authClient.useSession()

  return (
    <CardWrapper
      headerTitle="Set up your profile"
      headerLabel="Pick a username and tell us a little about yourself."
    >
      <ProfileSetupForm
        defaultName={session?.user.name ?? ""}
        onComplete={() => navigate(PROTECTED_ROUTES.DASHBOARD, { replace: true })}
      />
    </CardWrapper>
  )
}

export default ProfileSetupPage
