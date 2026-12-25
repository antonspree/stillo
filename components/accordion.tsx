"use client"

import * as React from "react"
import { Accordion as Primitive } from "radix-ui"
import { ChevronDownIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type AccordionProps = React.ComponentProps<typeof Primitive.Root> & {
  /** card has a frame, plain sits directly on the page. */
  frame?: "card" | "plain"
}

/** type="single" collapsible keeps one part open, type="multiple" any number. */
function Accordion({ frame = "card", className, ...props }: AccordionProps) {
  return (
    <Primitive.Root
      data-slot="accordion"
      data-frame={frame}
      className={cn(
        "group/accordion divide-y divide-border",
        frame === "card" && "overflow-hidden border border-border bg-card text-card-foreground squircle-lg",
        className
      )}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item data-slot="accordion-item" className={cn("group/item", className)} {...props} />
}

type AccordionTriggerProps = React.ComponentProps<typeof Primitive.Trigger> & {
  icon?: React.ReactNode
  /** On the right, before the arrow: a count or a Badge. */
  meta?: React.ReactNode
}

function AccordionTrigger({ icon, meta, className, children, ...props }: AccordionTriggerProps) {
  return (
    <Primitive.Header asChild>
      <div>
        <Primitive.Trigger
          data-slot="accordion-trigger"
          className={cn(
            "flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left font-strong outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:text-subtle-foreground",
            "group-data-[frame=plain]/accordion:rounded-md group-data-[frame=plain]/accordion:px-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-subtle-foreground",
            className
          )}
          {...props}
        >
          {icon}
          <span className="min-w-0 flex-1">{children}</span>
          {meta ? <span className="shrink-0 text-sm font-normal text-subtle-foreground">{meta}</span> : null}
          <ChevronDownIcon className="transition-transform group-data-[state=open]/item:rotate-180" />
        </Primitive.Trigger>
      </div>
    </Primitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content data-slot="accordion-content" className="overflow-hidden data-[state=closed]:animate-fold data-[state=open]:animate-unfold" {...props}>
      <div className={cn("px-4 pt-1 pb-4 text-muted-foreground group-data-[frame=plain]/accordion:px-2", className)}>{children}</div>
    </Primitive.Content>
  )
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }
