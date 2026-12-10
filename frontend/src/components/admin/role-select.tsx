import { USER_ROLES, type UserRole } from "@/lib/auth/admin"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const RoleSelect = ({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string
  value: UserRole
  onChange: (role: UserRole) => void
  disabled?: boolean
}) => (
  <Select
    value={value}
    onValueChange={(v) => onChange(v as UserRole)}
    disabled={disabled}
  >
    <SelectTrigger id={id} className="w-full">
      <SelectValue />
    </SelectTrigger>
    <SelectContent className="dark">
      {USER_ROLES.map((role) => (
        <SelectItem key={role} value={role} className="capitalize">
          {role}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)

export default RoleSelect
