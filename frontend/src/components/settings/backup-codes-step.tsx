"use client"

import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface BackupCodesStepProps {
  codes: string[]
  onDone: () => void
}

const BackupCodesStep = ({ codes, onDone }: BackupCodesStepProps) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codes.join("\n"))
      toast.success("Backup codes copied to clipboard")
    } catch {
      toast.error("Failed to copy — please copy manually")
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-md border border-muted-foreground/40 p-4">
        <p className="text-sm font-medium">Save your backup codes</p>
        <p className="text-sm text-muted-foreground">
          Store these in a safe place. Each code can only be used once if you
          lose access to your authenticator app.
        </p>
        <div
          className="grid grid-cols-2 gap-2 rounded-md bg-muted p-3 font-mono text-sm"
          aria-label="Backup codes"
        >
          {codes.map((code) => (
            <span key={code}>{code}</span>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full"
          onClick={handleCopy}
        >
          Copy all codes
        </Button>
      </div>

      <Button type="button" className="w-full" onClick={onDone}>
        Done
      </Button>
    </div>
  )
}

export default BackupCodesStep