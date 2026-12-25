import * as React from "react"
import { ArchiveBoxIcon, CheckIcon, ClockIcon, DocumentTextIcon, EnvelopeIcon, PencilIcon, PlusIcon, Square2StackIcon, TrashIcon, XMarkIcon } from "@heroicons/react/16/solid"
import { InboxIcon } from "@heroicons/react/24/outline"

import { Button } from "../../components/button"
import { Switch } from "../../components/choice"
import { cn } from "../../components/cn"
import { DataTable, type DataTableColumn, type DataTableProps } from "../../components/data-table"
import { EmptyState } from "../../components/empty-state"
import { Segment, SegmentItem } from "../../components/segment"
import { SidePanel, SidePanelContent, SidePanelSection } from "../../components/side-panel"
import { toast } from "../../components/toast"
import { copy } from "./command"

type Order = { id: string; customer: string; email: string; title: string; status: string; amount: number; hours: number; margin: number; progress: number; date: string; changed: string; owner: string; team: string[]; tags: string[]; paid: boolean; site: string }

const customers = ["Café Linde", "Dr. Seidel", "Buchhandlung Ost", "Atelier Brandt", "Hotel Krone", "Kita Sonnenhof", "Weinbar Rot", "Studio Nord", "Bäckerei Hahn", "Galerie Weiss", "Yogaraum", "Kanzlei Berg"]
const works = ["Counter and shelves", "Reception desk", "Shelf wall", "Workbench", "Wardrobe", "Meeting table", "Window seats", "Wall panels"]
const people = ["Mara Vogt", "Jonas Reil", "Tuana Sari", "Emil Koch"]
const labels = ["Oak", "Steel", "Linoleum", "Rush", "Outdoor"]
const states = ["Draft", "Waiting", "Confirmed", "Done", "Cancelled"]
const slug = (name: string) => name.toLowerCase().replace(/ä/g, "ae").replace(/é/g, "e").replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")
// The same numbers on every visit.
function chance(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const orders: Order[] = Array.from({ length: 64 }, (_, i) => {
  const r = (n: number) => chance(i * 1000 + n * 7717)
  const status = states[[2, 1, 2, 3, 0, 3, 2, 4, 1, 3][Math.floor(r(1) * 10)]]
  const customer = customers[Math.floor(r(2) * customers.length)], day = new Date(2026, 9, 5 + Math.floor(r(3) * 150))
  return {
    id: `2026-${101 + i}`, customer, email: `office@${slug(customer)}.example`, title: works[Math.floor(r(4) * works.length)], status,
    amount: status === "Draft" && r(5) < 0.4 ? NaN : Math.round((300 + r(6) ** 2 * 14000) / 10) * 10, hours: Math.round(4 + r(7) * 90), margin: Math.round((0.08 + r(8) * 0.4) * 100) / 100,
    progress: status === "Done" ? 1 : status === "Draft" || status === "Cancelled" ? 0 : Math.round(r(9) * 9) / 10,
    date: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`, changed: new Date(2026, 11, 1 + (i % 24), 8 + (i % 10), (i * 7) % 60).toISOString(),
    owner: people[Math.floor(r(10) * 4)], team: people.filter((_, n) => r(11 + n) > 0.45), tags: labels.filter((_, n) => r(20 + n) > 0.68), paid: status === "Done" && r(30) > 0.3, site: `https://${slug(customer)}.example`,
  }
})

type Setup = {
  density: "compact" | "normal" | "spacious"; lines: "rows" | "grid" | "none"; header: "quiet" | "filled" | "none"; frame: "card" | "plain"; striped: boolean; fixedHeight: boolean; rowTone: boolean
  title: boolean; search: boolean; filters: boolean; views: boolean; viewMenu: boolean; export: boolean
  sortable: boolean; resizable: boolean; movable: boolean; pin: boolean; totals: boolean; many: boolean
  selectable: boolean; rowActions: boolean; onRowClick: boolean; expand: boolean; edit: boolean; group: "none" | "status" | "owner" | "date"
  paging: "pages" | "more" | "off"; pageSize: "10" | "25"
  state: "data" | "loading" | "empty" | "error"; language: "en" | "de"; width: "full" | "phone"
}
const full: Setup = {
  density: "normal", lines: "rows", header: "quiet", frame: "card", striped: false, fixedHeight: false, rowTone: false,
  title: true, search: true, filters: true, views: true, viewMenu: true, export: true,
  sortable: true, resizable: true, movable: true, pin: true, totals: true, many: true,
  selectable: true, rowActions: true, onRowClick: true, expand: false, edit: false, group: "none", paging: "pages", pageSize: "10", state: "data", language: "en", width: "full",
}
const presets: Record<string, Setup> = {
  Everything: full,
  Quiet: { ...full, views: false, filters: false, viewMenu: false, export: false, pin: false, totals: false, many: false, selectable: false, rowActions: false, resizable: false, movable: false },
  Numbers: { ...full, density: "compact", lines: "grid", header: "filled", views: false, fixedHeight: true, paging: "off", rowActions: false, onRowClick: false, edit: true },
  Board: { ...full, views: false, group: "status", totals: true, density: "normal", paging: "off", header: "none", frame: "plain", viewMenu: true },
}

const german = {
  search: "Suchen", filter: "Filter", view: "Ansicht", reset: "Ansicht zurücksetzen", clear: "Entfernen", clearAll: "Alle entfernen", clearSearch: "Suche leeren", density: "Zeilenhöhe", compact: "Eng", normal: "Normal", spacious: "Weit",
  groupBy: "Gruppieren nach", none: "Nichts", columns: "Spalten", show: "Einblenden", hide: "Ausblenden", freeze: "Festhalten", unfreeze: "Lösen", move: "Verschieben", empty: "Leer", from: "Von", to: "Bis", min: "Mindestens", max: "Höchstens", contains: "Enthält", findValue: "Wert suchen",
  today: "Heute", next7: "Nächste 7 Tage", last30: "Letzte 30 Tage", month: "Dieser Monat", selected: "ausgewählt", selectAll: "Alle auswählen", selectRow: "Zeile auswählen", clearSelection: "Auswahl aufheben",
  rows: "Zeilen", of: "von", previous: "Vorige Seite", next: "Nächste Seite", more: "Mehr anzeigen", details: "Details", actions: "Aktionen", export: "Exportieren", width: "Spaltenbreite", total: "Summe",
  noMatchTitle: "Nichts passt", noMatch: "Versuch ein anderes Wort oder entferne die Filter.", emptyTitle: "Noch nichts da", errorTitle: "Das hat nicht geladen", retry: "Noch einmal", edit: "Ändern", yes: "Ja", no: "Nein",
}

const tones = { Draft: "neutral", Waiting: "warning", Confirmed: "success", Done: "brand", Cancelled: "destructive" } as const
const icons = { Draft: <PencilIcon />, Waiting: <ClockIcon />, Confirmed: <CheckIcon />, Done: <ArchiveBoxIcon />, Cancelled: <XMarkIcon /> }

/** Writes the code for the current settings. */
function codeFor(s: Setup) {
  const line: string[] = []
  const add = (on: boolean, text: string) => { if (on) line.push(`  ${text}`) }
  add(s.title, 'title="Orders"')
  add(s.density !== "normal", `density="${s.density}"`); add(s.lines !== "rows", `lines="${s.lines}"`); add(s.header !== "quiet", `header="${s.header}"`); add(s.frame !== "card", `frame="${s.frame}"`); add(s.striped, "striped"); add(s.fixedHeight, "height={480}")
  add(s.rowTone, 'rowTone={(order) => (order.status === "Waiting" ? "warning" : undefined)}')
  add(!s.search, "search={false}"); add(!s.filters, "filters={false}"); add(!s.viewMenu, "viewMenu={false}")
  add(s.views, 'views={[\n    { name: "All" },\n    { name: "Open", filters: { status: { kind: "values", values: ["Waiting", "Confirmed"] } } },\n  ]}')
  add(s.export, 'exportName="orders"')
  add(!s.sortable, "sortable={false}"); add(!s.resizable, "resizable={false}"); add(!s.movable, "movable={false}")
  add(s.group !== "none", `defaultGroupBy="${s.group}"`)
  add(s.selectable, 'selectable\n  bulkActions={[{ label: "Archive", icon: <ArchiveBoxIcon />, onSelect: archive }]}')
  add(s.rowActions, 'rowActions={(order) => [{ label: "Delete", icon: <TrashIcon />, destructive: true, onSelect: remove }]}')
  add(s.onRowClick, "onRowClick={openOrder}"); add(s.expand, "expand={(order) => <OrderDetails order={order} />}"); add(s.edit, "onEdit={(order, column, value) => save(order.id, { [column]: value })}")
  add(s.paging === "off", "pageSize={false}"); add(s.paging !== "off" && s.pageSize !== "25", `pageSize={${s.pageSize}}`); add(s.paging === "more", 'paging="more"')
  add(s.state === "loading", "loading"); add(s.state === "error", 'error="The connection was lost."\n  onRetry={reload}')
  add(s.language === "de", 'locale="de-DE"\n  labels={german}')
  const total = s.totals ? ', total: "sum"' : "", edit = s.edit ? ", edit: true" : ""
  const columns = [
    `  { id: "customer", label: "Customer", type: "person", sub: (order) => order.email${s.pin ? ', pin: "left"' : ""} },`,
    `  { id: "status", label: "Status", type: "status", tones: { Waiting: "warning", Confirmed: "success" }${s.edit ? ', edit: { options: ["Waiting", "Confirmed"] }' : ""} },`,
    `  { id: "amount", label: "Amount", type: "currency"${total}${edit} },`,
    `  { id: "date", label: "Date", type: "date"${edit} },`,
    ...(s.many ? [`  { id: "progress", label: "Progress", type: "progress" },`, `  { id: "tags", label: "Material", type: "tags" },`] : []),
  ]
  return `const columns: DataTableColumn<Order>[] = [\n${columns.join("\n")}\n]\n\n<DataTable\n  data={orders}\n  columns={columns}\n${line.join("\n")}\n/>`
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="grid gap-2.5 border-t border-border pt-4 first:border-t-0 first:pt-0"><legend className="float-left mb-1 w-full font-strong">{title}</legend>{children}</fieldset>
}

export function TableBuilder() {
  const [s, setS] = React.useState(full)
  const [rows, setRows] = React.useState(orders)
  const [open, setOpen] = React.useState<Order | null>(null)
  const set = <K extends keyof Setup>(key: K, value: Setup[K]) => setS((now) => ({ ...now, [key]: value }))
  const de = s.language === "de"
  const preset = Object.keys(presets).find((name) => JSON.stringify(presets[name]) === JSON.stringify({ ...s, state: "data", language: "en", width: "full" })) ?? ""

  const columns = React.useMemo<DataTableColumn<Order>[]>(() => {
    const total = <T,>(value: T) => (s.totals ? value : undefined)
    const all: DataTableColumn<Order>[] = [
      { id: "customer", label: de ? "Kunde" : "Customer", type: "person", sub: (order) => order.email, width: 250, grow: true, pin: s.pin ? "left" : undefined, hideable: false },
      { id: "title", label: de ? "Auftrag" : "Order", sub: (order) => order.id, width: 190, edit: s.edit },
      { id: "status", label: "Status", type: "status", tones, icons, edit: s.edit ? { options: states } : undefined },
      { id: "amount", label: de ? "Betrag" : "Amount", type: "currency", digits: 0, total: total("sum" as const), edit: s.edit },
      { id: "date", label: de ? "Termin" : "Date", type: "date", edit: s.edit },
      { id: "progress", label: de ? "Fortschritt" : "Progress", type: "progress", total: total("average" as const) },
      { id: "owner", label: de ? "Zuständig" : "Owner", type: "person", width: 170 },
      { id: "team", label: "Team", type: "people" },
      { id: "tags", label: "Material", type: "tags", width: 210 },
      { id: "hours", label: de ? "Stunden" : "Hours", type: "number", unit: "h", total: total("sum" as const), edit: s.edit },
      { id: "margin", label: de ? "Marge" : "Margin", type: "percent", hint: de ? "Was nach Material und Stunden bleibt" : "What is left after material and hours", total: total("average" as const) },
      { id: "paid", label: de ? "Bezahlt" : "Paid", type: "boolean", align: "center", edit: s.edit },
      { id: "site", label: "Website", type: "link", hidden: true },
      { id: "changed", label: de ? "Geändert" : "Changed", type: "datetime", hidden: true },
    ]
    return s.many ? all : all.slice(0, 5)
  }, [s.totals, s.pin, s.edit, s.many, de])

  const remove = (gone: Order[]) => {
    setRows((now) => now.filter((order) => !gone.includes(order)))
    toast(gone.length === 1 ? "Order deleted" : `${gone.length} orders deleted`, { action: { label: "Undo", onClick: () => setRows((now) => [...now, ...gone].sort((a, b) => a.id.localeCompare(b.id))) } })
  }
  const choice = <K extends keyof Setup>(key: K, label: string, options: [Setup[K] & string, string][]) => (
    <div className="grid gap-1.5"><span className="text-caption text-subtle-foreground">{label}</span><Segment aria-label={label} value={s[key] as string} onValueChange={(value) => set(key, value as Setup[K])} className="w-full">{options.map(([value, name]) => <SegmentItem key={value} value={value} className="h-7 px-1.5 text-caption">{name}</SegmentItem>)}</Segment></div>
  )
  const flip = (key: keyof Setup, label: string) => <label className="flex cursor-pointer items-center justify-between gap-3"><span>{label}</span><Switch checked={s[key] as boolean} onCheckedChange={(on) => set(key, on as never)} className="h-5 w-[34px] [&>span]:size-3.5 [&>span]:data-[state=checked]:translate-x-3.5" /></label>

  const props: DataTableProps<Order> = {
    data: s.state === "data" ? rows : [], columns, currency: "EUR",
    title: s.title ? (de ? "Aufträge" : "Orders") : undefined, actions: s.title ? <Button variant="primary" size="sm" onClick={() => toast("This is where your form opens")}><PlusIcon />{de ? "Neu" : "New"}</Button> : undefined,
    density: s.density, lines: s.lines, header: s.header, frame: s.frame, striped: s.striped, height: s.fixedHeight ? 480 : undefined, rowTone: s.rowTone ? (order) => (order.status === "Waiting" ? "warning" : order.status === "Cancelled" ? "destructive" : undefined) : undefined,
    search: s.search ? (de ? "Kunde, Auftrag, Material" : "Customer, order, material") : false, filters: s.filters, viewMenu: s.viewMenu, exportName: s.export ? "orders" : undefined,
    views: s.views ? [{ name: de ? "Alle" : "All" }, { name: de ? "Offen" : "Open", filters: { status: { kind: "values", values: ["Waiting", "Confirmed"] } } }, { name: de ? "Große" : "Large", filters: { amount: { kind: "range", min: 5000 } }, sort: [{ id: "amount", desc: true }] }, { name: de ? "Unbezahlt" : "Unpaid", filters: { status: { kind: "values", values: ["Done"] }, paid: { kind: "values", values: [de ? "Nein" : "No"] } } }] : undefined,
    sortable: s.sortable, resizable: s.resizable, movable: s.movable, defaultGroupBy: s.group === "none" ? undefined : s.group, defaultSort: [{ id: "date", desc: false }],
    selectable: s.selectable, bulkActions: [{ label: de ? "Schreiben" : "Email", icon: <EnvelopeIcon />, onSelect: (picked) => toast(`Email to ${picked.length} customers`) }, { label: de ? "Rechnung" : "Invoice", icon: <DocumentTextIcon />, onSelect: (picked) => toast(`${picked.length} invoices prepared`) }, { label: de ? "Löschen" : "Delete", icon: <TrashIcon />, destructive: true, onSelect: remove }],
    rowActions: s.rowActions ? (order) => [{ label: de ? "Öffnen" : "Open", icon: <DocumentTextIcon />, onSelect: () => setOpen(order) }, { label: de ? "Nummer kopieren" : "Copy number", icon: <Square2StackIcon />, onSelect: () => copy(order.id) }, { label: de ? "Löschen" : "Delete", icon: <TrashIcon />, destructive: true, onSelect: remove }] : undefined,
    onRowClick: s.onRowClick ? setOpen : undefined,
    expand: s.expand ? (order) => <p className="max-w-[60ch] text-muted-foreground"><b className="font-strong text-foreground">{order.title}</b> for {order.customer}. {order.hours} hours planned, {order.team.length || "no"} people on it. Anything can go in here: a form, a small table, a drawing.</p> : undefined,
    onEdit: s.edit ? (order, column, value) => { setRows((now) => now.map((item) => (item.id === order.id ? { ...item, [column]: value } : item))); toast.success("Saved") } : undefined,
    pageSize: s.paging === "off" ? false : Number(s.pageSize), paging: s.paging === "more" ? "more" : "pages",
    loading: s.state === "loading", error: s.state === "error" ? (de ? "Die Verbindung ist abgebrochen." : "The connection was lost.") : undefined, onRetry: () => set("state", "data"),
    empty: <EmptyState icon={<InboxIcon />} title={de ? "Noch keine Aufträge" : "No orders yet"} description={de ? "Leg den ersten an, dann steht er hier." : "Create the first one and it shows up here."} action={<Button variant="primary" onClick={() => set("state", "data")}>{de ? "Neuer Auftrag" : "New order"}</Button>} className="py-14" />,
    locale: de ? "de-DE" : "en-GB", labels: de ? german : undefined,
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-title">Table</h1><p className="mt-1 text-muted-foreground">Turn things on and off. The code below follows.</p></div>
        <Segment aria-label="Presets" value={preset} onValueChange={(name) => setS({ ...presets[name], language: s.language, width: s.width })}>{Object.keys(presets).map((name) => <SegmentItem key={name} value={name}>{name}</SegmentItem>)}</Segment>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
        <aside aria-label="Settings" className="grid gap-5 border border-border bg-card p-4 text-sm squircle-lg max-lg:order-last lg:sticky lg:top-[72px] lg:max-h-[calc(100dvh-88px)] lg:overflow-y-auto">
          <Group title="Look">
            {choice("density", "Row height", [["compact", "Compact"], ["normal", "Normal"], ["spacious", "Spacious"]])}
            {choice("lines", "Lines", [["rows", "Rows"], ["grid", "Grid"], ["none", "None"]])}
            {choice("header", "Header", [["quiet", "Quiet"], ["filled", "Filled"], ["none", "None"]])}
            {choice("frame", "Frame", [["card", "Card"], ["plain", "Plain"]])}
            {flip("striped", "Stripes")}{flip("rowTone", "Tinted rows")}{flip("fixedHeight", "Fixed height, header stays")}
          </Group>
          <Group title="Tools">{flip("title", "Title and button")}{flip("search", "Search")}{flip("filters", "Filters")}{flip("views", "Saved views")}{flip("viewMenu", "View menu")}{flip("export", "Export")}</Group>
          <Group title="Columns">{flip("many", "All column types")}{flip("sortable", "Sort")}{flip("resizable", "Resize")}{flip("movable", "Move")}{flip("pin", "First column stays")}{flip("totals", "Totals")}</Group>
          <Group title="Rows">
            {flip("selectable", "Select, with actions")}{flip("rowActions", "Menu per row")}{flip("onRowClick", "Open on click")}{flip("expand", "Unfold")}{flip("edit", "Edit in place")}
            {choice("group", "Group by", [["none", "None"], ["status", "Status"], ["owner", "Owner"], ["date", "Month"]])}
          </Group>
          <Group title="Pages">{choice("paging", "Paging", [["pages", "Pages"], ["more", "Show more"], ["off", "All"]])}{s.paging !== "off" ? choice("pageSize", "Rows", [["10", "10"], ["25", "25"]]) : null}</Group>
          <Group title="Try">{choice("state", "State", [["data", "Data"], ["loading", "Loads"], ["empty", "Empty"], ["error", "Error"]])}{choice("width", "Width", [["full", "Desktop"], ["phone", "Phone"]])}{choice("language", "Language", [["en", "English"], ["de", "Deutsch"]])}</Group>
        </aside>
        <div className="grid min-w-0 gap-6">
          <div className={cn("min-w-0 transition-[max-width] duration-300", s.width === "phone" ? "mx-auto w-full max-w-[390px]" : "max-w-full")}>
            <DataTable key={`${s.many}${s.language}`} {...props} />
          </div>
          <div className="relative overflow-hidden bg-[#17191d] text-[#f4f5f6] squircle-lg">
            <Button size="sm" className="absolute top-3 right-3 bg-white/10 text-white hover:bg-white/20" onClick={() => copy(codeFor(s))}><Square2StackIcon />Copy</Button>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[21px]">{codeFor(s)}</pre>
          </div>
        </div>
      </div>
      <SidePanel open={open !== null} onOpenChange={(on) => { if (!on) setOpen(null) }}>
        {open ? <SidePanelContent title={open.title} meta={<span className="text-muted-foreground">{open.id} · {open.customer}</span>}><SidePanelSection title="Status">{open.status}</SidePanelSection><SidePanelSection title="Owner">{open.owner}</SidePanelSection></SidePanelContent> : null}
      </SidePanel>
    </main>
  )
}
