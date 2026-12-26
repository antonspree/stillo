"use client"

import * as React from "react"
import { HoverCard as Primitive } from "radix-ui"

import { cn } from "./cn"
import { menuSurfaceStyles } from "./menu"

/** A look at what is behind a link, without going there. Touch screens open the link right away. */
function HoverCard({ openDelay = 350, closeDelay = 200, ...props }: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root openDelay={openDelay} closeDelay={closeDelay} {...props} />
}

/** The link itself. With asChild it takes over your own link. */
function HoverCardTrigger({ className, asChild, ...props }: React.ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger asChild={asChild} className={cn(!asChild && "rounded-sm text-brand underline decoration-brand/35 underline-offset-4 outline-ring transition-colors hover:decoration-current focus-visible:outline-2", className)} {...props} />
}

function HoverCardContent({ className, align = "start", ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content data-slot="hover-card-content" align={align} sideOffset={8} collisionPadding={8} className={cn(menuSurfaceStyles, "w-[300px] max-w-[calc(100vw-16px)] p-[18px] squircle-lg", className)} {...props} />
    </Primitive.Portal>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
