import * as React from "react"

import { cn } from "./cn"

/** Give it the size of the content that is loading. Put aria-busy on the parent. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-shimmer rounded-sm bg-[linear-gradient(90deg,var(--muted)_30%,var(--accent)_50%,var(--muted)_70%)] bg-size-[300%_100%]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
