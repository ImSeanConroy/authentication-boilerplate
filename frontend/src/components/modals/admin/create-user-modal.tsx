import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"

import { MIN_PASSWORD_LENGTH, USER_ROLES } from "@/lib/auth/admin"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Spinner } from "@/components/ui/spinner"
import RoleSelect from "@/components/admin/role-select"
import { useModal } from "@/context/modal-context"
import { useCreateUser } from "@/hooks/queries/use-admin-queries"

const createUserSchema = z.object({
  name: z.string().trim().min(1, { message: "Name is required" }).max(100),
  email: z.email({ message: "Enter a valid email" }),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, {
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    }),
  role: z.enum(USER_ROLES),
  emailVerified: z.boolean(),
})

type CreateUserValues = z.infer<typeof createUserSchema>

const CreateUserModal = () => {
  const { isOpen, onClose, type } = useModal()
  const isModalOpen = isOpen && type === "createUser"
  const createUser = useCreateUser()
  const form = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "user",
      emailVerified: true,
    },
  })
  const { isSubmitting } = form.formState

  const handleClose = () => {
    form.reset()
    onClose()
  }

  const onSubmit = async (values: CreateUserValues) => {
    try {
      await createUser.mutateAsync(values)
      handleClose()
    } catch {
      // Error toast is shown by the query client.
    }
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="dark sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add user</DialogTitle>
          <DialogDescription>
            Create a new account with an email and password.
          </DialogDescription>
        </DialogHeader>
        <form
          id="form-admin-create-user"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup className="gap-4">
            {(["name", "email", "password"] as const).map((name) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel
                      htmlFor={`admin-create-${name}`}
                      className="capitalize"
                    >
                      {name}
                    </FieldLabel>
                    <FieldContent className="gap-2">
                      <Input
                        {...field}
                        id={`admin-create-${name}`}
                        type={
                          name === "password"
                            ? "password"
                            : name === "email"
                              ? "email"
                              : "text"
                        }
                        autoComplete={name === "password" ? "new-password" : "off"}
                        aria-invalid={fieldState.invalid}
                        disabled={isSubmitting}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />
            ))}
            <Controller
              name="role"
              control={form.control}
              render={({ field }) => (
                <Field className="gap-2">
                  <FieldLabel htmlFor="admin-create-role">Role</FieldLabel>
                  <RoleSelect
                    id="admin-create-role"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                  />
                </Field>
              )}
            />
            <Controller
              name="emailVerified"
              control={form.control}
              render={({ field }) => (
                <Field orientation="horizontal" className="gap-2">
                  <Checkbox
                    id="admin-create-verified"
                    checked={field.value}
                    onCheckedChange={(c) => field.onChange(c === true)}
                    disabled={isSubmitting}
                  />
                  <FieldContent>
                    <FieldLabel htmlFor="admin-create-verified">
                      Mark email as verified
                    </FieldLabel>
                    <FieldDescription>
                      Unverified users must confirm their email before signing
                      in.
                    </FieldDescription>
                  </FieldContent>
                </Field>
              )}
            />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="form-admin-create-user"
            disabled={isSubmitting}
          >
            {isSubmitting && <Spinner />} Create user
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CreateUserModal
