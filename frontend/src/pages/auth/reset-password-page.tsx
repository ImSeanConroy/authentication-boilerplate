"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { AUTH_ROUTES } from "@/routes/common/route-paths";
import CardWrapper from "@/components/auth/card-wrapper";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }),
});

type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const error = searchParams.get("error");

  const form = useForm<ResetPasswordSchema>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
    },
  });

  const { isSubmitting } = form.formState;

  const handleResetPassword = async (data: ResetPasswordSchema) => {
    if (token == null) {
      return;
    }

    await authClient.resetPassword(
      {
        newPassword: data.password,
        token,
      },
      {
        onError: (response) => {
          toast.error(response.error.message || "Failed to reset password");
        },
        onSuccess: () => {
          toast.success("Password reset successful", {
            description: "Redirecting to login...",
          });
          setTimeout(() => {
            navigate(AUTH_ROUTES.LOGIN);
          }, 1000);
        },
      }
    );
  };

  if (token == null || error != null) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-primary/5 p-3 sm:p-4 md:p-6">
        <CardWrapper
          headerTitle="Invalid reset link"
          headerLabel="This password reset link is invalid or has expired."
          // imgUrl="/example.png"
        >
          <Button className="w-full" asChild>
            <Link to={AUTH_ROUTES.LOGIN}>Back to login</Link>
          </Button>
        </CardWrapper>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
      <CardWrapper
        headerTitle="Reset your password"
        headerLabel="Choose a new password to continue."
      >
        <form className="space-y-5" onSubmit={form.handleSubmit(handleResetPassword)}>
          <FieldGroup className="gap-5">
            <Field data-invalid={Boolean(form.formState.errors.password)} className="gap-2">
              <FieldLabel htmlFor="reset-password">New password</FieldLabel>
              <FieldContent className="gap-2">
                <Input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a new password"
                  aria-invalid={Boolean(form.formState.errors.password)}
                  disabled={isSubmitting}
                  {...form.register("password")}
                />
                {form.formState.errors.password && (
                  <FieldError errors={[form.formState.errors.password]} />
                )}
              </FieldContent>
            </Field>
          </FieldGroup>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Spinner />} Reset password
          </Button>
        </form>
      </CardWrapper>
    </div>
  );
};

export default ResetPasswordPage;
