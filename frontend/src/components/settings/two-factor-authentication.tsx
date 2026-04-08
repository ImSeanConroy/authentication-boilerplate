"use client"

import z from "zod"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import QRCode from "react-qr-code"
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

const passwordSchema = z.object({
  password: z.string().min(1, { message: "Password is required" }),
})

const verifySchema = z.object({
  code: z
    .string()
    .length(6, { message: "Enter the 6-digit authenticator code" })
    .regex(/^\d+$/, { message: "Only numbers are allowed" }),
})

type PasswordSchema = z.infer<typeof passwordSchema>
type VerifySchema = z.infer<typeof verifySchema>

type SetupData = {
  totpURI: string
  backupCodes: string[]
}

interface TwoFactorAuthenticationProps {
  isEnabled: boolean
  onStatusChanged: () => void
}

const TwoFactorAuthentication = ({
  isEnabled,
  onStatusChanged,
}: TwoFactorAuthenticationProps) => {
  const [setupData, setSetupData] = useState<SetupData | null>(null)
  const [showBackupCodes, setShowBackupCodes] = useState(false)

  const passwordForm = useForm<PasswordSchema>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "" },
  })

  const verifyForm = useForm<VerifySchema>({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
  })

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

    if ("data" in result && result.data) {
      setSetupData({
        totpURI: result.data.totpURI,
        backupCodes: result.data.backupCodes,
      })
    }
    passwordForm.reset()
  }

  const submitVerification = async (values: VerifySchema) => {
    const result = await authClient.twoFactor.verifyTotp({ code: values.code })
    if (result.error) {
      toast.error(result.error.message || "Failed to verify authenticator code")
      return
    }

    toast.success("Two-factor authentication enabled")
    verifyForm.reset()
    setShowBackupCodes(true)
    onStatusChanged()
  }

  if (setupData) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border p-4 text-sm">
          <p className="font-medium">
            Scan this QR code in your authenticator app
          </p>
          <div className="mt-3 flex justify-center rounded-md bg-white p-3">
            <QRCode value={setupData.totpURI} size={220} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            If scanning does not work, copy and use the setup URI below.
          </p>
          <p className="mt-1 break-all text-muted-foreground">
            {setupData.totpURI}
          </p>
        </div>

        {!showBackupCodes ? (
          <form
            className="space-y-4"
            onSubmit={verifyForm.handleSubmit(submitVerification)}
          >
            <FieldGroup className="gap-4">
              <Controller
                name="code"
                control={verifyForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor="settings-2fa-code">
                      Authenticator code
                    </FieldLabel>
                    <FieldContent className="gap-2">
                      <Input
                        {...field}
                        id="settings-2fa-code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="Enter 6-digit code"
                        disabled={verifyForm.formState.isSubmitting}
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
              disabled={verifyForm.formState.isSubmitting}
              className="w-full"
            >
              {verifyForm.formState.isSubmitting ? <Spinner /> : null}
              Verify and finish setup
            </Button>
          </form>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Save these backup codes in a safe place. Each code can be used
              once.
            </p>
            <div className="grid grid-cols-2 gap-2 rounded-md border p-3 font-mono text-sm">
              {setupData.backupCodes.map((code) => (
                <span key={code}>{code}</span>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setSetupData(null)
                setShowBackupCodes(false)
              }}
            >
              Done
            </Button>
          </div>
        )}
      </div>
    )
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
