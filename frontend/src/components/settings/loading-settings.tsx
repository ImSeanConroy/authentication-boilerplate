import { Card, CardContent } from "../ui/card"

interface LoadingSettingsProps {
  message?: string
}

const LoadingSettings = ({ message = "Loading..." }: LoadingSettingsProps) => {
  return (
    <Card>
      <CardContent className="py-8 text-center text-sm text-muted-foreground">
        {message}
      </CardContent>
    </Card>
  )
}

export default LoadingSettings
