import * as React from "react"

import { cn } from "./cn"

type ButtonGroupProps = React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }

/** Buttons that belong together, for example a main action with a menu next to it. Give it an aria-label. */
function ButtonGroup({ orientation = "horizontal", className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "inline-flex w-fit max-w-full gap-0.5 [&>:focus-visible]:z-10",
        orientation === "horizontal"
          ? "[&>:not(:first-child)]:rounded-l-[4px] [&>:not(:last-child)]:rounded-r-[4px]"
          : "flex-col [&>:not(:first-child)]:rounded-t-[4px] [&>:not(:last-child)]:rounded-b-[4px]",
        className
      )}
      {...props}
    />
  )
}

/** A value between buttons, for example a count. */
function ButtonGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="button-group-text" className={cn("inline-flex h-10 min-w-[52px] items-center justify-center bg-secondary px-3 font-strong tabular-nums squircle-md", className)} {...props} />
}

export { ButtonGroup, ButtonGroupText }
