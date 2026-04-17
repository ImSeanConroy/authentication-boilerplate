"use client"

import z from "zod"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

import { authClient } from "@/lib/auth/auth-client"
import ScanStep from "./scan-step"
import BackupCodesStep from "./backup-codes-step"

const passwordSchema = z.object({
  password: z.string().min(1, { message: "Password is required" }),
})

type PasswordSchema = z.infer<typeof passwordSchema>

type SetupData = {
  totpURI: string
  backupCodes: string[]
}
type SetupStep = "scan" | "backup-codes"

interface TwoFactorAuthenticationProps {
  isEnabled: boolean
  onStatusChanged: () => void
}

const TwoFactorAuthentication = ({
  isEnabled,
  onStatusChanged,
}: TwoFactorAuthenticationProps) => {
  const [setupData, setSetupData] = useState<SetupData | null>(null)
  const [setupStep, setSetupStep] = useState<SetupStep>("scan")

  const passwordForm = useForm<PasswordSchema>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "" },
  })

  const handleDone = () => {
    setSetupData(null)
    setSetupStep("scan")
    onStatusChanged()
  }

  const submitPassword = async (values: PasswordSchema) => {
    if (isEnabled) {
      const result = await authClient.twoFactor.disable({
        password: values.password,
      })
      if (result.error) {
        toast.error(
          result.error.message || "Failed to disable two-factor authentication"
        )
        return
      }
      toast.success("Two-factor authentication disabled")
      passwordForm.reset()
      onStatusChanged()
      return
    }

    const result = await authClient.twoFactor.enable({
      password: values.password,
    })
    if (result.error) {
      toast.error(
        result.error.message || "Failed to enable two-factor authentication"
      )
      return
    }

    if (result.data) {
      setSetupData({
        totpURI: result.data.totpURI,
        backupCodes: result.data.backupCodes,
      })
      setSetupStep("scan")
    }
    passwordForm.reset()
  }

  if (setupData) {
    if (setupStep === "scan") {
      return (
        <ScanStep
          setupData={setupData}
          onVerified={() => {
            toast.success("Two-factor authentication enabled")
            setSetupStep("backup-codes")
          }}
        />
      )
    }

    return <BackupCodesStep codes={setupData.backupCodes} onDone={handleDone} />
  }

  return (
    <form
      className="space-y-4"
      onSubmit={passwordForm.handleSubmit(submitPassword)}
    >
      <FieldGroup className="gap-4">
        <Controller
          name="password"
          control={passwordForm.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="settings-2fa-password">
                Current password
              </FieldLabel>
              <FieldContent className="gap-2">
                <Input
                  {...field}
                  id="settings-2fa-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  disabled={passwordForm.formState.isSubmitting}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : null}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <Button
        type="submit"
        variant={isEnabled ? "destructive" : "default"}
        disabled={passwordForm.formState.isSubmitting}
        className="w-full"
      >
        {passwordForm.formState.isSubmitting ? <Spinner /> : null}
        {isEnabled
          ? "Disable two-factor authentication"
          : "Enable two-factor authentication"}
      </Button>
    </form>
  )
}

export default TwoFactorAuthentication
