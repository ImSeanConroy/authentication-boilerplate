"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth/auth-client";
import { PROTECTED_ROUTES } from "@/routes/common/route-paths";
import { Field, FieldContent, FieldError, FieldGroup } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const backupCodeSchema = z.object({
  code: z.string().min(6, { message: "Enter your backup code" }),
});

type BackupCodeSchema = z.infer<typeof backupCodeSchema>;

const BackupCodeTab = () => {
  const navigate = useNavigate();
  const form = useForm<BackupCodeSchema>({
    resolver: zodResolver(backupCodeSchema),
    defaultValues: { code: "" },
  });

  const submitBackupCode = async (data: BackupCodeSchema) => {
    const result = await authClient.twoFactor.verifyBackupCode({ code: data.code.trim() });

    if (result.error) {
      toast.error(result.error.message || "Failed to verify backup code");
      return;
    }

    toast.success("Two-factor verification successful");
    navigate(PROTECTED_ROUTES.DASHBOARD);
  };

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(submitBackupCode)}>
      <FieldGroup className="gap-5">
        <Controller
          name="code"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldContent className="gap-2">
                <InputOTP
                  id="backup-code"
                  maxLength={11}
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
                    <InputOTPSlot index={6} className="flex-1" />
                    <InputOTPSlot index={7} className="flex-1" />
                    <InputOTPSlot index={8} className="flex-1" />
                    <InputOTPSlot index={9} className="flex-1" />
                    <InputOTPSlot index={10} className="flex-1" />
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

export default BackupCodeTab;