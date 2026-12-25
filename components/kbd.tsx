import * as React from "react"

import { cn } from "./cn"

/** One key. Put several next to each other for a shortcut. */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn("inline-grid h-5 min-w-5 place-items-center rounded-[5px] bg-muted px-1 font-sans text-[11px] leading-none font-medium text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]", className)}
      {...props}
    />
  )
}

/** The keys of one shortcut: <KbdGroup keys={["⌘", "K"]} /> */
function KbdGroup({ keys, className, ...props }: React.ComponentProps<"span"> & { keys: string[] }) {
  return <span className={cn("inline-flex gap-0.5", className)} {...props}>{keys.map((key) => <Kbd key={key}>{key}</Kbd>)}</span>
}

export { Kbd, KbdGroup }
