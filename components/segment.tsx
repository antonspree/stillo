"use client"

import * as React from "react"
import { RadioGroup } from "radix-ui"

import { cn } from "./cn"

/** Switches between two to four views of the same data. */
function Segment({ className, ...props }: React.ComponentProps<typeof RadioGroup.Root>) {
  return (
    <RadioGroup.Root
      orientation="horizontal"
      className={cn("inline-flex gap-0.5 bg-muted p-0.5 squircle-md", className)}
      {...props}
    />
  )
}

function SegmentItem({ className, ...props }: React.ComponentProps<typeof RadioGroup.Item>) {
  return (
    <RadioGroup.Item
      className={cn(
        "inline-flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] px-3.5 text-sm font-strong text-subtle-foreground transition-colors outline-ring hover:text-foreground focus-visible:outline-2 data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-raised dark:data-[state=checked]:bg-accent [&_svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

export { Segment, SegmentItem }
