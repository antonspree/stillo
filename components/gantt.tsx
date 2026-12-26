"use client"

import * as React from "react"

import { Avatar } from "./avatar"
import { cn } from "./cn"

type GanttTask = {
  id: string
  title: string
  start: Date
  /** Calendar days, the first one counts. */
  days: number
  /** 0 to 100. */
  progress?: number
  person?: string
  /** Ids of tasks that have to end first. */
  after?: string[]
}
type GanttGoal = { date: Date; title: string }

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const plus = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const gap = (from: Date, to: Date) => Math.round((dayStart(to).getTime() - dayStart(from).getTime()) / 86_400_000)
const HEAD = 58, ROW = 54

/** Moves tasks back until they start after everything they wait for. */
function ganttPush(tasks: GanttTask[]) {
  const next = tasks.map((task) => ({ ...task }))
  for (let round = 0; round < next.length; round++) {
    let calm = true
    for (const task of next) for (const id of task.after ?? []) {
      const before = next.find((other) => other.id === id)
      if (before && before !== task && gap(plus(before.start, before.days), task.start) < 0) { task.start = plus(before.start, before.days); calm = false }
    }
    if (calm) break
  }
  return next
}
/** Days between the end of the last task and a date. Below 0 the plan is late. */
const ganttSlack = (tasks: GanttTask[], goal: Date) => gap(new Date(Math.max(...tasks.map((task) => plus(task.start, task.days).getTime()))), goal)

type GanttProps = Omit<React.ComponentProps<"div">, "children"> & {
  tasks: GanttTask[]
  /** Runs after a move or a new length, with everything that slid along. Leave it out for a fixed plan. */
  onTasksChange?: (tasks: GanttTask[]) => void
  /** A date the plan has to meet. Tasks that end later turn red. */
  goal?: GanttGoal
  /** Width of a day in pixels. */
  dayWidth?: number
  language?: string
  /** For tests and demos. Otherwise today. */
  now?: Date
  labels?: { days?: (count: number) => string; done?: (percent: number) => string; plan?: string }
}

/** Work as bars along the days. Drag a bar to move it, pull its end to change the length. What waits for it slides along. */
function Gantt({ tasks, onTasksChange, goal, dayWidth: px = 25, language = "en-GB", now, labels, className, ...props }: GanttProps) {
  const text = { days: (count: number) => `${count} ${count === 1 ? "day" : "days"}`, done: (percent: number) => `${percent} percent done`, plan: "Plan", ...labels }
  const [draft, setDraft] = React.useState<GanttTask[] | null>(null)
  const [today, setToday] = React.useState<Date | null>(now ?? null)
  const stop = React.useRef<() => void>(undefined)
  React.useEffect(() => { if (!now) setToday(new Date()); return () => stop.current?.() }, [now])
  const shown = draft ?? tasks
  const first = React.useMemo(() => { const day = new Date(Math.min(...tasks.map((task) => dayStart(task.start).getTime()))); return plus(day, -((day.getDay() + 6) % 7)) }, [tasks.length ? Math.min(...tasks.map((task) => task.start.getTime())) : 0]) // eslint-disable-line
  if (!tasks.length) return null
  const end = Math.max(...shown.map((task) => gap(first, task.start) + task.days)), goalAt = goal ? gap(first, goal.date) : null
  const count = Math.max(28, end + 3, goalAt === null ? 0 : goalAt + 4), nowAt = today ? gap(first, today) : -1
  const short = new Intl.DateTimeFormat(language, { day: "numeric", month: "short" }), month = new Intl.DateTimeFormat(language, { month: "long" })
  const span = (task: GanttTask) => short.formatRange(task.start, plus(task.start, task.days - 1))
  const change = (id: string, by: number, longer: boolean) => ganttPush(tasks.map((task) => (task.id !== id ? task : longer ? { ...task, days: Math.max(1, task.days + by) } : { ...task, start: plus(task.start, by) })))

  function grab(event: React.PointerEvent, id: string, longer: boolean) {
    if (event.button || !onTasksChange) return
    event.stopPropagation()
    const { clientX: x, pointerId } = event
    let next: GanttTask[] | null = null, last = 0
    const move = (to: PointerEvent) => {
      const by = Math.round((to.clientX - x) / px)
      if (to.pointerId !== pointerId || by === last) return
      last = by
      next = change(id, by, longer)
      setDraft(next)
    }
    const clear = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", done); removeEventListener("pointercancel", clear); setDraft(null) }
    const done = () => { clear(); if (next && last) onTasksChange(next) }
    stop.current = clear
    addEventListener("pointermove", move)
    addEventListener("pointerup", done)
    addEventListener("pointercancel", clear)
  }

  const place = new Map(shown.map((task, index) => [task.id, { from: gap(first, task.start), to: gap(first, task.start) + task.days, top: HEAD + index * ROW + 10 }]))
  let wires = "", tips = ""
  for (const task of shown) for (const id of task.after ?? []) {
    const a = place.get(id), b = place.get(task.id)
    if (!a || !b) continue
    const x1 = a.to * px - 10, x2 = b.from * px + 10, down = b.top > a.top, y1 = a.top + (down ? 34 : 0), y2 = b.top + (down ? -5 : 39), turn = x2 > x1 ? y1 + (down ? 6 : -6) : y2 + (down ? -8 : 8)
    wires += `M${x1} ${y1}V${turn}H${x2}V${y2}`
    tips += `M${x2 - 4} ${y2 + (down ? -1 : 1)}h8l-4 ${down ? 5 : -5}z`
  }

  return (
    <div data-slot="gantt" className={cn("grid grid-cols-[clamp(150px,24%,248px)_minmax(0,1fr)] overflow-hidden", className)} {...props}>
      <div style={{ paddingTop: HEAD }}>
        {shown.map((task) => (
          <div key={task.id} className="flex items-center gap-2.5 border-t border-border pr-3.5 pl-5 max-sm:pr-2.5 max-sm:pl-3.5" style={{ height: ROW }}>
            <span className="min-w-0 flex-1"><span className="block truncate leading-5 font-strong">{task.title}</span><span className="block truncate text-caption text-subtle-foreground tabular-nums">{span(task)}</span></span>
            {task.person ? <Avatar name={task.person} size="sm" className="max-sm:hidden" /> : null}
          </div>
        ))}
      </div>
      <div role="group" aria-label={text.plan} className="overflow-x-auto border-l border-border">
        <div className="relative min-w-full" style={{ width: count * px, height: HEAD + shown.length * ROW }}>
          {Array.from({ length: count }, (_, index) => {
            const date = plus(first, index), off = date.getDay() % 6 === 0, isNow = index === nowAt
            return (
              <div key={index} aria-hidden className={cn("absolute inset-y-0", off && "bg-muted")} style={{ left: index * px, width: px }}>
                {index === 0 || date.getDate() === 1 ? <span className="absolute top-2 left-2 text-caption font-strong whitespace-nowrap text-muted-foreground">{month.format(date)}</span> : null}
                {px > 30 || isNow || date.getDay() === 1 || date.getDay() === 4 ? <span className={cn("absolute top-[30px] left-1/2 -translate-x-1/2 rounded-[7px] px-1.5 py-px text-caption text-subtle-foreground tabular-nums", isNow && "z-1 bg-primary font-semibold text-primary-foreground")}>{date.getDate()}</span> : null}
              </div>
            )
          })}
          {shown.map((task, index) => <div key={task.id} aria-hidden className="absolute inset-x-0 h-px bg-border" style={{ top: HEAD + index * ROW }} />)}
          {nowAt >= 0 && nowAt < count ? <div aria-hidden className="absolute bottom-0 w-[1.5px] bg-foreground/35" style={{ left: (nowAt + 0.5) * px - 0.75, top: 52 }} /> : null}
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full"><path d={wires} fill="none" stroke="var(--control)" strokeWidth="1.5" strokeLinejoin="round" /><path d={tips} fill="var(--control)" /></svg>
          {shown.map((task) => {
            const { from, to, top } = place.get(task.id)!, width = task.days * px - 2, progress = task.progress ?? 0, late = goalAt !== null && to > goalAt
            const Bar = onTasksChange ? "button" : "div"
            return (
              <Bar
                key={task.id}
                {...(onTasksChange ? { type: "button" as const } : { role: "img" })}
                aria-label={`${task.title}, ${span(task)}, ${text.done(progress)}`}
                onPointerDown={(event: React.PointerEvent) => grab(event, task.id, false)}
                onKeyDown={(event: React.KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (by && onTasksChange) { event.preventDefault(); onTasksChange(change(task.id, by, event.shiftKey)) } }}
                className={cn(
                  "group/bar absolute flex h-[34px] items-center rounded-md px-3 text-left text-sm font-strong whitespace-nowrap outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-2",
                  onTasksChange && "cursor-grab touch-none transition-shadow hover:shadow-popover active:cursor-grabbing",
                  late ? "bg-destructive-subtle text-destructive shadow-[inset_0_0_0_1px_var(--destructive)]" : progress >= 100 ? "bg-secondary text-subtle-foreground" : progress > 0 ? "bg-[color-mix(in_oklab,var(--brand)_16%,var(--card))]" : "bg-card shadow-[inset_0_0_0_1px_var(--input)]"
                )}
                style={{ left: from * px + 1, top, width }}
              >
                {progress > 0 && progress < 100 ? <span aria-hidden className="absolute inset-y-0 left-0 rounded-md bg-brand/22" style={{ width: `${progress}%` }} /> : null}
                {width > 70 ? <span aria-hidden className="relative">{text.days(task.days)}</span> : null}
                {onTasksChange ? <span aria-hidden onPointerDown={(event) => grab(event, task.id, true)} className="absolute inset-y-0 right-0 grid w-3.5 cursor-ew-resize place-items-center"><span className="h-3.5 w-[3px] rounded-full bg-current opacity-0 transition-opacity group-hover/bar:opacity-45 group-focus-visible/bar:opacity-45" /></span> : null}
              </Bar>
            )
          })}
          {goal && goalAt !== null ? <div className="absolute flex items-center gap-2.5" style={{ left: goalAt * px - 7, top: HEAD + Math.max(0, shown.length - 2) * ROW + 17 }}><span aria-hidden className="size-[15px] rotate-45 rounded-[4px] bg-foreground" /><span className="text-sm font-strong whitespace-nowrap">{goal.title}</span></div> : null}
        </div>
      </div>
    </div>
  )
}

export { Gantt, ganttPush, ganttSlack }
export type { GanttGoal, GanttProps, GanttTask }
