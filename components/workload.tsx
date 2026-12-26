"use client"

import * as React from "react"
import { RadioGroup } from "radix-ui"

import { cn } from "./cn"

type WorkloadDay = {
  date: Date
  /** Hours that are taken. */
  planned: number
  /** Hours that are possible. 0 for a day off. */
  capacity: number
}

type WorkloadProps = Omit<React.ComponentProps<typeof RadioGroup.Root>, "value" | "defaultValue" | "onValueChange" | "children"> & {
  days: WorkloadDay[]
  value?: Date
  defaultValue?: Date
  onValueChange?: (day: Date) => void
  language?: string
  labels?: { free?: (hours: number) => string; full?: string; off?: string }
}

const keyOf = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`

/** Shows on which days someone has time, and lets people pick one. */
function Workload({ days, value, defaultValue, onValueChange, language = "en-US", labels, className, ...props }: WorkloadProps) {
  const text = { free: (hours: number) => `${hours.toLocaleString(language)} hours free`, full: "Full", off: "Not available", ...labels }
  const short = new Intl.DateTimeFormat(language, { weekday: "short" }), long = new Intl.DateTimeFormat(language, { weekday: "long", day: "numeric", month: "long" })
  return (
    <RadioGroup.Root
      data-slot="workload"
      orientation="horizontal"
      value={value && keyOf(value)}
      defaultValue={defaultValue && keyOf(defaultValue)}
      onValueChange={(key) => { const day = days.find(({ date }) => keyOf(date) === key); if (day) onValueChange?.(day.date) }}
      className={cn("@container", className)}
      {...props}
    >
      <div className="grid grid-cols-5 gap-x-1.5 gap-y-3.5 @min-[420px]:flex @min-[420px]:gap-2">
        {days.map(({ date, planned, capacity }, index) => {
          const free = Math.max(0, capacity - planned)
          // A little more room where a new week begins.
          const gap = index > 0 && date.getDay() <= days[index - 1].date.getDay()
          return (
            <RadioGroup.Item key={keyOf(date)} value={keyOf(date)} aria-label={`${long.format(date)}, ${capacity === 0 ? text.off : free ? text.free(free) : text.full}`} className={cn("group/day min-w-0 rounded-[12px] text-center text-caption whitespace-nowrap text-subtle-foreground tabular-nums outline-none @min-[420px]:flex-1 data-[state=checked]:font-semibold data-[state=checked]:text-foreground", gap && "@min-[420px]:ml-3.5")}>
              <span className={cn("relative mb-2 block h-14 overflow-hidden rounded-md bg-muted transition-[box-shadow,background-color] group-hover/day:bg-accent group-focus-visible/day:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--ring)] group-data-[state=checked]/day:shadow-[0_0_0_2px_var(--card),0_0_0_3.5px_var(--foreground)] group-data-[state=checked]/day:group-focus-visible/day:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--ring)] @min-[420px]:h-[92px]", capacity === 0 && "bg-[repeating-linear-gradient(135deg,var(--accent)_0_2px,transparent_2px_7px)]")}>
                <span className="absolute inset-x-0 bottom-0 rounded-md bg-control transition-[height] duration-450 ease-[cubic-bezier(0.2,0.9,0.25,1)] group-data-[state=checked]/day:bg-primary motion-reduce:transition-none" style={{ height: capacity ? `${Math.min(100, (planned / capacity) * 100)}%` : 0 }} />
              </span>
              <span className="@min-[420px]:@max-[560px]:hidden">{short.format(date)}</span><span className="hidden @min-[420px]:@max-[560px]:inline">{short.format(date).slice(0, 2)}</span> {date.getDate()}
            </RadioGroup.Item>
          )
        })}
      </div>
    </RadioGroup.Root>
  )
}

export { Workload, type WorkloadDay }
