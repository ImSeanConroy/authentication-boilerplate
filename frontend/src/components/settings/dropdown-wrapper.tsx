import { useState } from "react"
import { Button } from "@/components/ui/button"

interface DropdownWrapperProps {
  title: string
  description?: string
  toggleButtonText?: { open: string; closed: string }
  children: React.ReactNode
  isOpen?: boolean
}

const DropdownWrapper = ({
  title,
  description,
  toggleButtonText = { open: "Hide", closed: "Edit" },
  isOpen = false,
  children,
}: DropdownWrapperProps) => {
  const [open, setOpen] = useState(isOpen)

  return (
    <div className="space-y-3 rounded-lg border border-muted-foreground/40 p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-medium">
            {title}
          </p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? toggleButtonText.open : toggleButtonText.closed}
        </Button>
      </div>
      {open && <div className="space-y-3 pt-2">{children}</div>}
    </div>
  )
}

export default DropdownWrapper
