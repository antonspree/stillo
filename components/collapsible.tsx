"use client"

import * as React from "react"
import { Collapsible as Primitive } from "radix-ui"

import { cn } from "./cn"

const Collapsible = Primitive.Root
const CollapsibleTrigger = Primitive.Trigger

/** Unfolds with a short movement. Put padding on a child, not here. */
function CollapsibleContent({ className, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content
      data-slot="collapsible-content"
      className={cn("overflow-hidden data-[state=closed]:animate-fold data-[state=open]:animate-unfold", className)}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }
