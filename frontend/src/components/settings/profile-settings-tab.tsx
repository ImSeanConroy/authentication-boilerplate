"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import AccountDeletion from "@/components/settings/account-deletion";

const profileSchema = z.object({
  name: z.string().min(2, { message: "Please enter your name" }),
});

type ProfileSchema = z.infer<typeof profileSchema>;

interface ProfileSettingsTabProps {
  user: {
    name: string;
    email: string;
  };
  onSaved: () => void;
}

const ProfileSettingsTab = ({ user, onSaved }: ProfileSettingsTabProps) => {
  const form = useForm<ProfileSchema>({
    resolver: zodResolver(profileSchema),
    values: {
      name: user.name,
    },
  });

  const saveProfile = async (values: ProfileSchema) => {
    const result = await authClient.updateUser({ name: values.name });
    if (result.error) {
      toast.error(result.error.message || "Failed to update profile");
      return;
    }

    toast.success("Profile updated");
    onSaved();
  };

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
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                  </Field>
                )}
              />

              <Field className="gap-2">
                <FieldLabel htmlFor="settings-email">Email</FieldLabel>
                <FieldContent className="gap-2">
                  <Input id="settings-email" value={user.email} disabled />
                </FieldContent>
              </Field>
            </FieldGroup>

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Save profile
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-destructive">Delete account</CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountDeletion />
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileSettingsTab;
