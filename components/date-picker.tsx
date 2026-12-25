"use client"

import * as React from "react"
import { Popover } from "radix-ui"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid"
import { DayPicker, type DayPickerProps } from "react-day-picker"

import { cn } from "./cn"
import { controlStyles } from "./input"
import { menuSurfaceStyles } from "./menu"

const navButton =
  "grid size-7 place-items-center rounded-sm text-subtle-foreground transition-colors outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2"

function Calendar({ className, classNames, ...props }: DayPickerProps) {
  return (
    <DayPicker
      showOutsideDays
      weekStartsOn={1}
      className={cn("text-sm", className)}
      classNames={{
        months: "relative",
        month_caption: "flex h-7 items-center pl-2 font-strong text-base",
        nav: "absolute top-0 right-0 z-10 flex gap-1",
        button_previous: navButton,
        button_next: navButton,
        month_grid: "mt-1.5 border-collapse",
        weekday: "size-8 text-caption text-subtle-foreground",
        day: "size-8 p-px text-center",
        day_button:
          "size-full rounded-sm font-strong tabular-nums transition-colors outline-ring hover:bg-accent focus-visible:outline-2",
        today: "[&>button]:text-brand",
        selected: "[&>button]:bg-brand! [&>button]:text-brand-foreground!",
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

/** Reads "29.12.2026", "12/29/2026" or "29.12." in the order the language uses. */
function parseDate(text: string, language: string): Date | undefined {
  const numbers = text.match(/\d+/g)?.map(Number)
  if (!numbers || numbers.length < 2) return undefined
  const order = new Intl.DateTimeFormat(language).formatToParts(new Date()).map((part) => part.type).filter((type) => type === "day" || type === "month" || type === "year")
  const used = numbers.length === 2 ? order.filter((type) => type !== "year") : order
  const get = (type: string) => numbers[used.indexOf(type as "day")]
  let year = get("year") ?? new Date().getFullYear()
  if (year < 100) year += 2000
  const month = get("month")
  const day = get("day")
  const date = new Date(year, month - 1, day)
  return date.getMonth() === month - 1 && date.getDate() === day ? date : undefined
}

type DatePickerProps = {
  value?: Date
  onValueChange?: (date: Date) => void
  /** Adds a time field that is joined to the date. */
  withTime?: boolean
  /** Language tag for the text in the field, for example "de-DE". */
  language?: string
  /** Extra props for the calendar, for example `locale` or `disabled`. */
  calendar?: Partial<Omit<DayPickerProps, "mode" | "selected" | "onSelect">>
  openLabel?: string
  timeLabel?: string
  id?: string
  className?: string
  disabled?: boolean
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/** Type a date or pick it. Keeps the time when the day changes. */
function DatePicker({ value, onValueChange, withTime, language = "en-US", calendar, openLabel = "Calendar", timeLabel = "Time", className, disabled, ...props }: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<string | null>(null)
  const calendarId = React.useId()
  const field = React.useRef<HTMLDivElement>(null)
  const shown = value ? new Intl.DateTimeFormat(language, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(value) : ""

  function changeDay(day: Date) {
    const next = new Date(day)
    if (value) next.setHours(value.getHours(), value.getMinutes())
    onValueChange?.(next)
  }
  function commit() {
    const parsed = draft === null ? undefined : parseDate(draft, language)
    if (parsed) changeDay(parsed)
    setDraft(null)
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div ref={field} className={cn("flex min-w-0", className)}>
          <input
            {...props}
            disabled={disabled}
            autoComplete="off"
            role="combobox"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? calendarId : undefined}
            className={cn(controlStyles, "h-10 flex-1 px-[13px]", withTime && "rounded-r-none focus:z-10")}
            placeholder={new Intl.DateTimeFormat(language).format(new Date())}
            value={draft ?? shown}
            onClick={() => setOpen(true)}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                commit()
                setOpen(false)
              }
              if (event.key === "ArrowDown") {
                event.preventDefault()
                setOpen(true)
                requestAnimationFrame(() => document.getElementById(calendarId)?.querySelector<HTMLElement>("td [tabindex='0']")?.focus())
              }
            }}
          />
          {withTime ? (
            <input
              type="time"
              aria-label={timeLabel}
              disabled={disabled || !value}
              className={cn(controlStyles, "-ml-px h-10 w-auto shrink-0 rounded-l-none px-3 tabular-nums focus:z-10 [&::-webkit-calendar-picker-indicator]:hidden")}
              value={value ? `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}` : ""}
              onChange={(event) => {
                const [hours, minutes] = event.target.value.split(":").map(Number)
                if (!value || Number.isNaN(hours) || Number.isNaN(minutes)) return
                const next = new Date(value)
                next.setHours(hours, minutes)
                onValueChange?.(next)
              }}
            />
          ) : null}
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          id={calendarId}
          aria-label={openLabel}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (field.current?.contains(event.target as Node)) event.preventDefault()
          }}
          className={cn(menuSurfaceStyles, "min-w-0 p-2.5")}
        >
          <Calendar
            {...calendar}
            mode="single"
            required
            selected={value}
            defaultMonth={value}
            onSelect={(day: Date) => {
              setDraft(null)
              changeDay(day)
              setOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export { Calendar, DatePicker, type DatePickerProps }
