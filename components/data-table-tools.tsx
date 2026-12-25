"use client"

import * as React from "react"
import { Popover } from "radix-ui"
import { AdjustmentsHorizontalIcon, ArrowPathIcon, Bars2Icon, ChevronLeftIcon, ChevronRightIcon, EyeIcon, EyeSlashIcon, FunnelIcon, LockClosedIcon, LockOpenIcon, MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/16/solid"

import { Badge } from "./badge"
import { Button } from "./button"
import { Checkbox } from "./choice"
import { cn } from "./cn"
import { dayKey, filterKind, filterRows, formatValue, histogram, isActive, valueCounts, type DataTableColumn, type DataTableState, type FilterValue, type Format } from "./data-table-engine"
import { controlStyles } from "./input"
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger, menuSurfaceStyles } from "./menu"
import { Segment, SegmentItem } from "./segment"

const english = {
  search: "Search", filter: "Filter", view: "View", reset: "Reset view", clear: "Clear", clearAll: "Clear all", clearSearch: "Clear search",
  density: "Row height", compact: "Compact", normal: "Normal", spacious: "Spacious",
  groupBy: "Group by", none: "None", columns: "Columns", show: "Show", hide: "Hide", freeze: "Freeze", unfreeze: "Unfreeze", move: "Move",
  empty: "Empty", from: "From", to: "To", min: "Min", max: "Max", contains: "Contains", findValue: "Find a value",
  today: "Today", next7: "Next 7 days", last30: "Last 30 days", month: "This month",
  selected: "selected", selectAll: "Select all", selectRow: "Select row", clearSelection: "Clear selection",
  rows: "Rows", of: "of", previous: "Previous page", next: "Next page", more: "Show more", details: "Details", actions: "Actions", export: "Export",
  width: "Column width", ascending: "ascending", descending: "descending", total: "Total",
  noMatchTitle: "Nothing matches", noMatch: "Try another word or clear the filters.", emptyTitle: "Nothing here yet",
  errorTitle: "This did not load", retry: "Try again", edit: "Edit", yes: "Yes", no: "No",
}
type DataTableLabels = typeof english

type ToolProps<Row> = {
  rows: Row[]
  columns: DataTableColumn<Row>[]
  state: DataTableState
  change: (next: Partial<DataTableState>) => void
  format: Format
  text: DataTableLabels
}

const panel = cn(menuSurfaceStyles, "w-72 p-0")
const small = cn(controlStyles, "h-9 px-2.5 text-sm max-sm:text-base")

function setFilter(state: DataTableState, id: string, filter: FilterValue | undefined): Partial<DataTableState> {
  const filters = { ...state.filters }
  if (isActive(filter)) filters[id] = filter
  else delete filters[id]
  return { filters, page: 0 }
}

/** What people see when they filter one column. */
function FilterForm<Row>({ column, ...props }: ToolProps<Row> & { column: DataTableColumn<Row> }) {
  const { rows, columns, state, change, format, text } = props
  const kind = filterKind(column)
  const others = React.useMemo(() => filterRows(rows, columns, state, format, column.id), [rows, columns, state, format, column.id])
  const current = state.filters[column.id]
  const set = (filter: FilterValue | undefined) => change(setFilter(state, column.id, filter))

  if (kind === "values") return <ValuesForm {...{ rows, others, column, current, set, format, text }} />
  if (kind === "range") return <RangeForm {...{ rows: others, column, current, set, format, text }} />
  if (kind === "dates") return <DatesForm {...{ current, set, text }} />
  return (
    <div className="p-2.5">
      <input autoFocus type="text" aria-label={text.contains} placeholder={text.contains} value={current?.kind === "text" ? current.text : ""} onChange={(event) => set({ kind: "text", text: event.target.value })} className={small} />
    </div>
  )
}

type FormProps<Row> = { rows: Row[]; column: DataTableColumn<Row>; current?: FilterValue; set: (filter: FilterValue | undefined) => void; format: Format; text: DataTableLabels }

function ValuesForm<Row>({ rows, others, column, current, set, format, text }: FormProps<Row> & { others: Row[] }) {
  const [find, setFind] = React.useState("")
  const picked = current?.kind === "values" ? current.values : []
  const all = React.useMemo(() => valueCounts(rows, column, format), [rows, column, format])
  const counts = React.useMemo(() => new Map(valueCounts(others, column, format).map((item) => [item.value, item.count])), [others, column, format])
  const top = Math.max(1, ...counts.values())
  const shown = all.filter((item) => item.value.toLowerCase().includes(find.trim().toLowerCase()))
  return (
    <>
      {all.length > 8 ? (
        <label className="flex h-10 items-center gap-2 border-b border-border px-3 text-subtle-foreground"><MagnifyingGlassIcon className="size-4 shrink-0" /><input autoFocus type="text" aria-label={text.findValue} placeholder={text.findValue} value={find} onChange={(event) => setFind(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle-foreground max-sm:text-base" /></label>
      ) : null}
      <div className="max-h-72 overflow-y-auto p-1">
        {shown.map(({ value }) => {
          const count = counts.get(value) ?? 0
          const on = picked.includes(value)
          return (
            <label key={value} className="relative flex cursor-pointer items-center gap-2.5 rounded-sm px-[9px] py-[7px] text-sm hover:bg-accent">
              <Checkbox checked={on} onCheckedChange={() => set({ kind: "values", values: on ? picked.filter((item) => item !== value) : [...picked, value] })} />
              <span className="min-w-0 flex-1 truncate">{column.tones?.[value] ? <Badge variant={column.tones[value]}>{column.icons?.[value]}{value}</Badge> : value || <span className="text-subtle-foreground">{text.empty}</span>}</span>
              <span aria-hidden className="h-1 w-12 overflow-hidden rounded-full bg-muted"><i className="block h-full rounded-full bg-control transition-[width] duration-300" style={{ width: `${(count / top) * 100}%` }} /></span>
              <span className="w-7 text-right text-caption text-subtle-foreground tabular-nums">{count}</span>
            </label>
          )
        })}
        {shown.length ? null : <p className="px-[9px] py-3 text-sm text-muted-foreground">{text.noMatchTitle}</p>}
      </div>
    </>
  )
}

function RangeForm<Row>({ rows, column, current, set, format, text }: FormProps<Row>) {
  const range = current?.kind === "range" ? current : { kind: "range" as const, min: undefined, max: undefined }
  const chart = React.useMemo(() => histogram(rows, column), [rows, column])
  const factor = column.type === "percent" || column.type === "progress" ? 100 : 1
  const show = (value?: number) => (value === undefined ? "" : String(Math.round(value * factor * 1000) / 1000))
  const field = (side: "min" | "max") => (
    <label className="grid flex-1 gap-1 text-caption text-subtle-foreground">{text[side]}
      <input type="number" inputMode="decimal" value={show(range[side])} placeholder={chart ? show(chart[side]) : ""} onChange={(event) => set({ ...range, [side]: event.target.value === "" ? undefined : Number(event.target.value) / factor })} className={small} />
    </label>
  )
  const step = chart ? (chart.max - chart.min) / chart.counts.length : 0
  const top = chart ? Math.max(...chart.counts) : 1
  return (
    <div className="grid gap-3 p-3">
      {chart && chart.max > chart.min ? (
        <div className="flex h-16 items-end gap-0.5">
          {chart.counts.map((count, i) => {
            const from = chart.min + i * step, to = from + step
            const inside = (range.min === undefined || to > range.min) && (range.max === undefined || from <= range.max)
            const name = `${formatValue(column, from, format)} – ${formatValue(column, to, format)}: ${count}`
            return <button key={i} type="button" title={name} aria-label={name} onClick={() => set({ kind: "range", min: Number(from.toPrecision(6)), max: Number(to.toPrecision(6)) })} className="group/bar flex h-full flex-1 items-end outline-ring focus-visible:outline-2"><i className={cn("block w-full rounded-t-[2px] transition-colors", inside ? "bg-brand group-hover/bar:bg-foreground" : "bg-control group-hover/bar:bg-foreground")} style={{ height: count ? `max(3px, ${(count / top) * 100}%)` : "1px" }} /></button>
          })}
        </div>
      ) : null}
      <div className="flex gap-2">{field("min")}{field("max")}</div>
    </div>
  )
}

function DatesForm({ current, set, text }: { current?: FilterValue; set: (filter: FilterValue | undefined) => void; text: DataTableLabels }) {
  const dates = current?.kind === "dates" ? current : { kind: "dates" as const, from: undefined, to: undefined }
  const now = new Date()
  const day = (offset: number) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset))
  const presets = [
    [text.today, day(0), day(0)], [text.next7, day(0), day(7)], [text.last30, day(-30), day(0)],
    [text.month, dayKey(new Date(now.getFullYear(), now.getMonth(), 1)), dayKey(new Date(now.getFullYear(), now.getMonth() + 1, 0))],
  ]
  const field = (side: "from" | "to") => (
    <label className="grid min-w-0 flex-1 gap-1 text-caption text-subtle-foreground">{text[side]}
      <input type="date" value={dates[side] ?? ""} onChange={(event) => set({ ...dates, [side]: event.target.value || undefined })} className={cn(small, "dark:scheme-dark")} />
    </label>
  )
  return (
    <div className="grid gap-3 p-3">
      <div className="flex flex-wrap gap-1.5">
        {presets.map(([label, from, to]) => {
          const on = dates.from === from && dates.to === to
          return <button key={label} type="button" aria-pressed={on} onClick={() => set(on ? undefined : { kind: "dates", from, to })} className="h-7 rounded-full bg-muted px-2.5 text-caption font-strong text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground">{label}</button>
        })}
      </div>
      <div className="flex gap-2">{field("from")}{field("to")}</div>
    </div>
  )
}

function describeFilter<Row>(column: DataTableColumn<Row>, filter: FilterValue, format: Format, text: DataTableLabels): string {
  const day = (key?: string) => (key ? formatValue({ id: "", label: "", type: "date" }, key, format) : "")
  if (filter.kind === "values") return filter.values.length > 2 ? `${filter.values.length}` : filter.values.map((value) => value || text.empty).join(", ")
  if (filter.kind === "text") return `“${filter.text}”`
  const [from, to] = filter.kind === "range" ? [filter.min, filter.max].map((value) => (value === undefined ? "" : formatValue(column, value, format))) : [day(filter.from), day(filter.to)]
  return from && to ? (from === to ? from : `${from} – ${to}`) : from ? `≥ ${from}` : `≤ ${to}`
}

/** The funnel in a column header. */
function HeaderFilter<Row>({ column, className, ...props }: ToolProps<Row> & { column: DataTableColumn<Row>; className?: string }) {
  const on = isActive(props.state.filters[column.id])
  return (
    <Popover.Root>
      <Popover.Trigger aria-label={`${props.text.filter}: ${column.label}`} className={cn("grid size-6 shrink-0 place-items-center rounded-[6px] text-subtle-foreground outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-expanded:bg-accent aria-expanded:text-foreground", on && "text-brand", className)}>
        <FunnelIcon className="size-3.5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} collisionPadding={8} className={panel}><FilterForm column={column} {...props} /></Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

/** The Filter button in the toolbar: first the column, then its values. */
function FilterMenu<Row>(props: ToolProps<Row>) {
  const [open, setOpen] = React.useState(false)
  const [id, setId] = React.useState<string | null>(null)
  const { columns, state, format, text } = props
  const column = columns.find((item) => item.id === id)
  const usable = columns.filter((item) => filterKind(item))
  const count = usable.filter((item) => isActive(state.filters[item.id])).length
  if (!usable.length) return null
  return (
    <Popover.Root open={open} onOpenChange={(next) => { setOpen(next); if (next) setId(null) }}>
      <Popover.Trigger asChild>
        <Button variant="ghost" size="sm" aria-label={text.filter}><FunnelIcon /><span className="@max-[560px]:hidden">{text.filter}</span>{count ? <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[11px] leading-none font-semibold text-brand-foreground">{count}</span> : null}</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={6} collisionPadding={8} className={panel}>
          {column ? (
            <>
              <button type="button" onClick={() => setId(null)} className="flex h-10 w-full items-center gap-2 border-b border-border px-3 text-sm font-strong outline-ring hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"><ChevronLeftIcon className="size-4 text-subtle-foreground" />{column.label}</button>
              <FilterForm column={column} {...props} />
            </>
          ) : (
            <div className="p-1">
              {usable.map((item) => {
                const filter = state.filters[item.id]
                return (
                  <button key={item.id} type="button" onClick={() => setId(item.id)} className="flex w-full items-center gap-2.5 rounded-sm px-[9px] py-[7px] text-left text-sm outline-ring hover:bg-accent focus-visible:outline-2">
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {isActive(filter) ? <span className="max-w-32 truncate text-caption text-brand">{describeFilter(item, filter, format, text)}</span> : null}
                    <ChevronRightIcon className="size-4 shrink-0 text-subtle-foreground" />
                  </button>
                )
              })}
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

/** One chip per filter in use. A click opens it again. */
function FilterChips<Row>(props: ToolProps<Row> & { count: React.ReactNode }) {
  const { columns, state, change, format, text, count } = props
  const active = columns.filter((column) => isActive(state.filters[column.id]))
  if (!active.length) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-3 py-2">
      {active.map((column) => (
        <span key={column.id} className="inline-flex h-7 max-w-full animate-pop items-center rounded-full bg-brand-subtle text-caption text-brand">
          <Popover.Root>
            <Popover.Trigger className="flex h-full min-w-0 items-center gap-1 rounded-l-full pr-1 pl-2.5 outline-ring focus-visible:outline-2"><span>{column.label}</span><span className="truncate font-semibold">{describeFilter(column, state.filters[column.id], format, text)}</span></Popover.Trigger>
            <Popover.Portal><Popover.Content align="start" sideOffset={6} collisionPadding={8} className={panel}><FilterForm {...props} column={column} /></Popover.Content></Popover.Portal>
          </Popover.Root>
          <button type="button" aria-label={`${text.clear}: ${column.label}`} onClick={() => change(setFilter(state, column.id, undefined))} className="grid h-full w-6 shrink-0 place-items-center rounded-r-full outline-ring hover:text-foreground focus-visible:outline-2"><XMarkIcon className="size-3.5" /></button>
        </span>
      ))}
      <button type="button" onClick={() => change({ filters: {}, page: 0 })} className="h-7 rounded-full px-2 text-caption font-strong text-subtle-foreground outline-ring hover:text-foreground focus-visible:outline-2">{text.clearAll}</button>
      <span className="ml-auto text-caption text-subtle-foreground tabular-nums">{count}</span>
    </div>
  )
}

type ViewProps<Row> = ToolProps<Row> & { reset: () => void; allowDensity: boolean; allowGroup: boolean; allowColumns: boolean }

/** Row height, grouping, and which columns show in which order. */
function ViewMenu<Row>({ columns, state, change, text, reset, allowDensity, allowGroup, allowColumns }: ViewProps<Row>) {
  const [held, setHeld] = React.useState<string | null>(null)
  const list = React.useRef<HTMLUListElement>(null)
  const move = (id: string, to: number) => {
    const order = columns.map((column) => column.id).filter((item) => item !== id)
    order.splice(Math.max(0, Math.min(order.length, to)), 0, id)
    change({ order })
  }
  const groupable = columns.filter((column) => ["status", "person", "boolean", "date", "datetime", "tags"].includes(column.type ?? "text") || column.filter === "values")
  const group = columns.find((column) => column.id === state.groupBy)
  return (
    <Popover.Root>
      <Popover.Trigger asChild><Button variant="ghost" size="sm" aria-label={text.view}><AdjustmentsHorizontalIcon /><span className="@max-[560px]:hidden">{text.view}</span></Button></Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={6} collisionPadding={8} className={cn(panel, "flex max-h-[min(560px,var(--radix-popover-content-available-height))] w-80 flex-col")}>
          {allowDensity || (allowGroup && groupable.length) ? (
            <div className="grid gap-3 border-b border-border p-3">
              {allowDensity ? (
                <Segment aria-label={text.density} value={state.density} onValueChange={(value) => change({ density: value as DataTableState["density"] })} className="w-full">
                  {(["compact", "normal", "spacious"] as const).map((value) => <SegmentItem key={value} value={value} className="h-7 px-2">{text[value]}</SegmentItem>)}
                </Segment>
              ) : null}
              {allowGroup && groupable.length ? (
                <div className="flex items-center justify-between gap-3 text-sm">{text.groupBy}
                  <Menu>
                    <MenuTrigger asChild><Button size="sm" className="min-w-0"><span className="truncate">{group?.label ?? text.none}</span></Button></MenuTrigger>
                    <MenuContent align="end"><MenuRadioGroup value={state.groupBy ?? ""} onValueChange={(value) => change({ groupBy: value || null, page: 0 })}><MenuRadioItem value="">{text.none}</MenuRadioItem>{groupable.map((column) => <MenuRadioItem key={column.id} value={column.id}>{column.label}</MenuRadioItem>)}</MenuRadioGroup></MenuContent>
                  </Menu>
                </div>
              ) : null}
            </div>
          ) : null}
          {allowColumns ? (
            <ul ref={list} aria-label={text.columns} className="min-h-0 flex-1 overflow-y-auto p-1">
              {columns.map((column, index) => {
                const off = state.hidden.includes(column.id)
                const pin = state.pins[column.id] === undefined ? column.pin : state.pins[column.id]
                return (
                  <li key={column.id} className={cn("flex h-9 items-center gap-1 rounded-sm pr-1 text-sm transition-colors hover:bg-accent", held === column.id && "bg-card shadow-raised")}>
                    <button
                      type="button"
                      aria-label={`${text.move}: ${column.label}`}
                      disabled={column.movable === false}
                      onKeyDown={(event) => { const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0; if (by) { event.preventDefault(); move(column.id, index + by) } }}
                      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setHeld(column.id) }}
                      onPointerMove={(event) => {
                        if (held !== column.id) return
                        const top = list.current!.getBoundingClientRect().top - list.current!.scrollTop + 4
                        const to = Math.max(0, Math.min(columns.length - 1, Math.floor((event.clientY - top) / 36)))
                        if (to !== index) move(column.id, to)
                      }}
                      onPointerUp={() => setHeld(null)}
                      onPointerCancel={() => setHeld(null)}
                      className="grid h-full w-8 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-subtle-foreground outline-ring focus-visible:outline-2 active:cursor-grabbing disabled:cursor-default disabled:opacity-30"
                    ><Bars2Icon className="size-4" /></button>
                    <span className={cn("min-w-0 flex-1 truncate", off && "text-subtle-foreground")}>{column.label}</span>
                    <Button variant="ghost" size="icon-sm" aria-pressed={Boolean(pin)} aria-label={`${pin ? text.unfreeze : text.freeze}: ${column.label}`} onClick={() => change({ pins: { ...state.pins, [column.id]: pin ? null : "left" } })} className={pin ? "text-brand" : "text-control hover:text-foreground"}>{pin ? <LockClosedIcon /> : <LockOpenIcon />}</Button>
                    <Button variant="ghost" size="icon-sm" disabled={column.hideable === false} aria-pressed={!off} aria-label={`${off ? text.show : text.hide}: ${column.label}`} onClick={() => change({ hidden: off ? state.hidden.filter((item) => item !== column.id) : [...state.hidden, column.id] })} className={off ? "text-control hover:text-foreground" : undefined}>{off ? <EyeSlashIcon /> : <EyeIcon />}</Button>
                  </li>
                )
              })}
            </ul>
          ) : null}
          <div className="border-t border-border p-1"><Button variant="ghost" size="sm" className="w-full justify-start" onClick={reset}><ArrowPathIcon />{text.reset}</Button></div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export { english, FilterChips, FilterMenu, HeaderFilter, ViewMenu }
export type { DataTableLabels, ToolProps }
