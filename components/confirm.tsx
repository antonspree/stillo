"use client"

import * as React from "react"
import { AlertDialog } from "radix-ui"

import { Button } from "./button"
import { cn } from "./cn"
import { overlayStyles, surfaceStyles } from "./dialog"

type ConfirmProps = {
  /** The element that opens the dialog. Leave it out when you control `open`. */
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  icon?: React.ReactNode
  /** A question that names the object: "Delete this order?" */
  title: React.ReactNode
  /** What happens and whether it can be undone. */
  description: React.ReactNode
  /** Names the action: "Delete order", never "OK". */
  confirmLabel: React.ReactNode
  cancelLabel?: React.ReactNode
  destructive?: boolean
  onConfirm: () => void
}

/** Asks before something that cannot be undone. */
function Confirm({ trigger, open, onOpenChange, icon, title, description, confirmLabel, cancelLabel = "Cancel", destructive, onConfirm }: ConfirmProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger> : null}
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlayStyles} />
        <AlertDialog.Content className={cn(surfaceStyles, "max-w-alert gap-2 overflow-y-auto p-5")}>
          {icon ? (
            <span className="mb-1.5 grid size-12 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-[22px]">{icon}</span>
          ) : null}
          <AlertDialog.Title className="text-heading">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-sm text-muted-foreground">{description}</AlertDialog.Description>
          <div className="mt-2.5 grid gap-2">
            <AlertDialog.Action asChild>
              <Button variant={destructive ? "destructive" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
            </AlertDialog.Action>
            <AlertDialog.Cancel asChild>
              <Button>{cancelLabel}</Button>
            </AlertDialog.Cancel>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

export { Confirm, type ConfirmProps }
