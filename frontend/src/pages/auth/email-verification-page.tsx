"use client"

import { Link, useSearchParams } from "react-router-dom"
import { authClient } from "@/lib/auth/auth-client"
import { AUTH_ROUTES } from "@/routes/common/route-paths"
import { Button } from "@/components/ui/button"
import CardWrapper from "@/components/auth/card-wrapper"
import EmailVerification from "@/components/auth/email-verification"

const EmailVerificationPage = () => {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email") ?? user?.email ?? ""

  if (email.length === 0) {
    return (
      <CardWrapper
        headerTitle="Email required"
        headerLabel="Please login or register first to verify your email."
        // imgUrl="/example.png"
      >
        <Button className="w-full" asChild>
          <Link to={AUTH_ROUTES.LOGIN}>Go to login</Link>
        </Button>
      </CardWrapper>
    )
  }

  return (
    <CardWrapper
      headerTitle="Verify your email"
      headerLabel="Use the link sent to your inbox."
    >
      <EmailVerification email={email} />
    </CardWrapper>
  )
}

export default EmailVerificationPage
