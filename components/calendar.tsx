"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid"
import { DayPicker, type DayPickerProps } from "react-day-picker"

import { cn } from "./cn"
import { menuItemStyles } from "./menu"

const navButton =
  "grid size-7 place-items-center rounded-sm text-subtle-foreground transition-colors outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2"

const picked = "[&>button]:bg-brand! [&>button]:font-semibold [&>button]:text-brand-foreground!"

type CalendarProps = DayPickerProps & {
  /** fill has larger days and takes the whole width. */
  size?: "sm" | "fill"
  /** Language tag for months and weekdays, for example "de-DE". */
  language?: string
}

/** Month and weekday names from the browser, so no language files are needed. */
function names(language: string): Pick<DayPickerProps, "formatters" | "labels"> {
  const month = new Intl.DateTimeFormat(language, { month: "long", year: "numeric" }), short = new Intl.DateTimeFormat(language, { weekday: "short" })
  const long = new Intl.DateTimeFormat(language, { weekday: "long" }), full = new Intl.DateTimeFormat(language, { dateStyle: "full" })
  return {
    formatters: { formatCaption: (day) => month.format(day), formatWeekdayName: (day) => short.format(day).replace(".", "").slice(0, 2) },
    labels: { labelGrid: (day) => month.format(day), labelWeekday: (day) => long.format(day), labelDayButton: (day) => full.format(day) },
  }
}

function Calendar({ size = "sm", language, formatters, labels, className, classNames, ...props }: CalendarProps) {
  const fill = size === "fill"
  const words = React.useMemo(() => (language ? names(language) : undefined), [language])
  return (
    <DayPicker
      showOutsideDays
      weekStartsOn={1}
      formatters={{ ...words?.formatters, ...formatters }}
      labels={{ ...words?.labels, ...labels }}
      className={cn("text-sm", className)}
      classNames={{
        months: cn("relative", fill && "flex flex-wrap gap-x-8 gap-y-5"),
        month: cn(fill && "min-w-0 flex-1 basis-60"),
        month_caption: "flex h-7 items-center pl-2 font-strong text-base",
        nav: "absolute top-0 right-0 z-10 flex gap-1",
        button_previous: navButton,
        button_next: navButton,
        month_grid: cn("mt-1.5 border-collapse", fill && "w-full table-fixed"),
        weekday: cn("text-center text-caption text-subtle-foreground", fill ? "h-8" : "size-8"),
        day: cn("p-px text-center", fill ? "h-[38px] px-0" : "size-8"),
        day_button:
          cn("rounded-sm font-strong tabular-nums transition-colors outline-ring hover:bg-accent focus-visible:outline-2", fill ? "relative mx-auto block h-9 w-full max-w-[38px] rounded-md font-normal" : "size-full"),
        today: "[&>button]:text-brand [&>button]:font-semibold",
        selected: props.mode === "range" ? "" : "[&>button]:bg-brand! [&>button]:text-brand-foreground!",
        range_start: cn(picked, "bg-[linear-gradient(90deg,transparent_50%,var(--brand-subtle)_50%)] bg-clip-content"),
        range_middle: "bg-brand-subtle bg-clip-content first:rounded-l-md last:rounded-r-md",
        range_end: cn(picked, "bg-[linear-gradient(270deg,transparent_50%,var(--brand-subtle)_50%)] bg-clip-content"),
        outside: "[&>button]:font-normal [&>button]:text-subtle-foreground",
        disabled: "[&>button]:pointer-events-none [&>button]:opacity-45",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => (orientation === "left" ? <ChevronLeftIcon className="size-4" /> : <ChevronRightIcon className="size-4" />),
      }}
      {...props}
    />
  )
}

type DateRange = { from: Date; to: Date }
type RangePreset = DateRange & { label: string }

const dayOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const same = (one?: Date, two?: Date) => Boolean(one && two && dayOf(one).getTime() === dayOf(two).getTime())
/** Days from the first to the last, both counted. */
const daysIn = ({ from, to }: DateRange) => Math.round((dayOf(to).getTime() - dayOf(from).getTime()) / 86_400_000) + 1

type CalendarRangeProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  value?: DateRange
  defaultValue?: DateRange
  /** Runs after the second day was picked. */
  onValueChange?: (range: DateRange) => void
  /** Common spans on the side, for example "This week". */
  presets?: RangePreset[]
  months?: number
  /** Language tag for the line below, for example "de-DE". */
  language?: string
  /** Extra props for the calendar, for example `locale` or `disabled`. */
  calendar?: Partial<Omit<DayPickerProps, "mode" | "selected" | "onSelect" | "numberOfMonths">>
  labels?: { days?: (count: number) => string; presets?: string; empty?: string }
}

/** From one day to another. The first click starts, the second ends, the order does not matter. */
function CalendarRange({ value, defaultValue, onValueChange, presets, months = 1, language = "en-US", calendar, labels, className, ...props }: CalendarRangeProps) {
  const text = { days: (count: number) => `${count} ${count === 1 ? "day" : "days"}`, presets: "Common spans", empty: "Pick the first day", ...labels }
  const [inside, setInside] = React.useState(defaultValue)
  const [start, setStart] = React.useState<Date | null>(null)
  const [over, setOver] = React.useState<Date | null>(null)
  const range = value ?? inside
  const [month, setMonth] = React.useState(dayOf(range?.from ?? new Date()))
  const span = (one: Date, two: Date): DateRange => (one <= two ? { from: one, to: two } : { from: two, to: one })
  const shown = start ? span(start, over ?? start) : range
  const set = (next: DateRange) => { setStart(null); setOver(null); setInside(next); onValueChange?.(next) }
  const write = new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric" })

  return (
    <div data-slot="calendar-range" className={cn("@container w-full overflow-hidden text-foreground", className)} {...props}>
      <div className="flex @max-[440px]:flex-col">
        {presets?.length ? (
          <div role="group" aria-label={text.presets} className="flex w-[156px] shrink-0 flex-col gap-0.5 border-r border-border p-3 [scrollbar-width:none] @max-[440px]:w-full @max-[440px]:flex-row @max-[440px]:overflow-x-auto @max-[440px]:border-r-0 @max-[440px]:border-b">
            {presets.map((preset) => {
              const on = !start && same(range?.from, preset.from) && same(range?.to, preset.to)
              return <button key={preset.label} type="button" aria-pressed={on} onClick={() => { set({ from: preset.from, to: preset.to }); setMonth(dayOf(preset.from)) }} className={cn(menuItemStyles, "outline-ring transition-colors hover:bg-accent focus-visible:outline-2 aria-pressed:bg-accent @max-[440px]:w-auto @max-[440px]:shrink-0 @max-[440px]:whitespace-nowrap")}>{preset.label}</button>
            })}
          </div>
        ) : null}
        <div className="min-w-0 flex-1 p-4 @max-[440px]:px-3" onPointerLeave={() => setOver(null)}>
          <Calendar
            size="fill"
            language={language}
            fixedWeeks
            {...calendar}
            classNames={{ ...(shown && same(shown.from, shown.to) ? { range_start: picked, range_end: picked } : {}), ...calendar?.classNames }}
            mode="range"
            numberOfMonths={months}
            month={month}
            onMonthChange={setMonth}
            selected={shown}
            onSelect={() => {}}
            onDayClick={(day, modifiers) => { if (modifiers.disabled) return; if (start) set(span(start, day)); else { setStart(day); setOver(null) } }}
            onDayMouseEnter={(day) => { if (start) setOver(day) }}
            onDayFocus={(day) => { if (start) setOver(day) }}
          />
          <p aria-live={start ? "off" : "polite"} className="mt-3 flex justify-between gap-3 px-2 text-sm text-muted-foreground tabular-nums">
            {shown ? <><span>{same(shown.from, shown.to) ? write.format(shown.from) : write.formatRange(shown.from, shown.to)}</span><span className="text-subtle-foreground">{text.days(daysIn(shown))}</span></> : text.empty}
          </p>
        </div>
      </div>
    </div>
  )
}

export { Calendar, CalendarRange, type CalendarProps, type CalendarRangeProps, type DateRange, type RangePreset }
