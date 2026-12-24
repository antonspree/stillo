import * as React from "react"

import { cn } from "./cn"

function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol className={cn("grid gap-5", className)} {...props} />
}

type TimelineGroupProps = Omit<React.ComponentProps<"li">, "title"> & {
  /** Usually the date. */
  title: React.ReactNode
  /** Usually the weekday. */
  subtitle?: React.ReactNode
}

function TimelineGroup({ title, subtitle, className, children, ...props }: TimelineGroupProps) {
  return (
    <li className={cn("group/day grid grid-cols-[104px_20px_minmax(0,1fr)] max-sm:grid-cols-[20px_minmax(0,1fr)]", className)} {...props}>
      <div className="max-sm:col-start-2 max-sm:row-start-1 max-sm:mb-2 max-sm:flex max-sm:gap-1.5">
        <h2 className="font-strong">{title}</h2>
        {subtitle ? <p className="text-subtle-foreground">{subtitle}</p> : null}
      </div>
      <div className="relative max-sm:col-start-1 max-sm:row-span-2 max-sm:row-start-1" aria-hidden>
        <span className="absolute top-2 left-0.5 size-[9px] rounded-full bg-control" />
        <span className="absolute top-6 -bottom-[22px] left-1.5 border-l-[1.5px] border-dashed border-border group-last/day:bottom-0" />
      </div>
      <div className="grid min-w-0 gap-3 max-sm:col-start-2">{children}</div>
    </li>
  )
}

export { Timeline, TimelineGroup }
