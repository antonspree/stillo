import * as React from "react"

import { cn } from "./cn"

type SeparatorProps = React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
  /** A word in the middle of the line, for example "or". */
  children?: React.ReactNode
}

function Separator({ orientation = "horizontal", className, children, ...props }: SeparatorProps) {
  if (children) {
    return (
      <div className={cn("flex items-center gap-3 text-caption text-subtle-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border", className)} {...props}>
        {children}
      </div>
    )
  }
  return <div role="separator" aria-orientation={orientation} className={cn("shrink-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch", className)} {...props} />
}

export { Separator }
