import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "./cn"

/** Tabs that link to sub pages. Every tab has its own URL. */
function TabNav({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav className={cn("flex gap-5 overflow-x-auto border-b border-border", className)} {...props} />
}

type TabNavLinkProps = React.ComponentProps<"a"> & { active?: boolean; asChild?: boolean }

function TabNavLink({ className, active, asChild, ...props }: TabNavLinkProps) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      aria-current={active ? "page" : undefined}
      className={cn(
        "whitespace-nowrap pb-2.5 text-subtle-foreground transition-colors outline-ring hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:text-foreground aria-[current=page]:shadow-[inset_0_-2px_var(--foreground)]",
        className
      )}
      {...props}
    />
  )
}

export { TabNav, TabNavLink }
