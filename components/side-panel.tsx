"use client"

import * as React from "react"
import { Dialog as Primitive } from "radix-ui"
import { XMarkIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"
import { overlayStyles } from "./dialog"

const SidePanel = Primitive.Root
const SidePanelTrigger = Primitive.Trigger
const SidePanelClose = Primitive.Close

type SidePanelContentProps = Omit<React.ComponentProps<typeof Primitive.Content>, "title"> & {
  title: React.ReactNode
  /** Line below the title, for example a Badge and a number. */
  meta?: React.ReactNode
  /** Small buttons in the bar at the top, for example "Copy link". */
  actions?: React.ReactNode
  closeLabel?: string
}

/** Shows details next to the list. Becomes a bottom sheet on small screens. */
function SidePanelContent({ className, title, meta, actions, closeLabel = "Close", children, ...props }: SidePanelContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={overlayStyles} />
      <Primitive.Content
        aria-describedby={undefined}
        className={cn(
          "fixed inset-y-2 right-2 z-50 flex w-[calc(100%-16px)] max-w-panel flex-col overflow-hidden border border-border bg-background shadow-dialog outline-none squircle-lg data-[state=open]:animate-slide data-[state=closed]:animate-leave max-sm:inset-x-0 max-sm:top-8 max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:data-[state=open]:animate-sheet",
          className
        )}
        {...props}
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-border px-2.5 py-2">
          <Primitive.Close asChild>
            <Button variant="ghost" size="icon-sm" aria-label={closeLabel}>
              <XMarkIcon />
            </Button>
          </Primitive.Close>
          {actions}
        </header>
        <div className="grid content-start gap-3 overflow-y-auto p-5">
          <Primitive.Title className="text-title">{title}</Primitive.Title>
          {meta ? <div className="flex flex-wrap items-center gap-2 text-sm text-subtle-foreground">{meta}</div> : null}
          {children}
        </div>
      </Primitive.Content>
    </Primitive.Portal>
  )
}

/** A titled block inside the panel. */
function SidePanelSection({ title, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title: React.ReactNode }) {
  return (
    <section className={cn("mt-3 grid gap-3", className)} {...props}>
      <h3 className="border-b border-border pb-2 text-sm font-strong text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}

export { SidePanel, SidePanelTrigger, SidePanelClose, SidePanelContent, SidePanelSection }
