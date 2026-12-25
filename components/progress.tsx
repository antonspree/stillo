"use client"

import * as React from "react"

import { cn } from "./cn"

const tones = {
  neutral: "text-foreground",
  brand: "text-brand",
  success: "text-success",
  warning: "text-chart-2",
  destructive: "text-destructive",
  "chart-1": "text-chart-1",
  "chart-2": "text-chart-2",
  "chart-3": "text-chart-3",
  "chart-4": "text-chart-4",
  "chart-5": "text-chart-5",
}
type ProgressTone = keyof typeof tones
const share = (value: number, max: number) => Math.min(100, Math.max(0, (value / max) * 100 || 0))

type ProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Leave it out while nobody knows how long it takes. */
  value?: number
  max?: number
  tone?: ProgressTone
  size?: "sm" | "md"
  /** Splits the bar into this many parts, for example five goals. */
  steps?: number
  /** Read out by screen readers. */
  label?: string
}

function Progress({ value, max = 100, tone = "neutral", size = "md", steps, label, className, ...props }: ProgressProps) {
  const height = size === "sm" ? "h-1" : "h-2"
  const shared = {
    role: "progressbar",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": steps ?? max,
    "aria-valuenow": value,
    "data-slot": "progress",
    ...props,
  }
  if (steps) {
    return (
      <div {...shared} className={cn("flex w-full gap-1", tones[tone], className)}>
        {Array.from({ length: steps }, (_, index) => <span key={index} className={cn("flex-1 rounded-full transition-colors", height, index < (value ?? 0) ? "bg-current" : "bg-current/15")} />)}
      </div>
    )
  }
  return (
    <div {...shared} className={cn("w-full overflow-hidden rounded-full bg-current/15", height, tones[tone], className)}>
      {value === undefined ? (
        <span className="block h-full w-full animate-shimmer bg-[linear-gradient(90deg,transparent_30%,currentColor_50%,transparent_70%)] bg-size-[300%_100%]" />
      ) : (
        <span className="block h-full rounded-full bg-current transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${share(value, max)}%` }} />
      )}
    </div>
  )
}

type ProgressRingProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  max?: number
  tone?: ProgressTone
  /** Width in pixels. */
  size?: number
  label?: string
  /** Sits in the middle, for example "20%". From 48px up. */
  children?: React.ReactNode
}

function ProgressRing({ value, max = 100, tone = "neutral", size = 56, label, className, children, ...props }: ProgressRingProps) {
  const line = size < 32 ? 3 : Math.max(4, size / 11)
  const radius = (size - line) / 2
  const length = 2 * Math.PI * radius
  return (
    <span role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} data-slot="progress-ring" className={cn("relative inline-grid shrink-0 place-items-center", className)} style={{ width: size, height: size }} {...props}>
      <svg width={size} height={size} fill="none" strokeWidth={line} stroke="currentColor" aria-hidden className={cn("size-full! -rotate-90", tones[tone])}>
        <circle cx={size / 2} cy={size / 2} r={radius} className="opacity-15" />
        {value > 0 ? <circle cx={size / 2} cy={size / 2} r={radius} strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - share(value, max) / 100)} className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none" /> : null}
      </svg>
      {children ? <span className="absolute text-sm font-strong text-foreground tabular-nums">{children}</span> : null}
    </span>
  )
}

type ProgressPart = { label: string; value: number; tone?: ProgressTone }
const order: ProgressTone[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]

type ProgressPartsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** At most five. Put the rest into one part called "Other". */
  parts: ProgressPart[]
  /** The whole. Leave it out when the parts add up to it. */
  total?: number
  /** Name of what is left, for example "Free". Needs total. */
  restLabel?: string
  format?: (value: number, part?: ProgressPart) => React.ReactNode
  /** list puts every part on its own line. */
  legend?: "row" | "list" | "none"
}

/** Shows what a whole is made of, always with names and numbers. */
function ProgressParts({ parts, total, restLabel, format = (value) => value.toLocaleString(), legend = "row", className, ...props }: ProgressPartsProps) {
  const sum = parts.reduce((all, part) => all + part.value, 0)
  const whole = total ?? sum
  const rest = whole - sum
  const rows = parts.map((part, index) => ({ ...part, tone: part.tone ?? order[index % order.length] }))
  const entry = (label: string, value: number, dot: string, part?: ProgressPart) => (
    <li key={label} className={cn("flex items-center gap-2", legend === "list" && "w-full")}>
      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[3px]", dot)} />
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-subtle-foreground tabular-nums", legend === "list" && "ml-auto")}>{format(value, part)}</span>
    </li>
  )
  return (
    <div data-slot="progress-parts" className={cn("grid gap-3", className)} {...props}>
      <div aria-hidden className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
        {rows.map((part) => part.value > 0 ? <span key={part.label} title={part.label} className={cn("h-full min-w-1 bg-current transition-[width] duration-500 motion-reduce:transition-none", tones[part.tone])} style={{ width: `${share(part.value, whole)}%` }} /> : null)}
        {rest > 0 ? <span className="h-full flex-1 bg-accent" /> : null}
      </div>
      <ul className={cn("flex flex-wrap gap-x-6 gap-y-1.5 text-sm", legend === "list" && "grid gap-2", legend === "none" && "sr-only")}>
        {rows.map((part) => entry(part.label, part.value, cn("bg-current", tones[part.tone]), part))}
        {rest > 0 && restLabel ? entry(restLabel, rest, "bg-accent") : null}
      </ul>
    </div>
  )
}

export { Progress, ProgressParts, ProgressRing, type ProgressPart, type ProgressTone }
