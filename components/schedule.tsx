"use client"

import * as React from "react"
import { Popover } from "radix-ui"

import { cn } from "./cn"
import { menuSurfaceStyles } from "./menu"

type ScheduleView = "day" | "week" | "month"

type ScheduleEvent = {
  id: string
  title: string
  start: Date
  end: Date
  /** The id of its group, gives the color. */
  group?: string
  /** Sits above the hours. end is then the last day. */
  allDay?: boolean
}

/** For example a person or a room. */
type ScheduleGroup = { id: string; name: string; color?: "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" }

const palette = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const
const HOUR = 52
/** Times snap to this many minutes. */
const SNAP = 15

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, date.getHours(), date.getMinutes())
const sameDay = (one: Date, two: Date) => dayStart(one).getTime() === dayStart(two).getTime()
/** The hour on the clock, 9:30 is 9.5. Does not trip over summer time. */
const hourOf = (date: Date) => date.getHours() + date.getMinutes() / 60
const atHour = (day: Date, hour: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, Math.round(hour * 60))
const dayGap = (from: Date, to: Date) => Math.round((dayStart(to).getTime() - dayStart(from).getTime()) / 86_400_000)

/** The days a view shows. Use it for the title and to load events. */
function scheduleDays(date: Date, view: ScheduleView, weekStartsOn: 0 | 1 = 1) {
  if (view === "day") return [dayStart(date)]
  const first = view === "month" ? new Date(date.getFullYear(), date.getMonth(), 1) : dayStart(date)
  const from = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7))
  if (view === "week") return Array.from({ length: 7 }, (_, index) => addDays(from, index))
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  return Array.from({ length: Math.ceil((dayGap(from, last) + 1) / 7) * 7 }, (_, index) => addDays(from, index))
}

/** One step back or forward from a date. */
function scheduleStep(date: Date, view: ScheduleView, by: 1 | -1) {
  if (view !== "month") return addDays(date, view === "week" ? by * 7 : by)
  const last = new Date(date.getFullYear(), date.getMonth() + by + 1, 0).getDate()
  return new Date(date.getFullYear(), date.getMonth() + by, Math.min(date.getDate(), last))
}

/** "11 – 17 January 2027", "13 January 2027" or "January 2027" in the given language. */
function scheduleTitle(date: Date, view: ScheduleView, language = "en-US", weekStartsOn: 0 | 1 = 1) {
  if (view === "month") return new Intl.DateTimeFormat(language, { month: "long", year: "numeric" }).format(date)
  const days = scheduleDays(date, view, weekStartsOn)
  return new Intl.DateTimeFormat(language, { day: "numeric", month: "long", year: "numeric" }).formatRange(days[0], days[days.length - 1])
}

type Slot = { event: ScheduleEvent; from: number; to: number; lane: number; lanes: number }

/** Puts events that overlap next to each other. */
function layout(events: { event: ScheduleEvent; from: number; to: number }[]) {
  const done: Slot[] = []
  let cluster: Omit<Slot, "lanes">[] = [], end = 0
  const flush = () => { const lanes = Math.max(0, ...cluster.map((slot) => slot.lane)) + 1; done.push(...cluster.map((slot) => ({ ...slot, lanes }))); cluster = [] }
  for (const slot of [...events].sort((a, b) => a.from - b.from || b.to - a.to)) {
    if (cluster.length && slot.from >= end) flush()
    let lane = 0
    while (cluster.some((other) => other.lane === lane && other.to > slot.from)) lane++
    end = cluster.length ? Math.max(end, slot.to) : slot.to
    cluster.push({ ...slot, lane })
  }
  if (cluster.length) flush()
  return done
}

type ScheduleProps = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  events: ScheduleEvent[]
  groups?: ScheduleGroup[]
  /** Any day in the week or month that shows. */
  date: Date
  view?: ScheduleView
  /** First and last hour. Earlier or later events make more room by themselves. */
  hours?: [number, number]
  weekStartsOn?: 0 | 1
  language?: string
  /** Runs when an event was moved or made longer. Leave it out for a read-only calendar. */
  onEventChange?: (event: ScheduleEvent) => void
  /** A click on a free place. Return the id of the new event to open it. */
  onCreate?: (start: Date, end: Date) => string | void
  /** A click on a day in the month. */
  onDaySelect?: (day: Date) => void
  /** What opens next to an event, for example a small form. */
  renderDetails?: (event: ScheduleEvent, close: () => void) => React.ReactNode
  /** The event that is open. Leave both out and Schedule keeps track itself. */
  openId?: string | null
  onOpenChange?: (id: string | null) => void
  /** For tests and demos. Otherwise the clock of the device. */
  now?: Date
  labels?: { more?: (count: number) => string; untitled?: string; moved?: (title: string, time: string) => string }
}

/** Events of a team by day, week or month. Drag to move, pull the lower edge to change the length. */
function Schedule({ events, groups = [], date, view = "week", hours = [7, 18], weekStartsOn = 1, language = "en-US", onEventChange, onCreate, onDaySelect, renderDetails, openId, onOpenChange, now: fixedNow, labels, className, ...props }: ScheduleProps) {
  const text = { more: (count: number) => `${count} more`, untitled: "New event", moved: (title: string, time: string) => `${title}, ${time}`, ...labels }
  const [inside, setInside] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState<ScheduleEvent | null>(null)
  const [said, setSaid] = React.useState("")
  const [clock, setClock] = React.useState<Date | null>(fixedNow ?? null)
  const grid = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)
  const dragged = React.useRef(false)
  const wasOpen = React.useRef(false)
  const refocus = React.useRef<string | null>(null)
  const open = openId === undefined ? inside : openId
  const setOpen = (id: string | null) => { setInside(id); onOpenChange?.(id) }

  // The time is only known on the device, so it starts empty.
  React.useEffect(() => {
    if (fixedNow) return
    setClock(new Date())
    const timer = setInterval(() => setClock(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [fixedNow])
  // A finger scrolls the page until an event was held for a moment.
  React.useEffect(() => {
    const box = grid.current
    if (!box) return
    const hold = (event: TouchEvent) => { if (dragging.current && event.cancelable) event.preventDefault() }
    box.addEventListener("touchmove", hold, { passive: false })
    return () => box.removeEventListener("touchmove", hold)
  }, [view])

  // An event that moves to another day is a new element there. Take the focus along.
  React.useEffect(() => {
    if (!refocus.current) return
    grid.current?.querySelector<HTMLElement>(`[data-event="${CSS.escape(refocus.current)}"]`)?.focus()
    refocus.current = null
  }, [events])

  const format = React.useMemo(() => ({
    hour: new Intl.DateTimeFormat(language, new Intl.DateTimeFormat(language, { hour: "numeric" }).resolvedOptions().hour12 ? { hour: "numeric" } : { hour: "numeric", minute: "2-digit" }),
    time: new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }),
    weekday: new Intl.DateTimeFormat(language, { weekday: "short" }),
    longWeekday: new Intl.DateTimeFormat(language, { weekday: "long" }),
    full: new Intl.DateTimeFormat(language, { weekday: "long", day: "numeric", month: "long" }),
  }), [language])
  const span = (event: ScheduleEvent) => event.allDay ? "" : format.time.formatRange(event.start, event.end)
  const color = (event: ScheduleEvent) => { const index = groups.findIndex((group) => group.id === event.group); return `var(--${groups[index]?.color ?? palette[Math.max(0, index) % palette.length]})` }
  const paint = (event: ScheduleEvent) => ({ "--event": color(event) }) as React.CSSProperties
  const nameOf = (event: ScheduleEvent) => event.title || text.untitled
  const say = (event: ScheduleEvent) => [nameOf(event), groups.find((group) => group.id === event.group)?.name, format.full.format(event.start), span(event)].filter(Boolean).join(", ")

  const days = scheduleDays(date, view, weekStartsOn)
  const shown = draft ? events.map((event) => (event.id === draft.id ? draft : event)) : events
  const dated = (day: Date) => shown.filter((event) => event.allDay ? dayStart(event.start) <= day && dayStart(event.end) >= day : event.start < addDays(day, 1) && event.end > day)

  if (view === "month") {
    return (
      <div data-slot="schedule" className={cn("overflow-hidden text-foreground", className)} {...props}>
        <div aria-hidden className="grid grid-cols-7 text-sm text-subtle-foreground">{days.slice(0, 7).map((day) => <span key={day.getTime()} className="truncate px-2.5 py-3">{format.weekday.format(day)}</span>)}</div>
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const list = dated(day).sort((a, b) => Number(b.allDay ?? 0) - Number(a.allDay ?? 0) || a.start.getTime() - b.start.getTime())
            const today = clock ? sameDay(day, clock) : false
            return (
              <button key={day.getTime()} type="button" disabled={!onDaySelect} aria-label={[format.full.format(day), ...list.map(nameOf)].join(", ")} aria-current={today ? "date" : undefined} onClick={() => onDaySelect?.(day)} className={cn("flex min-h-[108px] min-w-0 flex-col items-start gap-[3px] border-t border-border px-[7px] pt-[7px] pb-2.5 text-left text-caption outline-ring transition-colors enabled:hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 max-sm:min-h-16", index % 7 !== 0 && "border-l", day.getMonth() !== date.getMonth() && "text-subtle-foreground")}>
                <DayNumber today={today}>{day.getDate()}</DayNumber>
                <span aria-hidden className="flex w-full flex-col gap-[3px] max-sm:flex-row max-sm:flex-wrap">
                  {list.slice(0, 3).map((event) => <span key={event.id} className="flex w-full min-w-0 items-center gap-1.5 max-sm:w-auto"><span className="size-[7px] shrink-0 rounded-full bg-(--event)" style={paint(event)} /><span className="truncate max-sm:hidden">{nameOf(event)}</span></span>)}
                  {list.length > 3 ? <span className="text-subtle-foreground max-sm:hidden">{text.more(list.length - 3)}</span> : null}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const timed = days.map((day) => dated(day).filter((event) => !event.allDay))
  const allDay = days.map((day) => dated(day).filter((event) => event.allDay))
  // Based on the saved events, so the grid holds still while one is dragged.
  const inView = events.filter((event) => !event.allDay && sameDay(event.start, event.end) && days.some((day) => sameDay(day, event.start)))
  const first = Math.floor(Math.min(hours[0], ...inView.map((event) => hourOf(event.start))))
  const last = Math.min(24, Math.ceil(Math.max(hours[1], ...inView.map((event) => hourOf(event.end)))))
  const height = (last - first) * HOUR
  const weekend = (day: Date) => day.getDay() === 0 || day.getDay() === 6
  const template = { gridTemplateColumns: `56px ${days.map((day) => `minmax(0,${view === "week" && weekend(day) ? 0.6 : 1}fr)`).join(" ")}` }

  /** Moves or resizes by days and hours and stays inside the grid. */
  const shift = (event: ScheduleEvent, by: { days?: number; hours?: number }, edge?: boolean): ScheduleEvent => {
    const start = addDays(event.start, by.days ?? 0), end = addDays(event.end, by.days ?? 0)
    if (!sameDay(event.start, event.end)) return edge ? event : { ...event, start, end }
    const from = hourOf(event.start), length = hourOf(event.end) - from
    if (edge) return { ...event, end: atHour(end, Math.min(last, Math.max(from + SNAP / 60, from + length + (by.hours ?? 0)))) }
    const next = Math.min(last - length, Math.max(first, from + (by.hours ?? 0)))
    return { ...event, start: atHour(start, next), end: atHour(start, next + length) }
  }

  const grab = (event: ScheduleEvent, edge: boolean) => (pointer: React.PointerEvent) => {
    if (pointer.button !== 0) return
    pointer.stopPropagation()
    dragged.current = false
    if (!onEventChange) return
    const { clientX, clientY, pointerType, pointerId } = pointer
    const columns = [...grid.current!.querySelectorAll("[data-day]")].map((column) => column.getBoundingClientRect())
    const find = (x: number) => columns.findIndex((box) => x >= box.left && x < box.right)
    const start = find(clientX)
    const touch = pointerType === "touch"
    let next = event
    const begin = () => { dragging.current = dragged.current = true; setOpen(null); setDraft(event) }
    const timer = touch ? setTimeout(begin, 260) : undefined
    const move = (to: PointerEvent) => {
      if (to.pointerId !== pointerId) return
      const x = to.clientX - clientX, y = to.clientY - clientY
      if (!dragging.current) {
        if (Math.hypot(x, y) < 5) return
        if (touch) return stop()
        begin()
      }
      const over = find(to.clientX), step = SNAP / 60
      next = shift(event, { days: edge || over < 0 || start < 0 ? 0 : over - start, hours: Math.round(y / HOUR / step) * step }, edge)
      setDraft(next)
    }
    const stop = () => {
      clearTimeout(timer)
      dragging.current = false
      removeEventListener("pointermove", move)
      removeEventListener("pointerup", drop)
      removeEventListener("pointercancel", cancel)
      removeEventListener("keydown", escape)
      setDraft(null)
    }
    const drop = () => { const moved = dragging.current; stop(); if (moved && (next.start.getTime() !== event.start.getTime() || next.end.getTime() !== event.end.getTime())) onEventChange(next) }
    const cancel = () => stop()
    const escape = (key: KeyboardEvent) => { if (key.key === "Escape" && dragging.current) stop() }
    addEventListener("pointermove", move)
    addEventListener("pointerup", drop)
    addEventListener("pointercancel", cancel)
    addEventListener("keydown", escape)
  }

  const keys = (event: ScheduleEvent) => (key: React.KeyboardEvent) => {
    if (!onEventChange || key.metaKey || key.ctrlKey || key.altKey) return
    const way = { ArrowUp: [0, -SNAP / 60], ArrowDown: [0, SNAP / 60], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key.key]
    if (!way || (key.shiftKey && way[0])) return
    key.preventDefault()
    const next = shift(event, { days: way[0], hours: way[1] }, key.shiftKey)
    if (!days.some((day) => sameDay(day, next.start))) return
    refocus.current = event.id
    onEventChange(next)
    setSaid(text.moved(nameOf(next), `${format.full.format(next.start)}, ${span(next)}`))
  }

  const details = (event: ScheduleEvent, anchor: React.ReactElement) => renderDetails ? (
    <Popover.Root open={open === event.id} onOpenChange={(on) => { if (!on) setOpen(null) }}>
      <Popover.Anchor asChild>{anchor}</Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          side={view === "day" ? "bottom" : "right"}
          align="start"
          sideOffset={6}
          collisionPadding={8}
          aria-label={nameOf(event)}
          onInteractOutside={(outside) => { if ((outside.target as Element).closest?.(`[data-event="${CSS.escape(event.id)}"]`)) outside.preventDefault() }}
          onCloseAutoFocus={(focus) => { focus.preventDefault(); grid.current?.querySelector<HTMLElement>(`[data-event="${CSS.escape(event.id)}"]`)?.focus({ preventScroll: true }) }}
          className={cn(menuSurfaceStyles, "w-[292px] max-w-[calc(100vw-16px)] p-[18px] squircle-xl")}
        >
          {open === event.id ? renderDetails(event, () => setOpen(null)) : null}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  ) : anchor

  const toggle = (event: ScheduleEvent) => () => { if (dragged.current) { dragged.current = false; return } setOpen(open === event.id ? null : event.id) }
  const tile = "bg-[color-mix(in_oklab,var(--event)_17%,var(--card))] text-left text-[13px] leading-[18px] text-foreground outline-ring transition-shadow focus-visible:outline-2 dark:bg-[color-mix(in_oklab,var(--event)_30%,var(--card))]"

  return (
    <div ref={grid} data-slot="schedule" className={cn("overflow-hidden text-foreground select-none", className)} {...props}>
      <div className="grid" style={template}>
        <span />
        {days.map((day) => {
          const today = clock ? sameDay(day, clock) : false
          return (
            <div key={day.getTime()} aria-current={today ? "date" : undefined} className={cn("flex min-w-0 items-center gap-1 border-l border-border py-3 pr-1 pl-2.5 text-sm whitespace-nowrap", today ? "text-foreground" : "text-subtle-foreground")}>
              <span className="truncate">{(view === "day" ? format.longWeekday : format.weekday).format(day)}</span>
              <DayNumber today={today}>{day.getDate()}</DayNumber>
            </div>
          )
        })}
      </div>
      {allDay.some((list) => list.length) ? (
        <div className="grid border-t border-border" style={template}>
          <span />
          {allDay.map((list, index) => (
            <div key={index} className="grid min-w-0 content-start gap-0.5 border-l border-border p-[3px]">
              {list.map((event) => <React.Fragment key={event.id}>{details(event, <button type="button" data-event={event.id} aria-label={say(event)} onClick={toggle(event)} style={paint(event)} className={cn(tile, "truncate rounded-[8px] px-2 py-0.5 font-semibold hover:shadow-hover", open === event.id && "shadow-[inset_0_0_0_1.5px_var(--event)]")}>{nameOf(event)}</button>)}</React.Fragment>)}
            </div>
          ))}
        </div>
      ) : null}
      <div className="grid border-t border-border" style={template}>
        <div aria-hidden className="relative text-caption text-subtle-foreground tabular-nums" style={{ height }}>
          {Array.from({ length: last - first - 1 }, (_, index) => <span key={index} className="absolute right-2 -translate-y-1/2 whitespace-nowrap" style={{ top: (index + 1) * HOUR }}>{format.hour.format(atHour(days[0], first + index + 1))}</span>)}
        </div>
        {days.map((day, column) => (
          <div
            key={day.getTime()}
            data-day
            onPointerDown={() => { dragged.current = false; wasOpen.current = open !== null }}
            onClick={(event) => {
              if (!onCreate || event.target !== event.currentTarget || wasOpen.current || dragged.current) return
              const hour = first + Math.floor(((event.clientY - event.currentTarget.getBoundingClientRect().top) / HOUR) * 2) / 2
              const start = Math.min(hour, last - 1), id = onCreate(atHour(day, start), atHour(day, start + 1))
              if (id) setOpen(id)
            }}
            className={cn("relative border-l border-border", onCreate && "cursor-cell", view === "week" && weekend(day) ? "bg-muted" : "")}
            style={{ height, backgroundImage: `repeating-linear-gradient(180deg, transparent 0 ${HOUR - 1}px, var(--border) ${HOUR - 1}px ${HOUR}px)` }}
          >
            {layout(timed[column].map((event) => ({ event, from: event.start < day ? first : Math.max(first, hourOf(event.start)), to: event.end >= addDays(day, 1) ? last : Math.min(last, hourOf(event.end)) }))).map(({ event, from, to, lane, lanes }) => {
              const slim = view === "week" && (lanes > 1 || weekend(day)), short = to - from < 0.8
              // Next to each other in a narrow window, titles run downwards instead of breaking inside words.
              const turn = slim && to - from >= 1.4
              return (
                <React.Fragment key={event.id}>
                  {details(event,
                    <div
                      style={{ ...paint(event), top: (from - first) * HOUR + 1, height: Math.max(18, (to - from) * HOUR - 3), left: `calc(${(lane / lanes) * 100}% + 3px)`, width: `calc(${100 / lanes}% - 6px)` }}
                      className={cn("absolute", slim && "@container", draft?.id === event.id ? "z-20" : open === event.id ? "z-10" : "")}
                    >
                      <button
                        type="button"
                        data-event={event.id}
                        aria-label={say(event)}
                        aria-expanded={renderDetails ? open === event.id : undefined}
                        onPointerDown={grab(event, false)}
                        onContextMenu={(menu) => { if (dragging.current) menu.preventDefault() }}
                        onKeyDown={keys(event)}
                        onClick={toggle(event)}
                        className={cn(tile, "flex size-full flex-col overflow-hidden rounded-[8px] px-[9px] hover:shadow-hover [-webkit-touch-callout:none]", short ? "justify-center py-0" : "py-[5px]", slim && "px-[7px] text-[12px] leading-4", turn ? "@max-[64px]:items-center @max-[64px]:px-0 @max-[64px]:py-[7px]" : slim && "@max-[64px]:px-1", onEventChange && "cursor-grab", draft?.id === event.id && "cursor-grabbing shadow-popover", open === event.id && "shadow-[inset_0_0_0_1.5px_var(--event)]")}
                      >
                        <span lang={language} className={cn("max-w-full shrink-0 font-semibold", slim && !short ? "wrap-break-word hyphens-auto" : "truncate", slim && !short && !turn && "line-clamp-2", turn && "@max-[64px]:max-h-full @max-[64px]:truncate @max-[64px]:[writing-mode:vertical-rl]")}>{nameOf(event)}</span>
                        {slim || short ? null : <span className="max-w-full shrink-0 truncate text-muted-foreground tabular-nums">{span(event)}</span>}
                      </button>
                      {onEventChange && sameDay(event.start, event.end) ? <span aria-hidden onPointerDown={grab(event, true)} className="absolute inset-x-1 -bottom-[3px] h-2 cursor-ns-resize touch-none pointer-coarse:hidden" /> : null}
                    </div>
                  )}
                </React.Fragment>
              )
            })}
            {clock && sameDay(day, clock) && hourOf(clock) >= first && hourOf(clock) <= last ? <span aria-hidden className="pointer-events-none absolute -left-1 right-0 z-10 h-0.5 bg-destructive before:absolute before:-top-[3px] before:left-0 before:size-2 before:rounded-full before:bg-destructive" style={{ top: (hourOf(clock) - first) * HOUR - 1 }} /> : null}
          </div>
        ))}
      </div>
      <span aria-live="polite" className="sr-only">{said}</span>
    </div>
  )
}

const DayNumber = ({ today, children }: { today: boolean; children: React.ReactNode }) => <span className={cn("shrink-0 tabular-nums", today ? "min-w-6 rounded-[8px] bg-primary px-[5px] py-0.5 text-center font-semibold text-primary-foreground" : "font-strong")}>{children}</span>

export { Schedule, scheduleDays, scheduleStep, scheduleTitle, type ScheduleEvent, type ScheduleGroup, type ScheduleProps, type ScheduleView }
