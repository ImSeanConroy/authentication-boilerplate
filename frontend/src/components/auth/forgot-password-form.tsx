"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AUTH_ROUTES } from "@/routes/common/route-paths";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(8, { message: "An email address is required" })
    .email({ message: "Please enter a valid email address" }),
});

type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordForm = () => {
  const form = useForm<ForgotPasswordSchema>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const { isSubmitting } = form.formState;

  const handleForgotPassword = async (data: ForgotPasswordSchema) => {
    await authClient.requestPasswordReset(
      {
        email: data.email,
        redirectTo: toFrontendUrl(AUTH_ROUTES.RESET_PASSWORD),
      },
      {
        onError: (error) => {
          toast.error(error.error.message || "Failed to send password reset email");
        },
        onSuccess: () => {
          toast.success("Password reset email sent");
        },
      }
    );
  };

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(handleForgotPassword)}>
      <FieldGroup className="gap-5">
        <Field data-invalid={Boolean(form.formState.errors.email)} className="gap-2">
          <FieldLabel htmlFor="forgot-password-email">Email</FieldLabel>
          <FieldContent className="gap-2">
            <Input
              id="forgot-password-email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              aria-invalid={Boolean(form.formState.errors.email)}
              disabled={isSubmitting}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <FieldError errors={[form.formState.errors.email]} />
            )}
          </FieldContent>
        </Field>
      </FieldGroup>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Spinner />} Send reset link
      </Button>
    </form>
  );
};

export default ForgotPasswordForm;
