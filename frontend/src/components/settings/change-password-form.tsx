"use client"

import z from "zod"
import { useForm } from "react-hook-form"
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
import { Checkbox } from "@/components/ui/checkbox"

import { authClient } from "@/lib/auth/auth-client"

const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, { message: "Current password is required" }),
  newPassword: z
    .string()
    .min(8, { message: "New password must be at least 8 characters long" }),
  revokeOtherSessions: z.boolean(),
})

type ChangePasswordSchema = z.infer<typeof changePasswordSchema>

const ChangePasswordForm = () => {
  const form = useForm<ChangePasswordSchema>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      revokeOtherSessions: true,
    },
  })

  const { isSubmitting } = form.formState

  const handleChangePassword = async (data: ChangePasswordSchema) => {
    await authClient.changePassword(
      {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: data.revokeOtherSessions,
      },
      {
        onError: (error) => {
          toast.error(error.error.message || "Failed to change password")
        },
        onSuccess: () => {
          toast.success("Password changed successfully")
          form.reset()
        },
      }
    )
  }

  return (
    <form
      className="space-y-5"
      onSubmit={form.handleSubmit(handleChangePassword)}
    >
      <FieldGroup className="gap-5">
        <Field
          data-invalid={Boolean(form.formState.errors.currentPassword)}
          className="gap-2"
        >
          <FieldLabel htmlFor="current-password">Current password</FieldLabel>
          <FieldContent className="gap-2">
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your current password"
              aria-invalid={Boolean(form.formState.errors.currentPassword)}
              disabled={isSubmitting}
              {...form.register("currentPassword")}
            />
            {form.formState.errors.currentPassword && (
              <FieldError errors={[form.formState.errors.currentPassword]} />
            )}
          </FieldContent>
        </Field>

        <Field
          data-invalid={Boolean(form.formState.errors.newPassword)}
          className="gap-2"
        >
          <FieldLabel htmlFor="new-password">New password</FieldLabel>
          <FieldContent className="gap-2">
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              placeholder="Create your new password"
              aria-invalid={Boolean(form.formState.errors.newPassword)}
              disabled={isSubmitting}
              {...form.register("newPassword")}
            />
            {form.formState.errors.newPassword && (
              <FieldError errors={[form.formState.errors.newPassword]} />
            )}
          </FieldContent>
        </Field>

        <Field
          data-invalid={Boolean(form.formState.errors.revokeOtherSessions)}
          className="flex flex-row items-center gap-3"
        >
          <FieldContent className="gap-2">
            <Checkbox
              id="revoke-sessions"
              disabled={isSubmitting}
              aria-invalid={Boolean(form.formState.errors.revokeOtherSessions)}
              {...form.register("revokeOtherSessions")}
            />
          </FieldContent>
          <FieldLabel htmlFor="revoke-sessions">
            Log out other sessions
          </FieldLabel>
        </Field>
      </FieldGroup>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Spinner />} Change password
      </Button>
    </form>
  )
}

export default ChangePasswordForm
