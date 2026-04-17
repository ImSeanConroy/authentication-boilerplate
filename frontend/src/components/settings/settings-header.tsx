import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

interface SettingsHeaderProps {
  title: string
  description: string
}

const SettingsHeader = ({ title, description }: SettingsHeaderProps) => {
  return (
    <>
      <Separator className="bg-muted-foreground/40" />
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Label>{title}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
    </>
  )
}

export default SettingsHeader
