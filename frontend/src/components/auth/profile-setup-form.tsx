"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { toast } from "sonner"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { authClient } from "@/lib/auth/auth-client"
import { BIO_MAX_LENGTH, usernameSchema } from "@/lib/auth/profile"

const profileSetupSchema = z.object({
  name: z.string().trim().min(2, { message: "Please enter your name" }).max(100),
  username: usernameSchema,
  bio: z
    .string()
    .trim()
    .max(BIO_MAX_LENGTH, { message: `Bio must be at most ${BIO_MAX_LENGTH} characters` }),
})

type ProfileSetupSchema = z.infer<typeof profileSetupSchema>

const USERNAME_TAKEN = "That username is already taken"

interface ProfileSetupFormProps {
  defaultName: string
  onComplete: () => void
}

const ProfileSetupForm = ({ defaultName, onComplete }: ProfileSetupFormProps) => {
  const form = useForm<ProfileSetupSchema>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: { name: defaultName, username: "", bio: "" },
  })

  const { isSubmitting } = form.formState

  const checkUsername = async (username: string) => {
    if (!usernameSchema.safeParse(username).success) return

    const { data } = await authClient.isUsernameAvailable({ username: username.trim() })
    if (data && !data.available) {
      form.setError("username", { message: USERNAME_TAKEN })
    }
  }

  const handleSubmit = async ({ name, username, bio }: ProfileSetupSchema) => {
    const { error } = await authClient.updateUser({
      name,
      username,
      ...(bio ? { bio } : {}),
    })

    if (error) {
      if (error.code === "USERNAME_IS_ALREADY_TAKEN") {
        form.setError("username", { message: USERNAME_TAKEN })
      } else if (error.code === "INVALID_USERNAME") {
        form.setError("username", { message: "That username isn't allowed" })
      } else {
        toast.error(error.message || "Failed to save your profile")
      }
      return
    }

    onComplete()
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(handleSubmit)}>
      <FieldGroup className="gap-5">
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="profile-setup-name">Name</FieldLabel>
              <FieldContent className="gap-2">
                <Input
                  {...field}
                  id="profile-setup-name"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
            </Field>
          )}
        />

        <Controller
          name="username"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="profile-setup-username">Username</FieldLabel>
              <FieldContent className="gap-2">
                <Input
                  {...field}
                  id="profile-setup-username"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="e.g. jane_doe"
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  onBlur={() => {
                    field.onBlur()
                    void checkUsername(field.value)
                  }}
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>Letters, numbers, underscores and dots.</FieldDescription>
                )}
              </FieldContent>
            </Field>
          )}
        />

        <Controller
          name="bio"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="profile-setup-bio">
                Bio <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <FieldContent className="gap-2">
                <Input
                  {...field}
                  id="profile-setup-bio"
                  placeholder="A short line about you"
                  maxLength={BIO_MAX_LENGTH}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Spinner />} Continue
      </Button>
    </form>
  )
}

export default ProfileSetupForm
