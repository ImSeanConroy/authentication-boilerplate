"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { PROTECTED_ROUTES } from "@/routes/common/route-paths";
import { useNavigate } from "react-router-dom";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const totpSchema = z.object({
  code: z
    .string()
    .length(6, { message: "Enter the 6-digit authenticator code" })
    .regex(/^\d+$/, { message: "Only numbers are allowed" }),
});

type TotpSchema = z.infer<typeof totpSchema>;

const TotpForm = () => {
  const navigate = useNavigate();
  const form = useForm<TotpSchema>({
    resolver: zodResolver(totpSchema),
    defaultValues: { code: "" },
  });

  const submitTotp = async (data: TotpSchema) => {
    const result = await authClient.twoFactor.verifyTotp({ code: data.code });

    if (result.error) {
      toast.error(result.error.message || "Failed to verify authenticator code");
      return;
    }

    navigate(PROTECTED_ROUTES.DASHBOARD);
  };

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(submitTotp)}>
      <FieldGroup className="gap-5">
        <Controller
          name="code"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="totp-code">Code</FieldLabel>
              <FieldContent className="gap-2">
                <InputOTP
                  id="totp-code"
                  maxLength={6}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={form.formState.isSubmitting}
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
                {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? <Spinner /> : null}
        Verify
      </Button>
    </form>
  );
};

export default TotpForm;