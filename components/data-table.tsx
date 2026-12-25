"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowDownTrayIcon, ArrowTopRightOnSquareIcon, ArrowUpIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, EllipsisHorizontalIcon, MagnifyingGlassIcon, MinusIcon, PencilIcon, XMarkIcon } from "@heroicons/react/16/solid"
import { ExclamationTriangleIcon, FunnelIcon as FunnelOutline, InboxIcon as InboxOutline } from "@heroicons/react/24/outline"

import { Avatar, AvatarGroup } from "./avatar"
import { Badge } from "./badge"
import { Button } from "./button"
import { Checkbox, Switch } from "./choice"
import { cn } from "./cn"
import { dated, dayKey, filterKind, filterRows, formatValue, groupRows, isActive, isEmpty, numeric, readValue, sortRows, toCsv, toDate, totalOf, type ColumnType, type DataTableColumn, type DataTableState, type Density, type FilterValue, type Format, type Tone } from "./data-table-engine"
import { english, FilterChips, FilterMenu, HeaderFilter, ViewMenu, type DataTableLabels, type ToolProps } from "./data-table-tools"
import { EmptyState } from "./empty-state"
import { Glide } from "./glide"
import { controlStyles } from "./input"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "./menu"
import { Skeleton } from "./skeleton"

type DataTableAction<Row> = { label: string; icon?: React.ReactNode; destructive?: boolean; onSelect: (rows: Row[]) => void }
type DataTableView = { name: string; filters?: Record<string, FilterValue>; sort?: DataTableState["sort"]; groupBy?: string | null }

type DataTableProps<Row> = {
  data: Row[]
  columns: DataTableColumn<Row>[]
  /** What makes a row unique. */
  rowId?: string | ((row: Row) => string)

  /* Frame */
  title?: React.ReactNode
  description?: React.ReactNode
  /** Buttons next to the title. */
  actions?: React.ReactNode
  /** card has a frame, plain sits directly on the page. */
  frame?: "card" | "plain"
  /** With a height the rows scroll and header and totals stay in view. */
  height?: number | string
  className?: string

  /* Look */
  density?: Density
  lines?: "rows" | "grid" | "none"
  striped?: boolean
  header?: "quiet" | "filled" | "none"
  /** Tints a row, for example overdue ones. */
  rowTone?: (row: Row) => Tone | undefined
  /** On narrow screens every row becomes a card, or the table scrolls sideways. */
  mobile?: "cards" | "scroll"
  /** How many values a card shows before the rest folds away. */
  cardFields?: number

  /* Tools */
  /** true, or your own placeholder. */
  search?: boolean | string
  filters?: boolean
  /** Row height, grouping and columns for the people who use the table. */
  viewMenu?: boolean | { density?: boolean; groupBy?: boolean; columns?: boolean }
  /** Saved combinations of filters, shown as tabs with a count. */
  views?: DataTableView[]
  /** Adds a CSV export with this file name. */
  exportName?: string

  /* Columns */
  sortable?: boolean
  /** Shift click sorts by a second column. */
  multiSort?: boolean
  resizable?: boolean
  movable?: boolean
  defaultSort?: DataTableState["sort"]
  defaultFilters?: Record<string, FilterValue>
  defaultGroupBy?: string

  /* Rows */
  selectable?: boolean
  onSelectionChange?: (rows: Row[]) => void
  /** Shows in a floating bar while rows are selected. */
  bulkActions?: DataTableAction<Row>[]
  /** Shows behind the three dots at the end of a row. */
  rowActions?: (row: Row) => DataTableAction<Row>[]
  onRowClick?: (row: Row) => void
  /** Content below a row that unfolds. */
  expand?: (row: Row) => React.ReactNode
  /** Called when someone changes a cell of a column with edit. */
  onEdit?: (row: Row, column: string, value: unknown) => void

  /* Pages */
  /** Rows per page. false shows all. */
  pageSize?: number | false
  pageSizes?: number[]
  /** more adds rows below instead of turning pages. */
  paging?: "pages" | "more"

  /* States */
  loading?: boolean
  error?: React.ReactNode
  onRetry?: () => void
  /** Shows when there is no data at all. Usually an EmptyState. */
  empty?: React.ReactNode

  /* Data from a server */
  /** The rows are already searched, sorted and cut to one page. Needs rowCount and onStateChange. */
  manual?: boolean
  rowCount?: number
  onStateChange?: (state: DataTableState) => void

  /* Language */
  locale?: string
  currency?: string
  labels?: Partial<DataTableLabels>
  /** Keeps the view in this browser under the given name. */
  remember?: string
}

const typeWidths: Record<ColumnType, number> = { text: 200, number: 110, currency: 130, percent: 100, date: 136, datetime: 184, status: 144, tags: 200, person: 220, people: 120, progress: 160, boolean: 104, link: 200 }
const heights: Record<Density, string> = { compact: "h-10", normal: "h-14", spacious: "h-[72px]" }
const rowTones: Record<Tone, string> = { neutral: "[--row:var(--muted)]", success: "[--row:var(--success-subtle)]", warning: "[--row:var(--warning-subtle)]", destructive: "[--row:var(--destructive-subtle)]", brand: "[--row:var(--brand-subtle)]" }
// Cells need a solid ground, otherwise content shines through the ones that stay in view.
const ground = "bg-(--ground) bg-[linear-gradient(var(--tint,transparent),var(--tint,transparent)),linear-gradient(var(--row,transparent),var(--row,transparent))]"
const inner = "a,button,input,select,textarea,label,[role=menuitem],[role=checkbox],[role=switch],[data-stop]"
const useLayout = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect
const saved = ["sort", "filters", "hidden", "order", "pins", "widths", "density", "groupBy", "pageSize"] as const

function DataTable<Row>(props: DataTableProps<Row>) {
  const {
    data, columns, rowId = "id", title, description, actions, frame = "card", height, className,
    density = "normal", lines = "rows", striped, header = "quiet", rowTone, mobile = "cards", cardFields = 4,
    search = true, filters = true, viewMenu = true, views, exportName,
    sortable = true, multiSort = true, resizable = true, movable = true, defaultSort, defaultFilters, defaultGroupBy,
    selectable, onSelectionChange, bulkActions, rowActions, onRowClick, expand, onEdit,
    pageSize = 25, pageSizes = [10, 25, 50, 100], paging = "pages",
    loading, error, onRetry, empty, manual, rowCount, onStateChange, locale, currency = "EUR", labels, remember,
  } = props
  const text = React.useMemo(() => ({ ...english, ...labels }), [labels])
  const format = React.useMemo<Format>(() => ({ locale, currency, yes: text.yes, no: text.no }), [locale, currency, text])

  const start = React.useMemo<DataTableState>(() => ({
    search: "", filters: defaultFilters ?? {}, sort: defaultSort ?? [], hidden: columns.filter((column) => column.hidden).map((column) => column.id), order: [], pins: {}, widths: {}, density, groupBy: defaultGroupBy ?? null, page: 0, pageSize: pageSize || 0,
    // The starting view only counts once.
  }), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [state, setState] = React.useState(start)
  const change = React.useCallback((next: Partial<DataTableState>) => setState((now) => ({ ...now, ...next })), [])
  useChanged(() => change({ density }), density)
  useChanged(() => change({ pageSize: pageSize || 0, page: 0 }), pageSize)
  useChanged(() => change({ groupBy: defaultGroupBy ?? null }), defaultGroupBy)

  const loaded = React.useRef(false)
  React.useEffect(() => {
    if (remember) try { const kept = JSON.parse(localStorage.getItem(remember) ?? "null"); if (kept && typeof kept === "object") change(kept) } catch {}
    loaded.current = true
  }, [remember, change])
  React.useEffect(() => {
    if (remember && loaded.current) try { localStorage.setItem(remember, JSON.stringify(Object.fromEntries(saved.map((key) => [key, state[key]])))) } catch {}
    onStateChange?.(state)
  }, [state]) // eslint-disable-line react-hooks/exhaustive-deps

  const idOf = React.useCallback((row: Row) => String(typeof rowId === "function" ? rowId(row) : (row as Record<string, unknown>)[rowId]), [rowId])

  /* Columns: own order, then pinned ones to the edges. */
  const ordered = React.useMemo(() => {
    const place = (id: string) => { const at = state.order.indexOf(id); return at < 0 ? 1000 + columns.findIndex((column) => column.id === id) : at }
    return [...columns].sort((a, b) => place(a.id) - place(b.id))
  }, [columns, state.order])
  const pinOf = React.useCallback((column: DataTableColumn<Row>) => (state.pins[column.id] === undefined ? column.pin : (state.pins[column.id] ?? undefined)), [state.pins])
  const shown = React.useMemo(() => {
    const seen = ordered.filter((column) => !state.hidden.includes(column.id))
    return [...seen.filter((column) => pinOf(column) === "left"), ...seen.filter((column) => !pinOf(column)), ...seen.filter((column) => pinOf(column) === "right")]
  }, [ordered, state.hidden, pinOf])

  /* Rows */
  const query = React.useDeferredValue(state.search)
  const found = React.useMemo(() => (manual ? data : filterRows(data, columns, { search: query, filters: state.filters }, format)), [manual, data, columns, query, state.filters, format])
  const sorted = React.useMemo(() => (manual ? data : sortRows(found, columns, state.sort)), [manual, data, found, columns, state.sort])
  const total = manual ? (rowCount ?? data.length) : sorted.length
  const groupColumn = manual ? undefined : columns.find((column) => column.id === state.groupBy)
  const [extra, setExtra] = React.useState(1)
  useChanged(() => setExtra(1), `${query}|${state.groupBy}|${JSON.stringify(state.filters)}|${state.pageSize}`)
  const size = state.pageSize
  const pages = size ? Math.max(1, Math.ceil(total / size)) : 1
  const page = Math.min(state.page, pages - 1)
  const more = paging === "more" && !manual
  const visible = React.useMemo(() => {
    if (manual || !size || groupColumn) return sorted
    return more ? sorted.slice(0, size * extra) : sorted.slice(page * size, (page + 1) * size)
  }, [manual, size, groupColumn, sorted, more, extra, page])
  const groups = React.useMemo(() => {
    if (!groupColumn) return null
    const list = groupRows(sorted, groupColumn, format)
    const rank = Object.keys(groupColumn.tones ?? {})
    if (state.sort[0]?.id !== groupColumn.id) list.sort((a, b) => (rank.length ? rank.indexOf(a.key) - rank.indexOf(b.key) : 0) || a.key.localeCompare(b.key, undefined, { numeric: true }))
    return list
  }, [groupColumn, sorted, format, state.sort])
  const [closed, setClosed] = React.useState<Set<string>>(new Set())
  const [open, setOpen] = React.useState<Set<string>>(new Set())

  /* Selection */
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  const last = React.useRef<string | null>(null)
  const chosen = React.useMemo(() => (picked.size ? data.filter((row) => picked.has(idOf(row))) : []), [data, picked, idOf])
  const pick = (next: Set<string>) => { setPicked(next); onSelectionChange?.(data.filter((row) => next.has(idOf(row)))) }
  // Deleted rows leave the selection.
  React.useEffect(() => {
    if (manual || !picked.size) return
    const known = new Set(data.map(idOf))
    if ([...picked].some((id) => !known.has(id))) pick(new Set([...picked].filter((id) => known.has(id))))
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  const flow = groups ? groups.flatMap((group) => (closed.has(group.key) ? [] : group.rows)) : visible
  const toggle = (row: Row, range: boolean) => {
    const id = idOf(row), next = new Set(picked), on = !picked.has(id)
    const ids = flow.map(idOf), from = last.current ? ids.indexOf(last.current) : -1, to = ids.indexOf(id)
    for (const item of range && from >= 0 ? ids.slice(Math.min(from, to), Math.max(from, to) + 1) : [id]) if (on) next.add(item); else next.delete(item)
    last.current = id
    pick(next)
  }
  const pool = manual ? data : sorted
  const pickedHere = pool.filter((row) => picked.has(idOf(row))).length
  const allState = pickedHere === 0 ? false : pickedHere === pool.length ? true : "indeterminate"
  const toggleAll = () => { const next = new Set(picked); for (const row of pool) if (allState === true) next.delete(idOf(row)); else next.add(idOf(row)); pick(next) }

  /* Size: free space goes to columns that grow. */
  const box = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState(0)
  useLayout(() => {
    const element = box.current
    if (!element) return
    const measure = () => setRoom(element.clientWidth)
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(element)
    return () => sizes.disconnect()
  }, [])
  const cards = mobile === "cards" && room > 0 && room < 560
  const layout = React.useMemo(() => {
    const widths = new Map(shown.map((column) => [column.id, state.widths[column.id] ?? column.width ?? typeWidths[column.type ?? "text"]]))
    const lead = (selectable ? 44 : 0) + (expand ? 40 : 0), tail = rowActions ? 52 : 0
    const sum = [...widths.values()].reduce((a, b) => a + b, 0) + lead + tail
    const free = Math.max(0, room - sum)
    const wanting = shown.filter((column) => column.grow && !state.widths[column.id])
    const growers = wanting.length ? wanting : shown.filter((column) => !state.widths[column.id]).slice(0, 1)
    for (const column of growers) widths.set(column.id, widths.get(column.id)! + free / growers.length)
    const filler = growers.length ? 0 : free
    const sticky = new Map<string, { side: "left" | "right"; at: number; edge: boolean }>()
    const left = shown.filter((column) => pinOf(column) === "left"), right = shown.filter((column) => pinOf(column) === "right").reverse()
    let at = lead
    left.forEach((column, i) => { sticky.set(column.id, { side: "left", at, edge: i === left.length - 1 }); at += widths.get(column.id)! })
    at = tail
    right.forEach((column, i) => { sticky.set(column.id, { side: "right", at, edge: i === right.length - 1 }); at += widths.get(column.id)! })
    // Pinned columns may not cover the whole width.
    const pinned = lead + tail + [...left, ...right].reduce((a, column) => a + widths.get(column.id)!, 0)
    if (room && pinned > room * 0.75) sticky.clear()
    return { widths, filler, sticky, lead, tail, width: Math.max(room, sum) }
  }, [shown, state.widths, room, selectable, expand, rowActions, pinOf])
  const [edges, setEdges] = React.useState({ left: false, right: false })
  const lookAtEdges = React.useCallback(() => {
    const element = box.current
    if (!element) return
    const next = { left: element.scrollLeft > 1, right: element.scrollLeft + element.clientWidth < element.scrollWidth - 1 }
    setEdges((now) => (now.left === next.left && now.right === next.right ? now : next))
  }, [])
  useLayout(lookAtEdges, [layout.width, room, cards, lookAtEdges])

  const stick = (id: string): { style?: React.CSSProperties; className?: string } => {
    const at = layout.sticky.get(id)
    if (!at) return {}
    const shadow = at.edge && edges[at.side]
    return {
      style: { [at.side]: at.at },
      className: cn("sticky z-10", at.edge && "after:pointer-events-none after:absolute after:inset-y-0 after:w-3 after:opacity-0 after:transition-opacity", at.edge && (at.side === "left" ? "after:left-full after:bg-linear-to-r after:from-foreground/8 after:to-transparent" : "after:right-full after:bg-linear-to-l after:from-foreground/8 after:to-transparent"), shadow && "after:opacity-100 overflow-visible"),
    }
  }

  /* Header actions */
  const sortBy = (column: DataTableColumn<Row>, add: boolean) => {
    const now = state.sort.find((item) => item.id === column.id)
    const next = !now ? { id: column.id, desc: false } : now.desc ? null : { id: column.id, desc: true }
    if (add && multiSort) change({ sort: next ? (now ? state.sort.map((item) => (item.id === column.id ? next : item)) : [...state.sort, next]) : state.sort.filter((item) => item.id !== column.id), page: 0 })
    else change({ sort: next ? [next] : [], page: 0 })
  }
  const resize = (column: DataTableColumn<Row>, width: number) => change({ widths: { ...state.widths, [column.id]: Math.round(Math.max(column.minWidth ?? 64, Math.min(column.maxWidth ?? 720, width))) } })
  const fit = (column: DataTableColumn<Row>) => {
    const parts = [...(box.current?.querySelectorAll<HTMLElement>(`[data-column="${CSS.escape(column.id)}"] [data-fit]`) ?? [])]
    if (parts.length) resize(column, Math.max(...parts.map((part) => part.scrollWidth)) + (column.sortable === false ? 28 : 60))
  }
  const [drag, setDrag] = React.useState<{ id: string; over?: string; after?: boolean } | null>(null)
  const drop = () => {
    if (drag?.over && drag.over !== drag.id) {
      const order = ordered.map((column) => column.id).filter((id) => id !== drag.id)
      order.splice(order.indexOf(drag.over) + (drag.after ? 1 : 0), 0, drag.id)
      change({ order })
    }
    setDrag(null)
  }

  const save = () => {
    const file = new Blob(["\ufeff", toCsv(chosen.length ? chosen : sorted, shown, format)], { type: "text/csv;charset=utf-8" })
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: `${exportName}.csv` })
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  const [view, setView] = React.useState(views?.[0]?.name)
  const tools: ToolProps<Row> = { rows: data, columns: ordered, state, change, format, text }
  const menu = typeof viewMenu === "object" ? { density: true, groupBy: true, columns: true, ...viewMenu } : { density: viewMenu, groupBy: viewMenu, columns: viewMenu }
  const hasTools = Boolean(search) || filters || viewMenu || exportName
  const narrowed = query.trim() !== "" || Object.values(state.filters).some(isActive)
  const spans = shown.length + (selectable ? 1 : 0) + (expand ? 1 : 0) + (rowActions ? 1 : 0) + (layout.filler ? 1 : 0)
  const count = `${formatNumber(total, locale)} ${text.of} ${formatNumber(manual ? total : data.length, locale)}`
  const pad = state.density === "compact" ? "py-1" : "py-2"
  const line = cn(lines !== "none" && "border-b border-border", lines === "grid" && "border-r last:border-r-0")
  const hasTotals = shown.some((column) => column.total) && pool.length > 0 && !manual

  const rowProps = (row: Row) => {
    const id = idOf(row), active = Boolean(onRowClick)
    return {
      "data-selected": picked.has(id) ? "" : undefined,
      "aria-selected": selectable ? picked.has(id) : undefined,
      tabIndex: active || selectable ? 0 : undefined,
      onClick: active ? (event: React.MouseEvent) => { if (!(event.target as Element).closest(inner) && !getSelection()?.toString()) onRowClick!(row) } : undefined,
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) return
        if (event.key === "Enter" && active) { event.preventDefault(); onRowClick!(row) }
        else if (event.key === " " && selectable) { event.preventDefault(); toggle(row, event.shiftKey) }
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          const rows = [...(box.current?.querySelectorAll<HTMLElement>("[data-slot=data-table-row]") ?? [])]
          const next = rows[rows.indexOf(event.currentTarget) + (event.key === "ArrowDown" ? 1 : -1)]
          if (next) { event.preventDefault(); next.focus() }
        }
      },
    }
  }
  const actionsOf = (row: Row) => {
    const list = rowActions!(row)
    if (!list.length) return null
    return (
      <Menu>
        <MenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={text.actions}><EllipsisHorizontalIcon /></Button></MenuTrigger>
        <MenuContent align="end">{list.map((action) => <MenuItem key={action.label} icon={action.icon} destructive={action.destructive} onSelect={() => action.onSelect([row])}>{action.label}</MenuItem>)}</MenuContent>
      </Menu>
    )
  }
  const cellOf = (column: DataTableColumn<Row>, row: Row) => <Cell column={column} row={row} format={format} text={text} compact={state.density === "compact"} onEdit={onEdit} />

  const renderRow = (row: Row, index: number) => {
    const id = idOf(row), tone = rowTone?.(row), unfolded = open.has(id)
    return (
      <React.Fragment key={id}>
        <tr
          data-slot="data-table-row"
          {...rowProps(row)}
          className={cn("group/row outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2", heights[state.density], striped && index % 2 === 1 && "[--row:var(--muted)]", tone && rowTones[tone], "hover:[--tint:var(--accent)] data-[selected]:[--tint:var(--brand-subtle)]", onRowClick && "cursor-pointer")}
        >
          {selectable ? (
            <td className={cn("sticky left-0 z-10 p-0", ground, line, "border-r-0")}>
              <label data-stop className="grid size-full cursor-pointer place-items-center" onClick={(event) => { event.preventDefault(); toggle(row, event.shiftKey) }}><Checkbox checked={picked.has(id)} aria-label={text.selectRow} tabIndex={-1} /></label>
            </td>
          ) : null}
          {expand ? (
            <td className={cn("sticky z-10 p-0 text-center", ground, line, "border-r-0")} style={{ left: selectable ? 44 : 0 }}>
              <Button variant="ghost" size="icon-sm" aria-label={text.details} aria-expanded={unfolded} onClick={() => setOpen(toggled(open, id))}><ChevronRightIcon className={cn("transition-transform", unfolded && "rotate-90")} /></Button>
            </td>
          ) : null}
          {shown.map((column) => {
            const at = stick(column.id)
            return <td key={column.id} data-column={column.id} style={at.style} className={cn("relative overflow-hidden px-3.5 align-middle", pad, ground, line, alignOf(column), at.className)}>{cellOf(column, row)}</td>
          })}
          {layout.filler ? <td className={cn(ground, line)} /> : null}
          {rowActions ? <td className={cn("sticky right-0 z-10 px-2.5 text-right", ground, line)}>{actionsOf(row)}</td> : null}
        </tr>
        {expand && unfolded ? <tr><td colSpan={spans} className={cn("bg-muted p-0", line)}><div className="sticky left-0 animate-fade px-4 py-4" style={{ width: room || undefined }}>{expand(row)}</div></td></tr> : null}
      </React.Fragment>
    )
  }

  const groupHead = (group: NonNullable<typeof groups>[number]) => {
    const shut = closed.has(group.key)
    const firstTotal = shown.findIndex((column, i) => i > 0 && column.total)
    const reach = (firstTotal < 0 ? shown.length : firstTotal) + (selectable ? 1 : 0) + (expand ? 1 : 0)
    const rest = firstTotal < 0 ? [] : shown.slice(firstTotal)
    return (
      <tr key={group.key} className="[--ground:var(--background)]">
        <td colSpan={reach} className={cn("p-0", ground, line, "border-r-0")}>
          <button type="button" aria-expanded={!shut} onClick={() => setClosed(toggled(closed, group.key))} className="sticky left-0 flex h-11 items-center gap-2 px-3.5 text-sm font-strong outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
            <ChevronRightIcon className={cn("size-4 text-subtle-foreground transition-transform", !shut && "rotate-90")} />
            <GroupName column={groupColumn!} value={group.value} format={format} text={text} />
            <span className="text-caption font-normal text-subtle-foreground tabular-nums">{group.rows.length}</span>
          </button>
        </td>
        {rest.map((column) => { const at = stick(column.id); return <td key={column.id} style={at.style} className={cn("px-3.5 text-sm font-strong tabular-nums", ground, line, alignOf(column), at.className)}>{totalOf(group.rows, column, format)}</td> })}
        {layout.filler ? <td className={cn(ground, line)} /> : null}
        {rowActions ? <td className={cn("sticky right-0", ground, line)} /> : null}
      </tr>
    )
  }

  const nothing = !loading && !error && total === 0
  const waiting = loading && data.length === 0
  const message = error ? (
    <EmptyState icon={<ExclamationTriangleIcon />} title={text.errorTitle} description={error} action={onRetry ? <Button onClick={onRetry}>{text.retry}</Button> : undefined} className="py-14" />
  ) : nothing ? (
    narrowed ? <EmptyState icon={<FunnelOutline />} title={text.noMatchTitle} description={text.noMatch} action={<Button onClick={() => change({ search: "", filters: {}, page: 0 })}>{text.clearAll}</Button>} className="py-14" />
      : (empty ?? <EmptyState icon={<InboxOutline />} title={text.emptyTitle} className="py-14" />)
  ) : null

  return (
    <section
      data-slot="data-table"
      aria-busy={loading || undefined}
      className={cn("@container relative isolate text-sm text-foreground", frame === "card" ? "border border-border bg-card squircle-lg [--ground:var(--card)]" : "[--ground:var(--background)]", className)}
    >
      {title || actions ? (
        <div className={cn("flex flex-wrap items-center justify-between gap-3 border-b border-border py-3.5", frame === "card" ? "px-3.5" : "px-0.5")}>
          <div className="min-w-0">{title ? <h2 className="text-heading">{title}</h2> : null}{description ? <p className="text-sm text-muted-foreground">{description}</p> : null}</div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {views?.length ? (
        <div className="border-b border-border">
          <div className="relative mx-1.5 flex gap-0.5 overflow-x-auto px-0.5 py-1.5 [scrollbar-width:none]">
            <Glide className="rounded-[9px] after:hidden" />
            {views.map((item) => (
              <button key={item.name} type="button" aria-current={view === item.name ? "page" : undefined} onClick={() => { setView(item.name); change({ search: "", filters: item.filters ?? {}, page: 0, ...(item.sort ? { sort: item.sort } : {}), ...(item.groupBy !== undefined ? { groupBy: item.groupBy } : {}) }) }} className="relative flex h-8 shrink-0 items-center gap-2 rounded-[9px] px-3 font-strong text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-[current=page]:text-foreground">
                {item.name}
                {manual ? null : <span className="text-caption font-normal text-subtle-foreground tabular-nums">{filterRows(data, columns, { search: "", filters: item.filters ?? {} }, format).length}</span>}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {hasTools ? (
        <div className={cn("flex h-12 items-center gap-1 border-b border-border pr-2", frame === "card" ? "pl-3.5" : "pl-0.5")}>
          {search ? (
            <label className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-subtle-foreground">
              <MagnifyingGlassIcon className="size-4 shrink-0" />
              <input type="text" inputMode="search" enterKeyHint="search" aria-label={text.search} placeholder={typeof search === "string" ? search : text.search} value={state.search} onChange={(event) => change({ search: event.target.value, page: 0 })} onKeyDown={(event) => { if (event.key === "Escape" && state.search) { event.stopPropagation(); change({ search: "", page: 0 }) } }} className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle-foreground max-sm:text-base" />
              {state.search ? <Button variant="ghost" size="icon-sm" aria-label={text.clearSearch} onClick={() => change({ search: "", page: 0 })}><XMarkIcon /></Button> : null}
            </label>
          ) : <span className="flex-1" />}
          {filters ? <FilterMenu {...tools} /> : null}
          {viewMenu ? <ViewMenu {...tools} reset={() => { setState({ ...start, density, pageSize: pageSize || 0, groupBy: defaultGroupBy ?? null }); setView(views?.[0]?.name) }} allowDensity={Boolean(menu.density)} allowGroup={Boolean(menu.groupBy) && !manual} allowColumns={Boolean(menu.columns)} /> : null}
          {exportName ? <Button variant="ghost" size="icon-sm" aria-label={text.export} title={text.export} onClick={save}><ArrowDownTrayIcon /></Button> : null}
        </div>
      ) : null}
      {filters ? <FilterChips {...tools} count={count} /> : null}

      <div ref={box} onScroll={lookAtEdges} className={cn("relative overflow-x-auto", height ? "overflow-y-auto" : "overflow-y-hidden", frame === "card" && !hasTools && !title && !views && "rounded-t-[inherit]", frame === "card" && "last:rounded-b-[inherit]")} style={height ? { maxHeight: height } : undefined}>
        {loading && !waiting ? <span aria-hidden className="sticky top-0 left-0 z-30 -mb-0.5 block h-0.5 w-full animate-shimmer bg-[linear-gradient(90deg,transparent_30%,var(--brand)_50%,transparent_70%)] bg-size-[300%_100%]" /> : null}
        {message ? message : cards ? (
          <ul className="divide-y divide-border">
            {waiting ? Array.from({ length: 5 }, (_, i) => <li key={i} className="grid gap-2 p-4"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-4/5" /></li>) : (groups ?? [{ key: "", value: null, rows: visible }]).map((group) => (
              <React.Fragment key={group.key}>
                {groups ? <li><button type="button" aria-expanded={!closed.has(group.key)} onClick={() => setClosed(toggled(closed, group.key))} className="flex h-11 w-full items-center gap-2 bg-muted px-4 font-strong outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"><ChevronRightIcon className={cn("size-4 text-subtle-foreground transition-transform", !closed.has(group.key) && "rotate-90")} /><GroupName column={groupColumn!} value={group.value} format={format} text={text} /><span className="text-caption font-normal text-subtle-foreground">{group.rows.length}</span></button></li> : null}
                {closed.has(group.key) ? null : group.rows.map((row) => {
                  const id = idOf(row), tone = rowTone?.(row), unfolded = open.has(id), first = shown[0]
                  const rest = shown.slice(1).filter((column) => !isEmpty(readValue(column, row)) || column.cell)
                  const folds = rest.length > cardFields || Boolean(expand)
                  return (
                    <li key={id} data-slot="data-table-row" {...rowProps(row)} aria-selected={undefined} className={cn("p-4 outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 data-[selected]:[--tint:var(--brand-subtle)]", ground, tone && rowTones[tone], onRowClick && "cursor-pointer active:[--tint:var(--accent)]")}>
                      <div className="flex items-start gap-3">
                        {selectable ? <label data-stop className="-m-2 p-2 pt-2.5" onClick={(event) => { event.preventDefault(); toggle(row, false) }}><Checkbox checked={picked.has(id)} aria-label={text.selectRow} /></label> : null}
                        <div className="min-w-0 flex-1 text-base">{first ? cellOf(first, row) : null}</div>
                        {rowActions ? <div className="-my-1">{actionsOf(row)}</div> : null}
                      </div>
                      <dl className="mt-3 grid gap-2">
                        {(unfolded ? rest : rest.slice(0, cardFields)).map((column) => <div key={column.id} className="flex min-h-6 items-center justify-between gap-4"><dt className="shrink-0 text-caption text-subtle-foreground">{column.label}</dt><dd className="min-w-0 text-right">{cellOf({ ...column, align: "right" }, row)}</dd></div>)}
                      </dl>
                      {unfolded && expand ? <div className="mt-3 animate-fade">{expand(row)}</div> : null}
                      {folds ? <Button variant="ghost" size="sm" className="mt-2 -mb-1.5 -ml-2 text-subtle-foreground" aria-expanded={unfolded} onClick={() => setOpen(toggled(open, id))}><ChevronRightIcon className={cn("transition-transform", unfolded && "rotate-90")} />{text.details}</Button> : null}
                    </li>
                  )
                })}
              </React.Fragment>
            ))}
          </ul>
        ) : (
          <table className="table-fixed border-separate border-spacing-0 text-left" style={{ width: layout.width }}>
            <colgroup>
              {selectable ? <col style={{ width: 44 }} /> : null}
              {expand ? <col style={{ width: 40 }} /> : null}
              {shown.map((column) => <col key={column.id} style={{ width: layout.widths.get(column.id) }} />)}
              {layout.filler ? <col style={{ width: layout.filler }} /> : null}
              {rowActions ? <col style={{ width: 52 }} /> : null}
            </colgroup>
            <thead className={cn(header === "none" && "sr-only")}>
              <tr className={cn("h-10", header === "filled" && "[--row:var(--muted)]")}>
                {selectable ? <th scope="col" className={cn("sticky top-0 left-0 z-20 border-b border-border p-0", ground)}><label className="grid size-full cursor-pointer place-items-center"><Checkbox checked={allState} onCheckedChange={toggleAll} aria-label={text.selectAll} /></label></th> : null}
                {expand ? <th scope="col" className={cn("sticky top-0 z-20 border-b border-border p-0", ground)} style={{ left: selectable ? 44 : 0 }}><span className="sr-only">{text.details}</span></th> : null}
                {shown.map((column) => {
                  const at = stick(column.id), rule = state.sort.findIndex((item) => item.id === column.id), by = state.sort[rule]
                  const canSort = sortable && column.sortable !== false, canMove = movable && column.movable !== false, canFilter = filters && filterKind(column) !== null && !manual
                  const right = alignOf(column) === "text-right", filtered = isActive(state.filters[column.id])
                  return (
                    <th
                      key={column.id}
                      scope="col"
                      data-column={column.id}
                      aria-sort={by ? (by.desc ? "descending" : "ascending") : undefined}
                      style={at.style}
                      onDragOver={(event) => { if (!drag) return; event.preventDefault(); const area = event.currentTarget.getBoundingClientRect(), after = event.clientX > area.left + area.width / 2; if (drag.over !== column.id || drag.after !== after) setDrag({ ...drag, over: column.id, after }) }}
                      onDrop={(event) => { event.preventDefault(); drop() }}
                      className={cn("group/head sticky top-0 border-b border-border p-0 font-normal", at.style ? "z-20" : "z-[11]", ground, lines === "grid" && "border-r last:border-r-0", drag?.id === column.id && "opacity-40", at.className, at.className && "z-20")}
                    >
                      <div className={cn("relative flex h-10 items-center px-3.5", right && "flex-row-reverse")}>
                        <button
                          type="button"
                          title={column.hint ?? column.label}
                          disabled={!canSort && !canMove}
                          draggable={canMove}
                          onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", column.label); setDrag({ id: column.id }) }}
                          onDragEnd={() => setDrag(null)}
                          onClick={(event) => { if (canSort) sortBy(column, event.shiftKey) }}
                          className={cn("flex min-w-0 items-center gap-1 rounded-[6px] text-caption text-subtle-foreground outline-ring transition-colors enabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4", by && "font-strong text-foreground", right && "flex-row-reverse")}
                        >
                          <span data-fit className={cn("truncate", column.hint && "underline decoration-control decoration-dotted underline-offset-4")}>{column.label}</span>
                          {by ? <span className="flex shrink-0 items-center text-brand">{by.desc ? <ArrowDownIcon className="size-3.5" /> : <ArrowUpIcon className="size-3.5" />}{state.sort.length > 1 ? <span className="text-[10px] tabular-nums">{rule + 1}</span> : null}</span> : null}
                        </button>
                        {canFilter ? (
                          <span className={cn("flex items-center", filtered ? "mx-0.5" : cn("absolute inset-y-0 transition-opacity", ground, right ? "left-2 pr-1" : "right-2.5 pl-1"), !filtered && "opacity-0 group-focus-within/head:opacity-100 group-hover/head:opacity-100 has-aria-expanded:opacity-100 pointer-coarse:hidden")}><HeaderFilter column={column} {...tools} /></span>
                        ) : null}
                      </div>
                      {drag?.over === column.id && drag.id !== column.id ? <span aria-hidden className={cn("absolute inset-y-1 z-30 w-0.5 rounded-full bg-brand", drag.after ? "right-0" : "left-0")} /> : null}
                      {resizable && column.resizable !== false ? <Grip label={`${text.width}: ${column.label}`} width={layout.widths.get(column.id)!} onResize={(width) => resize(column, width)} onFit={() => fit(column)} /> : null}
                    </th>
                  )
                })}
                {layout.filler ? <th aria-hidden className={cn("sticky top-0 z-[11] border-b border-border", ground)} /> : null}
                {rowActions ? <th scope="col" className={cn("sticky top-0 right-0 z-20 border-b border-border", ground)}><span className="sr-only">{text.actions}</span></th> : null}
              </tr>
            </thead>
            <tbody className={cn(!hasTotals && !(size && total > 0) && "[&>tr:last-child>td]:border-b-0")}>
              {waiting ? Array.from({ length: Math.min(size || 8, 8) }, (_, i) => (
                <tr key={i} className={heights[state.density]}>
                  {selectable ? <td className={line} /> : null}{expand ? <td className={line} /> : null}
                  {shown.map((column, n) => <td key={column.id} className={cn("px-3.5", line)}><Skeleton className={cn("h-4", alignOf(column) === "text-right" && "ml-auto")} /* different lengths look like words */ style={{ width: `${45 + ((i * 37 + n * 23) % 45)}%` }} /></td>)}
                  {layout.filler ? <td className={line} /> : null}{rowActions ? <td className={line} /> : null}
                </tr>
              )) : groups ? groups.map((group) => <React.Fragment key={group.key}>{groupHead(group)}{closed.has(group.key) ? null : group.rows.slice(0, 100 * extra).map(renderRow)}</React.Fragment>) : visible.map(renderRow)}
            </tbody>
            {hasTotals && !waiting ? (
              <tfoot>
                <tr className="h-11">
                  {selectable ? <td className={cn("sticky bottom-0 left-0 z-10", ground)} /> : null}
                  {expand ? <td className={cn("sticky bottom-0 z-10", ground)} style={{ left: selectable ? 44 : 0 }} /> : null}
                  {shown.map((column, i) => { const at = stick(column.id), value = totalOf(chosen.length ? chosen : sorted, column, format); return <td key={column.id} style={at.style} className={cn("sticky bottom-0 truncate px-3.5 font-strong tabular-nums", height && "shadow-[0_-1px_0_var(--border)]", ground, alignOf(column), at.className)}>{value ?? (i === 0 ? <span className="text-caption font-normal text-subtle-foreground">{text.total}{chosen.length ? ` (${chosen.length} ${text.selected})` : ""}</span> : null)}</td> })}
                  {layout.filler ? <td className={cn("sticky bottom-0", ground)} /> : null}
                  {rowActions ? <td className={cn("sticky right-0 bottom-0 z-10", ground)} /> : null}
                </tr>
              </tfoot>
            ) : null}
          </table>
        )}
      </div>

      {groups && groups.some((group) => !closed.has(group.key) && group.rows.length > 100 * extra) ? <div className="border-t border-border p-2 text-center"><Button variant="ghost" size="sm" onClick={() => setExtra(extra + 1)}>{text.more}</Button></div> : null}
      {!groups && size && total > 0 && !waiting && !error ? (
        <div className={cn("flex min-h-12 items-center gap-2 py-1.5 pr-2 text-caption text-subtle-foreground", hasTotals && "border-t border-border", cards && "border-t border-border", frame === "card" ? "pl-3.5" : "pl-0.5")}>
          <span className="tabular-nums">{more ? `${formatNumber(visible.length, locale)} ${text.of} ${formatNumber(total, locale)}` : `${formatNumber(page * size + 1, locale)}–${formatNumber(Math.min(total, (page + 1) * size), locale)} ${text.of} ${formatNumber(total, locale)}`}</span>
          <span className="flex-1" />
          {more ? (visible.length < total ? <Button size="sm" onClick={() => setExtra(extra + 1)}>{text.more}</Button> : null) : (
            <>
              {total > Math.min(...pageSizes) && pageSizes.length > 1 ? (
                <Menu>
                  <MenuTrigger asChild><Button variant="ghost" size="sm" className="text-subtle-foreground">{size} {text.rows}</Button></MenuTrigger>
                  <MenuContent align="end" className="min-w-28"><MenuRadioGroup value={String(size)} onValueChange={(value) => change({ pageSize: Number(value), page: 0 })}>{[...new Set([...pageSizes, size])].sort((a, b) => a - b).map((item) => <MenuRadioItem key={item} value={String(item)}>{item}</MenuRadioItem>)}</MenuRadioGroup></MenuContent>
                </Menu>
              ) : null}
              {pages > 1 ? (
                <>
                  <Button variant="ghost" size="icon-sm" aria-label={text.previous} disabled={page === 0} onClick={() => change({ page: page - 1 })}><ChevronLeftIcon /></Button>
                  <Button variant="ghost" size="icon-sm" aria-label={text.next} disabled={page >= pages - 1} onClick={() => change({ page: page + 1 })}><ChevronRightIcon /></Button>
                </>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      {selectable && picked.size ? (
        <div className="pointer-events-none sticky bottom-4 z-30 flex h-0 justify-center px-3">
          <div role="toolbar" aria-label={`${picked.size} ${text.selected}`} className="pointer-events-auto flex h-13 max-w-full -translate-y-full animate-rise items-center gap-1 rounded-[20px] px-2 glass">
            <span aria-live="polite" className="flex items-center gap-2 pr-2 pl-1 whitespace-nowrap"><span className="grid h-9 min-w-9 place-items-center rounded-[12px] bg-card px-2 font-semibold shadow-[var(--elevation-raised),0_0_0_1px_var(--border)] tabular-nums [corner-shape:squircle]">{picked.size}</span><span className="text-muted-foreground @max-[560px]:sr-only">{text.selected}</span></span>
            {bulkActions?.length ? <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" /> : null}
            {bulkActions?.map((action) => <Button key={action.label} variant="ghost" size="sm" onClick={() => action.onSelect(chosen)} className={cn(action.destructive && "text-destructive hover:text-destructive")}>{action.icon}<span className={cn(action.icon && "@max-[560px]:sr-only")}>{action.label}</span></Button>)}
            <Button variant="ghost" size="icon-sm" aria-label={text.clearSelection} onClick={() => pick(new Set())}><XMarkIcon /></Button>
          </div>
        </div>
      ) : null}
    </section>
  )
}

/** Runs when the value changes, not on the first render. */
function useChanged(run: () => void, value: unknown) {
  const before = React.useRef(value)
  React.useEffect(() => { if (before.current !== value) { before.current = value; run() } }) // eslint-disable-line react-hooks/exhaustive-deps
}
function toggled(set: Set<string>, id: string) {
  const next = new Set(set)
  if (!next.delete(id)) next.add(id)
  return next
}
function formatNumber(value: number, locale?: string) {
  return value.toLocaleString(locale)
}
function alignOf<Row>(column: DataTableColumn<Row>) {
  const align = column.align ?? (numeric.has(column.type ?? "text") && column.type !== "progress" ? "right" : "left")
  return align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"
}

/** Changes the width: drag, arrow keys, or double click to fit the content. */
function Grip({ label, width, onResize, onFit }: { label: string; width: number; onResize: (width: number) => void; onFit: () => void }) {
  const from = React.useRef<{ x: number; width: number } | null>(null)
  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      tabIndex={0}
      onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); from.current = { x: event.clientX, width } }}
      onPointerMove={(event) => { if (from.current) onResize(from.current.width + event.clientX - from.current.x) }}
      onPointerUp={() => { from.current = null }}
      onPointerCancel={() => { from.current = null }}
      onDoubleClick={onFit}
      onKeyDown={(event) => { const by = event.key === "ArrowLeft" ? -16 : event.key === "ArrowRight" ? 16 : 0; if (by) { event.preventDefault(); onResize(width + by) } else if (event.key === "Enter") onFit() }}
      className="group/grip absolute inset-y-0 right-0 z-10 flex w-2.5 cursor-col-resize touch-none justify-end outline-none"
    >
      <i className="my-2.5 w-0.5 rounded-full bg-control opacity-0 transition-opacity group-hover/head:opacity-60 group-hover/grip:bg-brand group-hover/grip:opacity-100 group-focus-visible/grip:bg-brand group-focus-visible/grip:opacity-100 group-active/grip:bg-brand group-active/grip:opacity-100" />
    </span>
  )
}

function GroupName<Row>({ column, value, format, text }: { column: DataTableColumn<Row>; value: unknown; format: Format; text: DataTableLabels }) {
  if (isEmpty(value)) return <span className="text-subtle-foreground">{text.empty}</span>
  if (value instanceof Date && dated.has(column.type ?? "text")) return <span>{value.toLocaleDateString(format.locale, { month: "long", year: "numeric" })}</span>
  return <span className="min-w-0"><Value column={column} row={{} as Row} value={value} format={format} compact /></span>
}

function Value<Row>({ column, row, value, format, compact }: { column: DataTableColumn<Row>; row: Row; value: unknown; format: Format; compact?: boolean }) {
  const type = column.type ?? "text"
  const words = formatValue(column, value, format)
  if (type === "status") return <Badge variant={column.tones?.[String(value)] ?? "neutral"}>{column.icons?.[String(value)]}{String(value)}</Badge>
  if (type === "tags") {
    const tags = Array.isArray(value) ? value : [value]
    return <span className={cn("flex gap-1 overflow-hidden", column.align === "right" && "justify-end")}>{tags.map((tag) => <Badge key={String(tag)} variant={column.tones?.[String(tag)] ?? "neutral"}>{String(tag)}</Badge>)}</span>
  }
  if (type === "person") {
    const name = typeof value === "object" ? String((value as { name: string }).name) : String(value)
    return <span className="flex min-w-0 items-center gap-2.5"><Avatar name={name} src={column.image?.(row) ?? (typeof value === "object" ? (value as { src?: string }).src : undefined)} size={compact ? "sm" : "md"} aria-hidden /><span className="min-w-0 truncate">{name}</span></span>
  }
  if (type === "people") {
    const people = (value as (string | { name: string; src?: string })[]).map((person) => (typeof person === "string" ? { name: person } : person))
    return <AvatarGroup people={people} />
  }
  if (type === "progress") {
    const share = Math.max(0, Math.min(1, Number(value)))
    return <span className="flex items-center gap-2.5"><span role="progressbar" aria-valuenow={Math.round(share * 100)} aria-label={column.label} className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-accent"><i className={cn("block h-full rounded-full transition-[width] duration-500", share >= 1 ? "bg-success" : "bg-brand")} style={{ width: `${share * 100}%` }} /></span><span className="w-9 text-right text-caption text-muted-foreground tabular-nums">{words}</span></span>
  }
  if (type === "boolean") return value ? <CheckIcon role="img" aria-label={format.yes} className="inline size-4 text-success" /> : <MinusIcon role="img" aria-label={format.no} className="inline size-4 text-control" />
  if (type === "link") return <a href={column.href?.(row) ?? String(value)} className="group/link inline-flex max-w-full items-center gap-1 text-brand outline-ring hover:underline focus-visible:outline-2"><span className="truncate">{words}</span><ArrowTopRightOnSquareIcon className="size-3.5 shrink-0 opacity-60" /></a>
  return <>{words}</>
}

type CellProps<Row> = { column: DataTableColumn<Row>; row: Row; format: Format; text: DataTableLabels; compact: boolean; onEdit?: DataTableProps<Row>["onEdit"] }

function Cell<Row>({ column, row, format, text, compact, onEdit }: CellProps<Row>) {
  const [editing, setEditing] = React.useState(false)
  const value = readValue(column, row)
  const type = column.type ?? "text"
  const canEdit = Boolean(column.edit && onEdit)

  if (canEdit && type === "boolean") return <Switch checked={Boolean(value)} aria-label={column.label} onCheckedChange={(on) => onEdit!(row, column.id, on)} className="align-middle" />
  if (canEdit && editing) return <EditField column={column} value={value} onDone={(next) => { setEditing(false); if (next !== undefined) onEdit!(row, column.id, next) }} />

  const sub = compact ? null : column.sub?.(row)
  const body = column.cell ? column.cell(row, value) : isEmpty(value) ? <span aria-label={text.empty} className="text-control">–</span> : <Value column={column} row={row} value={value} format={format} compact={compact} />
  const content = (
    <span data-fit className={cn("block max-w-full", column.wrap ? "line-clamp-3 whitespace-normal" : "truncate", numeric.has(type) && "tabular-nums")}>
      {type === "person" && sub && !column.cell && !isEmpty(value) ? (
        <span className="flex min-w-0 items-center gap-3"><Avatar name={formatPerson(value)} src={column.image?.(row)} aria-hidden /><span className="grid min-w-0 text-left"><span className="truncate font-strong">{formatPerson(value)}</span><span className="truncate text-caption text-subtle-foreground">{sub}</span></span></span>
      ) : <>{sub ? <span className="block truncate font-strong">{body}</span> : body}{sub ? <span className="block truncate text-caption text-subtle-foreground">{sub}</span> : null}</>}
    </span>
  )
  if (!canEdit) return content
  if (typeof column.edit === "object") {
    return (
      <Menu>
        <MenuTrigger aria-label={`${text.edit}: ${column.label}`} className="-mx-1.5 max-w-full rounded-[8px] px-1.5 py-1 text-left outline-ring hover:bg-accent focus-visible:outline-2 aria-expanded:bg-accent">{content}</MenuTrigger>
        <MenuContent align={alignOf(column) === "text-right" ? "end" : "start"} className="min-w-36"><MenuRadioGroup value={String(value ?? "")} onValueChange={(next) => onEdit!(row, column.id, next)}>{column.edit.options.map((option) => <MenuRadioItem key={option} value={option}>{option}</MenuRadioItem>)}</MenuRadioGroup></MenuContent>
      </Menu>
    )
  }
  return (
    <button type="button" aria-label={`${text.edit}: ${column.label}`} onClick={() => setEditing(true)} className={cn("group/edit relative -mx-1.5 block max-w-[calc(100%+12px)] rounded-[8px] px-1.5 py-1 text-left outline-ring hover:bg-accent focus-visible:outline-2", alignOf(column) === "text-right" && "ml-auto text-right")}>
      {content}
      <PencilIcon aria-hidden className={cn("absolute top-1/2 size-3.5 -translate-y-1/2 text-subtle-foreground opacity-0 transition-opacity group-hover/edit:opacity-100", alignOf(column) === "text-right" ? "right-full mr-1" : "left-full ml-1")} />
    </button>
  )
}
function formatPerson(value: unknown) {
  return typeof value === "object" && value ? String((value as { name: string }).name) : String(value)
}

/** Enter or leaving the field saves, Escape keeps the old value. */
function EditField<Row>({ column, value, onDone }: { column: DataTableColumn<Row>; value: unknown; onDone: (value?: unknown) => void }) {
  const type = column.type ?? "text"
  const factor = type === "percent" || type === "progress" ? 100 : 1
  const isNumber = numeric.has(type), isDate = dated.has(type), day = isDate ? toDate(value) : null
  const before = isEmpty(value) ? "" : isNumber ? String(Number(value) * factor) : isDate ? (day ? dayKey(day) : "") : String(value)
  const done = React.useRef(false)
  const finish = (next: string | null) => {
    if (done.current) return
    done.current = true
    if (next === null || next === before) return onDone()
    if (isNumber) { const number = Number(next); return onDone(next === "" ? null : Number.isNaN(number) ? undefined : number / factor) }
    onDone(next)
  }
  return (
    <input
      autoFocus
      aria-label={column.label}
      type={isNumber ? "number" : isDate ? "date" : "text"}
      step="any"
      defaultValue={before}
      onFocus={(event) => { if (!isDate) event.target.select() }}
      onBlur={(event) => finish(event.target.value)}
      onKeyDown={(event) => { event.stopPropagation(); if (event.key === "Enter") finish(event.currentTarget.value); if (event.key === "Escape") finish(null) }}
      className={cn(controlStyles, "h-8 rounded-[8px] px-2 text-sm dark:scheme-dark", alignOf(column) === "text-right" && "text-right")}
    />
  )
}

export { DataTable }
export type { DataTableAction, DataTableColumn, DataTableProps, DataTableState, DataTableView }
