"use client"

import * as React from "react"
import { Dialog as Primitive } from "radix-ui"
import { CheckIcon } from "@heroicons/react/24/outline"

import { Button } from "./button"
import { cn } from "./cn"
import { DialogClose, overlayStyles, surfaceStyles } from "./dialog"

type DialogSuccessProps = {
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  icon?: React.ReactNode
  title?: string
  description?: string
  /** Leads to the next thing people want to do. */
  actionLabel?: string
  onAction?: () => void
  closeLabel?: string
}

/** The end of something long, for example a payment. For small things use toast. */
export function DialogSuccess({ trigger, open, onOpenChange, icon = <CheckIcon strokeWidth={2} />, title = "Payment received", description = "€4,820 from Café Linde. We sent the receipt to lena@cafe-linde.de.", actionLabel = "Open invoice", onAction, closeLabel = "Close" }: DialogSuccessProps) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <Primitive.Trigger asChild>{trigger}</Primitive.Trigger> : null}
      <Primitive.Portal>
        <Primitive.Overlay className={overlayStyles} />
        <Primitive.Content className={cn(surfaceStyles, "max-w-alert items-center p-6 text-center")}>
          <span className="mb-4 grid size-14 animate-pop place-items-center rounded-full bg-success-subtle text-success [&_svg]:size-7">{icon}</span>
          <Primitive.Title className="text-heading">{title}</Primitive.Title>
          <Primitive.Description className="mt-1.5 text-muted-foreground">{description}</Primitive.Description>
          <div className="mt-6 grid w-full gap-2">
            <DialogClose asChild><Button variant="primary" onClick={onAction}>{actionLabel}</Button></DialogClose>
            <DialogClose asChild><Button>{closeLabel}</Button></DialogClose>
          </div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
