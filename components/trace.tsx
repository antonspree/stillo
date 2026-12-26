"use client"

import * as React from "react"
import { CheckIcon, ChevronRightIcon, ExclamationCircleIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible"
import { Spinner } from "./spinner"

type TraceProps = Omit<React.ComponentProps<typeof Collapsible>, "title" | "asChild"> & {
  /** What it is doing, later what came out: "Finished in 11 seconds, 5 steps". */
  title: React.ReactNode
  /** Still working. */
  busy?: boolean
}

/** The steps an assistant takes, folded into one line. For the state of an order use Steps. */
function Trace({ title, busy, defaultOpen, className, children, ...props }: TraceProps) {
  return (
    <Collapsible data-slot="trace" aria-busy={busy} defaultOpen={defaultOpen ?? busy} className={className} {...props}>
      <CollapsibleTrigger className="group/trace inline-flex items-center gap-1.5 rounded-sm text-left text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2">
        <ChevronRightIcon aria-hidden className="size-4 shrink-0 transition-transform group-data-[state=open]/trace:rotate-90" />
        <span className={cn(busy && "animate-pulse motion-reduce:animate-none")}>{title}</span>
      </CollapsibleTrigger>
      <CollapsibleContent><ol className="grid pt-4">{children}</ol></CollapsibleContent>
    </Collapsible>
  )
}

type TraceStepProps = Omit<React.ComponentProps<"li">, "title"> & {
  title: React.ReactNode
  /** complete is for the last step, when the result is there. */
  status?: "done" | "busy" | "error" | "complete"
  /** A solid 16px icon for what was done, for example a magnifying glass. */
  icon?: React.ReactNode
  /** How long it took, for example "2.1 s". */
  time?: React.ReactNode
}

function TraceStep({ title, status = "done", icon, time, className, children, ...props }: TraceStepProps) {
  const mark = status === "busy" ? <Spinner /> : icon ?? (status === "error" ? <ExclamationCircleIcon /> : <CheckIcon />)
  return (
    <li data-slot="trace-step" data-status={status} className={cn("group/step relative grid animate-rise grid-cols-[24px_minmax(0,1fr)] gap-3 pb-[18px] last:pb-0", className)} {...props}>
      <span aria-hidden className="absolute top-7 bottom-1 left-[11.25px] w-[1.5px] rounded-full bg-border group-last/step:hidden" />
      <span aria-hidden className={cn("grid h-6 place-items-center [&_svg]:size-4", { done: "text-subtle-foreground", busy: "text-brand", error: "text-destructive", complete: "text-success" }[status])}>{mark}</span>
      <div className="min-w-0">
        <p>
          <span className={cn(status === "busy" && "font-strong", status === "error" && "text-destructive")}>{title}</span>
          {time ? <span className="ml-2 text-sm whitespace-nowrap text-subtle-foreground tabular-nums">{time}</span> : null}
        </p>
        {children ? <div className="mt-2 text-sm text-muted-foreground">{children}</div> : null}
      </div>
    </li>
  )
}

function TraceSources({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap gap-1.5", className)} {...props} />
}

/** A file or a page that was used. */
function TraceSource({ className, ...props }: React.ComponentProps<"a">) {
  return <a className={cn("inline-flex h-7 max-w-60 items-center gap-1.5 rounded-[9px] bg-card px-2.5 text-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] outline-ring transition-[color,box-shadow] hover:text-foreground hover:shadow-[inset_0_0_0_1px_var(--control)] focus-visible:outline-2 [&_svg]:size-4", className)} {...props} />
}

export { Trace, TraceSource, TraceSources, TraceStep }
