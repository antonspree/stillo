import * as React from "react"

/** Everything DataTable knows about columns, filters, sorting and formats. No interface in here. */

type Tone = "neutral" | "success" | "warning" | "destructive" | "brand"
type ColumnType = "text" | "number" | "currency" | "percent" | "date" | "datetime" | "status" | "tags" | "person" | "people" | "progress" | "boolean" | "link"
type FilterKind = "values" | "range" | "dates" | "text"
type Total = "sum" | "average" | "min" | "max" | "count"

type DataTableColumn<Row> = {
  /** The property of a row, or any name when value is set. */
  id: string
  label: string
  /** Decides format, alignment, filter and sorting. */
  type?: ColumnType
  /** Reads the value. Default is row[id]. */
  value?: (row: Row) => unknown
  /** Second line below the value. */
  sub?: (row: Row) => React.ReactNode
  /** Full control over the cell. */
  cell?: (row: Row, value: unknown) => React.ReactNode
  /** Picture for type person. */
  image?: (row: Row) => string | undefined
  /** Address for type link. */
  href?: (row: Row) => string
  /** Color per value for type status. */
  tones?: Record<string, Tone>
  /** Icon per value for type status. */
  icons?: Record<string, React.ReactNode>
  /** ISO code, overrides the currency of the table. */
  currency?: string
  /** Decimal places. */
  digits?: number
  /** Text after a number, for example "h" or "km". */
  unit?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  /** Takes the free space. Default is the first column. */
  grow?: boolean
  align?: "left" | "center" | "right"
  /** Several lines instead of one with dots at the end. */
  wrap?: boolean
  /** Stays in view while scrolling sideways. */
  pin?: "left" | "right"
  /** Hidden until someone turns it on. */
  hidden?: boolean
  sortable?: boolean
  /** Own order, like Array.sort. */
  compare?: (a: Row, b: Row) => number
  /** false turns the filter off, a kind overrides the one from type. */
  filter?: boolean | FilterKind
  searchable?: boolean
  hideable?: boolean
  movable?: boolean
  resizable?: boolean
  /** Shows below the column and per group. */
  total?: Total | ((rows: Row[]) => React.ReactNode)
  /** Explains the column on hover. */
  hint?: string
  /** Lets people change the value in place. Needs onEdit on the table. */
  edit?: boolean | { options: string[] }
}

type FilterValue =
  | { kind: "values"; values: string[] }
  | { kind: "range"; min?: number; max?: number }
  | { kind: "dates"; from?: string; to?: string }
  | { kind: "text"; text: string }

type Density = "compact" | "normal" | "spacious"

type DataTableState = {
  search: string
  filters: Record<string, FilterValue>
  sort: { id: string; desc: boolean }[]
  hidden: string[]
  order: string[]
  pins: Record<string, "left" | "right" | null>
  widths: Record<string, number>
  density: Density
  groupBy: string | null
  page: number
  pageSize: number
}

type Format = { locale?: string; currency: string; yes: string; no: string }

const numeric = new Set<ColumnType>(["number", "currency", "percent", "progress"])
const dated = new Set<ColumnType>(["date", "datetime"])

function readValue<Row>(column: DataTableColumn<Row>, row: Row): unknown {
  return column.value ? column.value(row) : (row as Record<string, unknown>)[column.id]
}
function isEmpty(value: unknown) {
  return value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0) || (typeof value === "number" && Number.isNaN(value))
}
function toDate(value: unknown): Date | null {
  if (isEmpty(value)) return null
  // A date without a time means that day here, not midnight in London.
  const date = value instanceof Date ? value : new Date(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : (value as string | number))
  return Number.isNaN(date.getTime()) ? null : date
}
function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

/** The words of a cell: for search, for filters and for the export. */
function wordsOf<Row>(column: DataTableColumn<Row>, value: unknown, format: Format): string[] {
  if (isEmpty(value)) return []
  if (Array.isArray(value)) return value.flatMap((item) => wordsOf(column, item, format))
  if (typeof value === "object" && !(value instanceof Date)) return [String((value as { name?: unknown }).name ?? "")]
  return [formatValue(column, value, format)]
}

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>()
function intl<T extends Intl.NumberFormat | Intl.DateTimeFormat>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}

function formatValue<Row>(column: DataTableColumn<Row>, value: unknown, format: Format): string {
  if (isEmpty(value)) return ""
  const { locale } = format
  const digits = column.digits
  const type = column.type ?? "text"
  if (type === "boolean") return value ? format.yes : format.no
  if (dated.has(type)) {
    const date = toDate(value)
    if (!date) return String(value)
    return intl(`${locale}|${type}`, () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", ...(type === "datetime" ? { hour: "2-digit", minute: "2-digit" } : {}) })).format(date)
  }
  if (numeric.has(type)) {
    const number = Number(value)
    if (Number.isNaN(number)) return String(value)
    const currency = column.currency ?? format.currency
    const text = intl(`${locale}|${type}|${digits}|${currency}`, () =>
      new Intl.NumberFormat(locale, type === "currency" ? { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }
        : type === "percent" || type === "progress" ? { style: "percent", maximumFractionDigits: digits ?? 0 }
        : { minimumFractionDigits: digits, maximumFractionDigits: digits ?? 2 })).format(number)
    return column.unit ? `${text} ${column.unit}` : text
  }
  return String(value)
}

function filterKind<Row>(column: DataTableColumn<Row>): FilterKind | null {
  if (column.filter === false) return null
  if (typeof column.filter === "string") return column.filter
  const type = column.type ?? "text"
  if (numeric.has(type)) return "range"
  if (dated.has(type)) return "dates"
  if (type === "text" || type === "link") return column.filter ? "text" : null
  return "values"
}

function isActive(filter: FilterValue | undefined): filter is FilterValue {
  if (!filter) return false
  if (filter.kind === "values") return filter.values.length > 0
  if (filter.kind === "range") return filter.min !== undefined || filter.max !== undefined
  if (filter.kind === "dates") return Boolean(filter.from || filter.to)
  return filter.text.trim() !== ""
}

function passes<Row>(column: DataTableColumn<Row>, row: Row, filter: FilterValue, format: Format): boolean {
  const value = readValue(column, row)
  if (filter.kind === "values") {
    const words = wordsOf(column, value, format)
    return words.length ? words.some((word) => filter.values.includes(word)) : filter.values.includes("")
  }
  if (filter.kind === "text") return wordsOf(column, value, format).join(" ").toLowerCase().includes(filter.text.trim().toLowerCase())
  if (isEmpty(value)) return false
  if (filter.kind === "range") return (filter.min === undefined || Number(value) >= filter.min) && (filter.max === undefined || Number(value) <= filter.max)
  const date = toDate(value)
  if (!date) return false
  const key = dayKey(date)
  return (!filter.from || key >= filter.from) && (!filter.to || key <= filter.to)
}

function compareValues(a: unknown, b: unknown, type: ColumnType): number {
  if (dated.has(type)) return (toDate(a)?.getTime() ?? 0) - (toDate(b)?.getTime() ?? 0)
  if (numeric.has(type)) return Number(a) - Number(b)
  if (type === "boolean") return Number(Boolean(b)) - Number(Boolean(a))
  const word = (value: unknown): string => Array.isArray(value) ? word(value[0]) : typeof value === "object" && value ? String((value as { name?: unknown }).name ?? "") : String(value)
  return word(a).localeCompare(word(b), undefined, { numeric: true, sensitivity: "base" })
}

/** Search and filters. skip leaves one filter out, so its own list still shows what else could be picked. */
function filterRows<Row>(rows: Row[], columns: DataTableColumn<Row>[], state: Pick<DataTableState, "search" | "filters">, format: Format, skip?: string): Row[] {
  const words = state.search.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const active = columns.filter((column) => column.id !== skip && isActive(state.filters[column.id]))
  if (!words.length && !active.length) return rows
  const searched = columns.filter((column) => column.searchable !== false)
  return rows.filter((row) => {
    if (!active.every((column) => passes(column, row, state.filters[column.id], format))) return false
    if (!words.length) return true
    const text = searched.map((column) => {
      const sub = column.sub?.(row)
      return wordsOf(column, readValue(column, row), format).join(" ") + (typeof sub === "string" ? ` ${sub}` : "")
    }).join(" ").toLowerCase()
    return words.every((word) => text.includes(word))
  })
}

function sortRows<Row>(rows: Row[], columns: DataTableColumn<Row>[], sort: DataTableState["sort"]): Row[] {
  const rules = sort.flatMap(({ id, desc }) => { const column = columns.find((item) => item.id === id); return column ? [{ column, desc }] : [] })
  if (!rules.length) return rows
  return [...rows].sort((a, b) => {
    for (const { column, desc } of rules) {
      if (column.compare) { const by = column.compare(a, b); if (by) return desc ? -by : by; continue }
      const one = readValue(column, a), two = readValue(column, b)
      // Empty cells stay at the end in both directions.
      if (isEmpty(one) || isEmpty(two)) { const by = Number(isEmpty(one)) - Number(isEmpty(two)); if (by) return by; continue }
      const by = compareValues(one, two, column.type ?? "text")
      if (by) return desc ? -by : by
    }
    return 0
  })
}

function groupRows<Row>(rows: Row[], column: DataTableColumn<Row>, format: Format) {
  const groups = new Map<string, { key: string; value: unknown; rows: Row[] }>()
  for (const row of rows) {
    const value = readValue(column, row)
    const date = dated.has(column.type ?? "text") ? toDate(value) : null
    const key = date ? dayKey(date).slice(0, 7) : wordsOf(column, value, format).join(", ")
    if (!groups.has(key)) groups.set(key, { key, value: date ? new Date(date.getFullYear(), date.getMonth(), 1) : value, rows: [] })
    groups.get(key)!.rows.push(row)
  }
  return [...groups.values()]
}

function totalOf<Row>(rows: Row[], column: DataTableColumn<Row>, format: Format): React.ReactNode {
  if (!column.total) return null
  if (typeof column.total === "function") return column.total(rows)
  if (column.total === "count") return intl(`${format.locale}|n`, () => new Intl.NumberFormat(format.locale)).format(rows.length)
  const numbers = rows.map((row) => readValue(column, row)).filter((value) => !isEmpty(value)).map(Number)
  if (!numbers.length) return null
  const sum = numbers.reduce((a, b) => a + b, 0)
  const result = column.total === "sum" ? sum : column.total === "average" ? sum / numbers.length : numbers.reduce((a, b) => (column.total === "min" ? Math.min(a, b) : Math.max(a, b)))
  return formatValue(column, result, format)
}

function valueCounts<Row>(rows: Row[], column: DataTableColumn<Row>, format: Format) {
  const counts = new Map<string, number>()
  for (const word of Object.keys(column.tones ?? {})) counts.set(word, 0)
  for (const row of rows) {
    const words = wordsOf(column, readValue(column, row), format)
    for (const word of words.length ? new Set(words) : [""]) counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => (a.value === "" ? 1 : b.value === "" ? -1 : column.tones ? 0 : a.value.localeCompare(b.value, undefined, { numeric: true })))
}

/** Bars for the range filter. */
function histogram<Row>(rows: Row[], column: DataTableColumn<Row>, bars = 18) {
  const numbers = rows.map((row) => readValue(column, row)).filter((value) => !isEmpty(value)).map(Number).filter((value) => !Number.isNaN(value))
  if (!numbers.length) return null
  const min = numbers.reduce((a, b) => Math.min(a, b)), max = numbers.reduce((a, b) => Math.max(a, b))
  const counts = Array<number>(bars).fill(0)
  for (const number of numbers) counts[max === min ? 0 : Math.min(bars - 1, Math.floor(((number - min) / (max - min)) * bars))]++
  return { min, max, counts }
}

function toCsv<Row>(rows: Row[], columns: DataTableColumn<Row>[], format: Format) {
  // A leading = + - @ would run as a formula when the file is opened.
  const escape = (text: string) => { const safe = /^[=+@\t\r]|^-(?![\d.,\s]*$)/.test(text) ? `'${text}` : text; return /[",;\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe }
  const plain = (column: DataTableColumn<Row>, row: Row) => {
    const value = readValue(column, row)
    if (isEmpty(value)) return ""
    if (numeric.has(column.type ?? "text")) return String(value)
    if (dated.has(column.type ?? "text")) { const date = toDate(value); return date ? dayKey(date) + (column.type === "datetime" ? ` ${date.toTimeString().slice(0, 5)}` : "") : String(value) }
    return wordsOf(column, value, format).join(", ")
  }
  return [columns.map((column) => escape(column.label)).join(","), ...rows.map((row) => columns.map((column) => escape(plain(column, row))).join(","))].join("\r\n")
}

export { dated, dayKey, filterKind, filterRows, formatValue, groupRows, histogram, isActive, isEmpty, numeric, readValue, sortRows, toCsv, toDate, totalOf, valueCounts, wordsOf }
export type { ColumnType, DataTableColumn, DataTableState, Density, FilterKind, FilterValue, Format, Tone, Total }
