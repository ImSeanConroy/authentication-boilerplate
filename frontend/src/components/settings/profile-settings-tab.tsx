"use client"

import z from "zod"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

import { PROTECTED_ROUTES } from "@/routes/common/route-paths"
import { authClient } from "@/lib/auth/auth-client"
import { toFrontendUrl } from "@/lib/auth/auth-urls"
import AccountDeletion from "@/components/settings/account-deletion"

const profileSchema = z.object({
  name: z.string().min(2, { message: "Please enter your name" }),
  email: z
    .string()
    .min(8, { message: "Please enter your email" })
    .email({ message: "Please enter a valid email address" }),
})

type ProfileSchema = z.infer<typeof profileSchema>

interface ProfileSettingsTabProps {
  user: {
    name: string
    email: string
  }
  onSaved: () => Promise<void> | void
}

const ProfileSettingsTab = ({ user, onSaved }: ProfileSettingsTabProps) => {
  const form = useForm<ProfileSchema>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
    },
  })

  useEffect(() => {
    form.reset({
      name: user.name,
      email: user.email,
    })
  }, [user.name, user.email, form])

  const saveProfile = async (values: ProfileSchema) => {
    const promises = [
      authClient.updateUser({
        name: values.name,
      }),
    ]

    if (values.email !== user.email) {
      promises.push(
        authClient.changeEmail({
          newEmail: values.email,
          callbackURL: toFrontendUrl(PROTECTED_ROUTES.SETTINGS),
        })
      )
    }

    const result = await Promise.all(promises)
    const profileResult = result[0]
    const emailResult = result[1] ?? { error: false }

    if (profileResult.error) {
      toast.error(profileResult.error.message || "Failed to update profile")
      return
    }

    if (emailResult.error) {
      toast.error(emailResult.error.message || "Failed to change email")
      return
    }

    if (values.email !== user.email) {
      toast.success("Verify your new email address to complete the change.")
    } else {
      toast.success("Profile updated successfully")
    }

    void onSaved()
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>Update your public account details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={form.handleSubmit(saveProfile)}>
            <FieldGroup className="gap-5">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor="settings-name">Name</FieldLabel>
                    <FieldContent className="gap-2">
                      <Input
                        {...field}
                        id="settings-name"
                        placeholder="Enter your full name"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor="settings-email">Email</FieldLabel>
                    <FieldContent className="gap-2">
                      <Input
                        {...field}
                        id="settings-email"
                        type="email"
                        placeholder="Enter your email"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting}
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
              disabled={form.formState.isSubmitting}
              className="w-full"
            >
              {form.formState.isSubmitting && <Spinner />} Save profile
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-destructive">
            Delete account
          </CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountDeletion />
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfileSettingsTab
