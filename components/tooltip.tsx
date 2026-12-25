"use client"

import * as React from "react"
import { Tooltip as Primitive } from "radix-ui"

import { cn } from "./cn"

const TooltipProvider = Primitive.Provider
const TooltipTrigger = Primitive.Trigger

/** Names an icon. Works without TooltipProvider, add one to share the delay between many. */
function Tooltip({ delayDuration = 200, ...props }: React.ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Provider delayDuration={delayDuration}>
      <Primitive.Root {...props} />
    </Primitive.Provider>
  )
}

function TooltipContent({ className, sideOffset = 8, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn("z-50 max-w-64 rounded-[8px] bg-primary px-2.5 py-[5px] text-caption font-strong text-balance text-primary-foreground data-[state=closed]:animate-leave data-[state=delayed-open]:animate-fade data-[state=instant-open]:animate-none", className)}
        {...props}
      />
    </Primitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
