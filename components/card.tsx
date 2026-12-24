import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "./cn"

type CardProps = React.ComponentProps<"div"> & {
  /** Adds the hover state. Combine with asChild and a link or button. */
  interactive?: boolean
  asChild?: boolean
}

function Card({ className, interactive, asChild, ...props }: CardProps) {
  const Comp = asChild ? Slot.Root : "div"
  return (
    <Comp
      className={cn(
        "block w-full min-w-0 border border-border bg-card p-4 text-left text-card-foreground squircle-lg",
        interactive &&
          "transition-[border-color,box-shadow] outline-ring hover:border-control hover:shadow-hover focus-visible:outline-2 focus-visible:outline-offset-2",
        className
      )}
      {...props}
    />
  )
}

export { Card, type CardProps }
