"use client"

import * as React from "react"
import { Popover as Primitive } from "radix-ui"

import { cn } from "./cn"
import { menuSurfaceStyles } from "./menu"

const Popover = Primitive.Root
const PopoverTrigger = Primitive.Trigger
const PopoverAnchor = Primitive.Anchor
const PopoverClose = Primitive.Close

function PopoverContent({ className, align = "start", ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={6}
        collisionPadding={8}
        className={cn(menuSurfaceStyles, "max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-16px)] overflow-y-auto p-4 squircle-lg", className)}
        {...props}
      />
    </Primitive.Portal>
  )
}

export { Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger }
