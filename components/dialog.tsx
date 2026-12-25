"use client"

import * as React from "react"
import { Dialog as Primitive } from "radix-ui"
import { XMarkIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"

const overlayStyles = "fixed inset-0 z-50 bg-overlay data-[state=open]:animate-fade data-[state=closed]:animate-leave"

const surfaceStyles =
  "fixed left-1/2 top-[12vh] z-50 flex max-h-[80dvh] w-[calc(100%-32px)] -translate-x-1/2 flex-col overflow-hidden border border-border bg-background shadow-dialog outline-none squircle-xl data-[state=open]:animate-rise data-[state=closed]:animate-leave"

const Dialog = Primitive.Root
const DialogTrigger = Primitive.Trigger
const DialogClose = Primitive.Close

type DialogContentProps = Omit<React.ComponentProps<typeof Primitive.Content>, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  closeLabel?: string
}

/** A short form or decision. For the details of an object use SidePanel. */
function DialogContent({ className, title, description, closeLabel = "Close", children, ...props }: DialogContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={overlayStyles} />
      <Primitive.Content
        className={cn(surfaceStyles, "max-w-dialog", className)}
        {...(description ? {} : { "aria-describedby": undefined })}
        {...props}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-muted py-2.5 pr-3 pl-5">
          <Primitive.Title className="font-semibold">{title}</Primitive.Title>
          <Primitive.Close asChild>
            <Button size="icon-sm" aria-label={closeLabel}>
              <XMarkIcon />
            </Button>
          </Primitive.Close>
        </header>
        {description ? <Primitive.Description className="px-5 pt-5 text-muted-foreground">{description}</Primitive.Description> : null}
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  )
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid gap-4 overflow-y-auto p-5", className)} {...props} />
}

function DialogFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return <footer className={cn("flex shrink-0 items-center justify-end gap-2 border-t border-border bg-card px-5 py-3", className)} {...props} />
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogBody, DialogFooter, overlayStyles, surfaceStyles }
