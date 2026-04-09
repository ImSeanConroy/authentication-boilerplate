"use client"

import z from "zod"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { AlertTriangle, Mail, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import SettingsHeader from "@/components/settings/settings-header"
import DropdownWrapper from "@/components/settings/dropdown-wrapper"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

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

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?"

  return (
    <>
      <SettingsHeader
        title="Profile Information"
        description="Update your account's profile information such as name and email address."
      />

      <div className="flex items-center gap-3 rounded-lg border p-4">
        <Avatar className="h-11 w-11">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <User className="size-3.5 text-muted-foreground" />
            <p className="text-sm font-medium">{user.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="size-3.5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <DropdownWrapper
          title="Update your profile information."
          description="Change your name and email address."
          toggleButtonText={{ open: "Hide", closed: "Edit Details" }}
        >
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

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Save profile
            </Button>
          </form>
        </DropdownWrapper>
      </div>

      <SettingsHeader
        title="Delete account"
        description="All your data, personal information, and settings will be deleted."
      />
      <div className="space-y-2">
        <DropdownWrapper
          title="This action cannot be undone."
          description="Access will be permanently removed."
          toggleButtonText={{ open: "Hide", closed: "Delete Account" }}
        >
          <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="space-y-2">
              <p className="text-sm text-destructive">
                Once deleted, your account cannot be recovered. All data
                including tasks, settings, and subscription will be permanently
                removed.
              </p>
              <AccountDeletion />
            </div>
          </div>
        </DropdownWrapper>
      </div>
    </>
  )
}

export default ProfileSettingsTab
