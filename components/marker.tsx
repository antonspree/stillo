import * as React from "react"

import { cn } from "./cn"

type MarkerProps = React.ComponentProps<"div"> & {
  /** A solid 16px icon. */
  icon?: React.ReactNode
  /** In the middle with a line on both sides, for something that counts from here on. */
  line?: boolean
  tone?: "neutral" | "destructive"
  /** One short thing to do about it, use MarkerAction. */
  action?: React.ReactNode
}

/** Says what happened between two messages, for example a file that was added. */
function Marker({ icon, line, tone = "neutral", action, className, children, ...props }: MarkerProps) {
  return (
    <div
      data-slot="marker"
      role={tone === "destructive" ? "alert" : undefined}
      className={cn("flex items-center gap-3.5 text-sm", tone === "destructive" ? "text-destructive" : "text-subtle-foreground", line && "before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border", className)}
      {...props}
    >
      <span className="inline-flex min-w-0 gap-[7px] [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0">{icon}<span className="min-w-0">{children}</span></span>
      {action}
    </div>
  )
}

function MarkerAction({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={cn("shrink-0 rounded-sm font-strong text-foreground underline decoration-input underline-offset-4 outline-ring transition-colors hover:decoration-current focus-visible:outline-2", className)} {...props} />
}

export { Marker, MarkerAction }
