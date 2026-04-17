"use client"

import z from "zod"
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
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp"

import { authClient } from "@/lib/auth/auth-client"

const verifySchema = z.object({
  code: z
    .string()
    .length(6, { message: "Enter the 6-digit authenticator code" })
    .regex(/^\d+$/, { message: "Only numbers are allowed" }),
})

type VerifySchema = z.infer<typeof verifySchema>

type SetupData = {
  totpURI: string
  backupCodes: string[]
}

interface ScanStepProps {
  setupData: SetupData
  onVerified: () => void
}

const ScanStep = ({ setupData, onVerified }: ScanStepProps) => {
  const verifyForm = useForm<VerifySchema>({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
  })

  const handleCopyURI = async () => {
    try {
      await navigator.clipboard.writeText(setupData.totpURI)
      toast.success("Setup URI copied to clipboard")
    } catch {
      toast.error("Failed to copy — please copy manually")
    }
  }

  const submitVerification = async (values: VerifySchema) => {
    const result = await authClient.twoFactor.verifyTotp({ code: values.code })
    if (result.error) {
      toast.error(result.error.message || "Failed to verify authenticator code")
      return
    }
    onVerified()
  }

  return (
    <div className="space-y-4">
      {/* QR Code */}
      <div className="space-y-3 rounded-md border border-muted-foreground/40 p-4">
        <p className="text-sm font-medium">
          Scan this QR code in your authenticator app
        </p>
        <div
          className="flex justify-center rounded-md bg-white p-3"
          aria-label="Two-factor authentication QR code"
          role="img"
        >
          <QRCode value={setupData.totpURI} size={200} />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">
            If scanning doesn't work, use the setup key below.
          </p>
          <div className="flex items-start gap-2">
            <p className="flex-1 font-mono text-xs break-all text-muted-foreground select-all">
              {setupData.totpURI}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 text-xs"
              onClick={handleCopyURI}
            >
              Copy
            </Button>
          </div>
        </div>
      </div>

      {/* Verify form */}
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
                  <InputOTP
                    {...field}
                    id="settings-2fa-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={verifyForm.formState.isSubmitting}
                  >
                    <InputOTPGroup className="w-full justify-center">
                      <InputOTPSlot index={0} className="flex-1" />
                      <InputOTPSlot index={1} className="flex-1" />
                      <InputOTPSlot index={2} className="flex-1" />
                      <InputOTPSlot index={3} className="flex-1" />
                      <InputOTPSlot index={4} className="flex-1" />
                      <InputOTPSlot index={5} className="flex-1" />
                    </InputOTPGroup>
                  </InputOTP>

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
    </div>
  )
}

export default ScanStep