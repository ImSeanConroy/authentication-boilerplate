import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

import { useModal } from "@/context/modal-context"
import { useState } from "react"
import { authClient } from "@/lib/auth/auth-client"

import { Button } from "@/components/ui/button"
import { AspectRatio } from "../ui/aspect-ratio"

type Step = {
  title: string
  description: string
  image: string
}

const steps: Step[] = [
  {
    title: "Welcome to your workspace",
    description:
      "Everything you need to manage your workflow lives here. From tasks to insights, it’s all in one place—no more switching between tools.",
    image: "/images/onboarding-1.png",
  },
  {
    title: "Stay on top of your progress",
    description:
      "Track what matters with real-time updates and clear visual feedback. Know exactly where you stand at any moment.",
    image: "/images/onboarding-2.png",
  },
  {
    title: "Built with security in mind",
    description:
      "Your data is protected with industry-standard security practices, so you can focus on your work with confidence.",
    image: "/images/onboarding-3.png",
  },
  {
    title: "Ready to get started?",
    description:
      "You’re all set. Jump in and start exploring—everything is designed to help you move faster and stay organised.",
    image: "/images/onboarding-4.png",
  },
]

const OnboardingModal = () => {
  const [stepIndex, setStepIndex] = useState(0)

  const { isOpen, onClose, type } = useModal()
  const isModalOpen = isOpen && type === "onboarding"

  const isLastStep = stepIndex === steps.length - 1

  const next = async () => {
    if (!isLastStep) {
      setStepIndex((prev) => prev + 1)
    } else {
      await authClient.updateUser({ onboarded: true } as Parameters<typeof authClient.updateUser>[0])
      onClose()
    }
  }

  const prev = () => {
    if (stepIndex > 0) setStepIndex((prev) => prev - 1)
  }

  const skip = () => {
    setStepIndex(steps.length - 1)
  }

  const step = steps[stepIndex]

  return (
    <Dialog open={isModalOpen} onOpenChange={onClose}>
      <DialogContent className="dark sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg">{step.title}</DialogTitle>
          <DialogDescription>{step.description}</DialogDescription>
        </DialogHeader>

        <div>
          <AspectRatio
            ratio={12 / 10}
            className="mx-auto w-full max-w-md rounded-lg bg-muted-foreground"
          >
            <img
              src={step.image}
              alt={step.title}
              className="h-full w-full rounded-lg object-contain"
            />
          </AspectRatio>
        </div>

        <DialogFooter>
          <div className="flex w-full items-center justify-between gap-2">
            <Button variant="ghost" onClick={skip}>
              Skip
            </Button>

            <div className="flex gap-2">
              {stepIndex > 0 && (
                <Button variant="secondary" onClick={prev}>
                  Back
                </Button>
              )}

              <Button onClick={next}>
                {isLastStep ? "Get Started" : "Next"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default OnboardingModal
