"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { AUTH_ROUTES, PROTECTED_ROUTES } from "@/routes/common/route-paths";
import CardWrapper from "@/components/auth/card-wrapper";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const setPasswordSchema = z.object({
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }),
});

type SetPasswordSchema = z.infer<typeof setPasswordSchema>;

const SetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const error = searchParams.get("error");
  const { data: session } = authClient.useSession();

  const form = useForm<SetPasswordSchema>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      password: "",
    },
  });

  const { isSubmitting } = form.formState;

  const handleSetPassword = async (data: SetPasswordSchema) => {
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
          toast.error(response.error.message || "Failed to set password");
        },
        onSuccess: () => {
          toast.success("Password set successfully", {
            description: "Redirecting...",
          });

          setTimeout(() => {
            if (session?.user) {
              navigate(PROTECTED_ROUTES.SETTINGS);
              return;
            }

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
          headerTitle="Invalid set password link"
          headerLabel="This set password link is invalid or has expired."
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
        headerTitle="Set your password"
        headerLabel="Create a password to enable email sign-in for your account."
      >
        <form className="space-y-5" onSubmit={form.handleSubmit(handleSetPassword)}>
          <FieldGroup className="gap-5">
            <Field data-invalid={Boolean(form.formState.errors.password)} className="gap-2">
              <FieldLabel htmlFor="set-password">New password</FieldLabel>
              <FieldContent className="gap-2">
                <Input
                  id="set-password"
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
            {isSubmitting && <Spinner />} Set password
          </Button>
        </form>
      </CardWrapper>
    </div>
  );
};

export default SetPasswordPage;
