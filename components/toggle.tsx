"use client"

import * as React from "react"
import { Toggle as Primitive, ToggleGroup as GroupPrimitive } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "./cn"

const toggleVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm font-strong whitespace-nowrap text-subtle-foreground outline-ring transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-45 data-[state=on]:bg-accent data-[state=on]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: { size: { sm: "h-8 min-w-8 px-2 text-sm", md: "h-10 min-w-10 px-3 text-base" } },
    defaultVariants: { size: "sm" },
  }
)

/** A button that stays pressed, for example bold. The name stays the same in both states. */
function Toggle({ className, size, ...props }: React.ComponentProps<typeof Primitive.Root> & VariantProps<typeof toggleVariants>) {
  return <Primitive.Root data-slot="toggle" className={cn(toggleVariants({ size }), className)} {...props} />
}

/** Several toggles. type="single" keeps one, type="multiple" any number. */
function ToggleGroup({ className, ...props }: React.ComponentProps<typeof GroupPrimitive.Root>) {
  return <GroupPrimitive.Root data-slot="toggle-group" className={cn("inline-flex items-center gap-0.5", className)} {...props} />
}

function ToggleGroupItem({ className, size, ...props }: React.ComponentProps<typeof GroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  return <GroupPrimitive.Item data-slot="toggle-group-item" className={cn(toggleVariants({ size }), className)} {...props} />
}

export { Toggle, ToggleGroup, ToggleGroupItem, toggleVariants }
