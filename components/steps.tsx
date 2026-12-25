import * as React from "react"
import { CheckIcon, XMarkIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type StepStatus = "done" | "current" | "upcoming" | "error"

/** What happened and what comes next, one below the other. */
function Steps({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="steps" className={cn("grid", className)} {...props} />
}

type StepProps = Omit<React.ComponentProps<"li">, "title"> & {
  title: React.ReactNode
  status?: StepStatus
  /** After the title, for example "2 min ago". */
  time?: React.ReactNode
  description?: React.ReactNode
  /** Replaces the mark, for example with an Avatar in size sm. */
  mark?: React.ReactNode
}

const marks: Record<StepStatus, string> = {
  done: "bg-primary text-primary-foreground",
  current: "bg-card text-brand shadow-[inset_0_0_0_1.5px_var(--brand)]",
  upcoming: "bg-card shadow-[inset_0_0_0_1.5px_var(--input)]",
  error: "bg-destructive text-destructive-foreground",
}

function StepMark({ status = "upcoming", className }: { status?: StepStatus; className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3.5", marks[status], className)}>
      {status === "done" ? <CheckIcon /> : status === "error" ? <XMarkIcon /> : status === "current" ? <span className="size-2 animate-pulse rounded-full bg-current motion-reduce:animate-none" /> : null}
    </span>
  )
}

function Step({ title, status = "done", time, description, mark, className, children, ...props }: StepProps) {
  return (
    <li data-slot="step" data-status={status} aria-current={status === "current" ? "step" : undefined} className={cn("group/step relative grid grid-cols-[24px_minmax(0,1fr)] gap-3 pb-6 last:pb-0", className)} {...props}>
      <span aria-hidden className="absolute top-7 bottom-1 left-[11.25px] w-[1.5px] rounded-full bg-border group-last/step:hidden" />
      <span className="grid h-6 place-items-center">{mark ?? <StepMark status={status} />}</span>
      <div className="min-w-0">
        <p className={cn("min-h-6", status === "upcoming" ? "text-subtle-foreground" : "font-strong")}>
          {title}
          {time ? <span className="ml-2 text-sm font-normal whitespace-nowrap text-subtle-foreground">{time}</span> : null}
          {status === "error" ? <span className="sr-only"> failed</span> : null}
        </p>
        {description ? <p className="text-sm text-subtle-foreground">{description}</p> : null}
        {children ? <div className="mt-2.5">{children}</div> : null}
      </div>
    </li>
  )
}

type StepBarProps = React.ComponentProps<"ol"> & {
  steps: { label: string; status: StepStatus; /** 0 to 100 for the current one. */ progress?: number }[]
}

/** The same steps as a bar, for the top of a page or a form with several pages. */
function StepBar({ steps, className, ...props }: StepBarProps) {
  return (
    <ol data-slot="step-bar" className={cn("flex gap-2", className)} {...props}>
      {steps.map(({ label, status, progress }) => (
        <li key={label} aria-current={status === "current" ? "step" : undefined} className="min-w-0 flex-1">
          <span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-accent">
            <span className={cn("block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none", status === "error" ? "bg-destructive" : status === "done" ? "bg-primary" : "bg-brand")} style={{ width: status === "done" || status === "error" ? "100%" : status === "current" ? `${progress ?? 12}%` : 0 }} />
          </span>
          <span className={cn("mt-2 block truncate text-sm max-sm:sr-only", status === "current" ? "font-strong" : "text-subtle-foreground")}>{label}</span>
        </li>
      ))}
    </ol>
  )
}

export { Step, StepBar, StepMark, Steps, type StepStatus }
