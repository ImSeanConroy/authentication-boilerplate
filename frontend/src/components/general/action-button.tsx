"use client"

import { type ComponentProps, type ReactNode, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Spinner } from "../ui/spinner"

export function ActionButton({
  action,
  requireAreYouSure = false,
  areYouSureTitle = "Are you absolutely sure?",
  areYouSureDescription = "This action is permanent and cannot be undone.",
  ...props
}: ComponentProps<typeof Button> & {
  action: () => Promise<{ error: boolean; message?: string }>
  requireAreYouSure?: boolean
  areYouSureTitle?: ReactNode
  areYouSureDescription?: ReactNode
}) {
  const [isLoading, startTransition] = useTransition()
  const { className, ...buttonProps } = props

  function performAction() {
    startTransition(async () => {
      const data = await action()
      if (data.error) {
        toast.error(data.message ?? "Error")
      } else if (data.message) {
        toast.success(data.message)
      }
    })
  }

  if (requireAreYouSure) {
    return (
      <AlertDialog open={isLoading ? true : undefined}>
        <AlertDialogTrigger asChild>
          <Button
            {...buttonProps}
            className={className && className}
          />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{areYouSureTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {areYouSureDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={isLoading} onClick={performAction}>
              {isLoading ? <Spinner /> : "Continue"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  return (
    <Button
      {...buttonProps}
      className={className}
      disabled={buttonProps.disabled ?? isLoading}
      onClick={e => {
        performAction()
        props.onClick?.(e)
      }}
    >
      {isLoading ? <Spinner className="inline-flex items-center gap-2" /> : props.children}
     </Button>
  )
}