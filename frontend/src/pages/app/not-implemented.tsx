import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyContent,
} from "@/components/ui/empty"
import { Wrench } from "lucide-react"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"

const NotImplemented = () => {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-3 sm:p-4 md:p-6">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Wrench />
          </EmptyMedia>
          <EmptyTitle>This feature is not implemented yet</EmptyTitle>
          <EmptyDescription>
            This feature hasn't been built yet. Check back soon.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to={PROTECTED_ROUTES.DASHBOARD}>Back to Dashboard</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}

export default NotImplemented
