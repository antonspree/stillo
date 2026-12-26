"use client"

import * as React from "react"
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, TrashIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { Calendar } from "./calendar"
import { cn } from "./cn"
import { Field } from "./field"
import { Input } from "./input"
import { Schedule, scheduleDays, scheduleStep, scheduleTitle, type ScheduleEvent, type ScheduleGroup, type ScheduleView } from "./schedule"
import { Segment, SegmentItem } from "./segment"
import { toast } from "./toast"

type Person = ScheduleGroup & { color: NonNullable<ScheduleGroup["color"]> }

const team: Person[] = [
  { id: "jonas", name: "Jonas", color: "chart-1" },
  { id: "mei", name: "Mei", color: "chart-2" },
  { id: "aisha", name: "Aisha", color: "chart-3" },
  { id: "mara", name: "Mara", color: "chart-4" },
]

/** Day from Monday of this week, start, hours, title, person. */
const plan: [number, number, number, string, string][] = [
  [-4, 9, 3, "Stocktaking", "mei"], [-3, 8, 2, "Plan the week", "mara"],
  [0, 8, 4, "Cut the counter", "jonas"], [0, 9, 1.5, "Offer for Dr. Seidel", "mara"], [0, 13, 2, "Wood delivery", "mei"],
  [1, 7.5, 5, "Edges and sanding", "jonas"], [1, 14, 1.5, "Measure the practice", "aisha"],
  [2, 8, 3, "Oil the surface", "mei"], [2, 9, 1, "Team meeting", "mara"], [2, 12.5, 2.5, "Shelf for the bookshop", "jonas"], [2, 15.5, 0.5, "Call Lena Kurz", "mara"],
  [3, 8, 3, "Second coat of oil", "mei"], [3, 10, 5, "Shelf for the bookshop", "jonas"], [3, 13, 2, "Draw the reception", "aisha"],
  [4, 7, 6, "Set up Café Linde", "jonas"], [4, 9, 4, "Set up Café Linde", "mei"], [4, 15, 1, "Handover", "mara"], [5, 10, 2, "Open workshop", "aisha"],
  [7, 8, 2, "Plan the week", "mara"], [8, 9, 4, "Reception desk", "jonas"], [9, 13, 2, "Mix the varnish", "mei"], [11, 10, 1, "Trade fair request", "aisha"],
]

function sample(today: Date): ScheduleEvent[] {
  const monday = scheduleDays(today, "week")[0]
  const at = (day: number, hour: number) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day, 0, hour * 60)
  return plan.map(([day, hour, length, title, group], index) => ({ id: `event-${index}`, title, group, start: at(day, hour), end: at(day, hour + length) }))
}

type PageCalendarProps = {
  events?: ScheduleEvent[]
  people?: Person[]
  /** Runs after every change with all events. Save them here. */
  onChange?: (events: ScheduleEvent[]) => void
  view?: ScheduleView
  language?: string
  /** For demos. Otherwise the clock of the device. */
  now?: Date
}

export function PageCalendar({ events: given, people = team, onChange, view: firstView = "week", language = "en-GB", now }: PageCalendarProps) {
  const [date, setDate] = React.useState(() => now ?? new Date())
  const [view, setView] = React.useState(firstView)
  const [events, setEvents] = React.useState(() => given ?? sample(date))
  const [hidden, setHidden] = React.useState<string[]>([])
  const [open, setOpen] = React.useState<string | null>(null)
  const count = React.useRef(0)

  // Seven days do not fit on a phone.
  React.useEffect(() => { if (matchMedia("(max-width: 700px)").matches) setView((current) => (current === "week" ? "day" : current)) }, [])

  const save = (next: ScheduleEvent[]) => { setEvents(next); onChange?.(next) }
  const change = (id: string, part: Partial<ScheduleEvent>) => save(events.map((event) => (event.id === id ? { ...event, ...part } : event)))
  const go = (next: Date) => { setOpen(null); setDate(next) }
  const time = new Intl.DateTimeFormat(language, { weekday: "long", hour: "numeric", minute: "2-digit" })
  const days = scheduleDays(date, view), week = scheduleDays(date, "week")

  function create(start: Date, end: Date) {
    const id = `new-${++count.current}`
    save([...events, { id, title: "", start, end, group: people.find((person) => !hidden.includes(person.id))?.id }])
    return id
  }
  function add() {
    const day = view === "month" ? date : days.find((entry) => entry.toDateString() === date.toDateString()) ?? days[0]
    if (view === "month") setView("day")
    setOpen(create(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 16), new Date(day.getFullYear(), day.getMonth(), day.getDate(), 17)))
  }
  function remove(event: ScheduleEvent) {
    const before = events
    setOpen(null)
    save(events.filter((other) => other.id !== event.id))
    if (event.title) toast.success("Event deleted", { action: { label: "Undo", onClick: () => save(before) } })
  }

  return (
    <div className="mx-auto grid w-full max-w-[1184px] gap-5">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 aria-live="polite" className="flex-1 basis-60 text-title max-sm:text-heading">{scheduleTitle(date, view, language)}</h1>
        <div role="group" aria-label="Period" className="flex gap-0.5">
          <Button size="icon" aria-label="Back" onClick={() => go(scheduleStep(date, view, -1))}><ChevronLeftIcon /></Button>
          <Button onClick={() => go(now ?? new Date())}>Today</Button>
          <Button size="icon" aria-label="Forward" onClick={() => go(scheduleStep(date, view, 1))}><ChevronRightIcon /></Button>
        </div>
        <Segment value={view} onValueChange={(next) => { setOpen(null); setView(next as ScheduleView) }} aria-label="View"><SegmentItem value="day">Day</SegmentItem><SegmentItem value="week">Week</SegmentItem><SegmentItem value="month">Month</SegmentItem></Segment>
        <Button variant="primary" onClick={add}>New event</Button>
      </header>

      <div className="grid items-start gap-7 lg:grid-cols-[224px_minmax(0,1fr)]">
        <aside className="grid gap-6 max-lg:order-2">
          <Calendar
            className="max-lg:hidden"
            month={date}
            onMonthChange={go}
            today={now}
            language={language}
            onDayClick={go}
            modifiers={{ shown: view === "month" ? [] : days }}
            modifiersClassNames={{ shown: view === "week" ? "bg-accent first:rounded-l-[8px] last:rounded-r-[8px]" : "bg-accent rounded-[8px]" }}
          />
          <fieldset>
            <legend className="px-2 pb-2 font-strong">People</legend>
            {people.map((person) => {
              const on = !hidden.includes(person.id)
              const hours = events.filter((event) => event.group === person.id && !event.allDay && event.start >= week[0] && event.start < scheduleStep(week[0], "week", 1)).reduce((sum, event) => sum + (event.end.getTime() - event.start.getTime()) / 3_600_000, 0)
              return (
                <label key={person.id} className="flex h-9 cursor-pointer items-center gap-2.5 rounded-[8px] px-2 outline-ring transition-colors hover:bg-accent has-focus-visible:outline-2">
                  <input type="checkbox" className="peer sr-only" checked={on} onChange={() => { setOpen(null); setHidden(on ? [...hidden, person.id] : hidden.filter((id) => id !== person.id)) }} />
                  <span aria-hidden className="grid size-[18px] place-items-center rounded-[6px] text-white shadow-[inset_0_0_0_1.5px_var(--control)] peer-checked:bg-[color-mix(in_oklab,var(--person)_88%,#000)] peer-checked:shadow-none [&_svg]:size-3.5" style={{ "--person": `var(--${person.color})` } as React.CSSProperties}>{on ? <CheckIcon /> : null}</span>
                  <span className="flex-1">{person.name}</span>
                  <span className="text-caption text-subtle-foreground tabular-nums">{hours.toLocaleString(language)} h</span>
                </label>
              )
            })}
          </fieldset>
        </aside>

        <main className="min-w-0 overflow-hidden border border-border bg-card squircle-xl">
          <Schedule
            events={events.filter((event) => !event.group || !hidden.includes(event.group))}
            groups={people}
            date={date}
            view={view}
            language={language}
            now={now}
            openId={open}
            onOpenChange={setOpen}
            onEventChange={(event) => change(event.id, event)}
            onCreate={create}
            onDaySelect={(day) => { setDate(day); setView("day") }}
            renderDetails={(event, close) => (
              <form className="grid gap-3.5" onSubmit={(submit) => { submit.preventDefault(); close() }}>
                <Field label="What"><Input value={event.title} placeholder="e.g. Measuring" onChange={(input) => change(event.id, { title: input.target.value })} /></Field>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><ClockIcon className="size-4" />{time.formatRange(event.start, event.end)}</p>
                <div role="group" aria-label="Who" className="flex flex-wrap gap-1.5">
                  {people.map((person) => <button key={person.id} type="button" aria-pressed={event.group === person.id} onClick={() => change(event.id, { group: person.id })} className="inline-flex h-[30px] items-center gap-1.5 rounded-[9px] px-2.5 text-caption font-strong shadow-[inset_0_0_0_1px_var(--border)] outline-ring focus-visible:outline-2 aria-pressed:shadow-[inset_0_0_0_1.5px_var(--foreground)]"><span aria-hidden className="size-2 rounded-full" style={{ background: `var(--${person.color})` }} />{person.name}</button>)}
                </div>
                <div className="flex justify-between gap-2">
                  <Button variant="ghost" size="sm" className={cn("text-destructive hover:bg-destructive-subtle hover:text-destructive")} onClick={() => remove(event)}><TrashIcon />Delete</Button>
                  <Button type="submit" variant="primary" size="sm">Done</Button>
                </div>
              </form>
            )}
          />
        </main>
      </div>
    </div>
  )
}
