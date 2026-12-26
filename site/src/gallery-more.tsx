import * as React from "react"
import { AdjustmentsHorizontalIcon, ArrowDownTrayIcon, ArrowPathIcon, ArrowTopRightOnSquareIcon, Bars3Icon, BoldIcon, BookOpenIcon, BookmarkIcon, ArrowUturnLeftIcon, BriefcaseIcon, CheckCircleIcon, ExclamationTriangleIcon, FolderPlusIcon, PhotoIcon, TableCellsIcon, BuildingStorefrontIcon, CalculatorIcon, CalendarDaysIcon, CalendarIcon, ChatBubbleLeftIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ClipboardDocumentListIcon, ClockIcon, CubeIcon, DocumentDuplicateIcon, DocumentTextIcon, ExclamationCircleIcon, FolderIcon, ItalicIcon, LinkIcon, ListBulletIcon, MagnifyingGlassIcon, MinusIcon, NumberedListIcon, PencilIcon, PlusIcon, SparklesIcon, TrashIcon, UnderlineIcon } from "@heroicons/react/16/solid"

import { AspectRatio } from "../../components/aspect-ratio"
import { Avatar } from "../../components/avatar"
import { Breadcrumb, BreadcrumbLink, BreadcrumbMore, BreadcrumbPage } from "../../components/breadcrumb"
import { Button } from "../../components/button"
import { ButtonGroup, ButtonGroupText } from "../../components/button-group"
import { CalendarRange } from "../../components/calendar"
import { Card } from "../../components/card"
import { Carousel, CarouselItem } from "../../components/carousel"
import { CodeBlock } from "../../components/code-block"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger } from "../../components/context-menu"
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerTrigger } from "../../components/drawer"
import { Editor } from "../../components/editor"
import { EmailCode, EmailFrame, EmailText, EmailTitle } from "../../components/email"
import { Field } from "../../components/field"
import { Gantt, ganttSlack, type GanttTask } from "../../components/gantt"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../components/hover-card"
import { InputOTP } from "../../components/input-otp"
import { Gallery } from "../../components/lightbox"
import { List, ListRow } from "../../components/list"
import { Marker, MarkerAction } from "../../components/marker"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../components/menu"
import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger } from "../../components/menubar"
import { NavigationMenu, NavigationMenuContent, NavigationMenuEntry, NavigationMenuItem, NavigationMenuLink, NavigationMenuTrigger } from "../../components/navigation-menu"
import { Pagination } from "../../components/pagination"
import { Questionnaire, type QuestionnaireAnswers } from "../../components/questionnaire"
import { Resizable } from "../../components/resizable"
import { Ruler, RulerContent, RulerList, RulerTrigger } from "../../components/ruler"
import { Schedule, scheduleDays, type ScheduleEvent } from "../../components/schedule"
import { ScrollArea } from "../../components/scroll-area"
import { Slider, SliderField } from "../../components/slider"
import { Spinner } from "../../components/spinner"
import { toast } from "../../components/toast"
import { Toggle, ToggleGroup, ToggleGroupItem } from "../../components/toggle"
import { Tree, treeChildren, treePath, type TreeItem } from "../../components/tree"
import { Workload } from "../../components/workload"
import { Trace, TraceSource, TraceSources, TraceStep } from "../../components/trace"

const row = "flex flex-wrap items-center gap-3"
const euro = (value: number) => `€${value.toLocaleString("en-GB")}`
const say = (text: string) => () => { toast(text) }

function SliderDemo() {
  const [price, setPrice] = React.useState([800, 3200])
  return (
    <div className="grid gap-x-12 gap-y-7 sm:grid-cols-2">
      <Slider label="Volume" defaultValue={[62]} format={(value) => `${value} %`} />
      <Slider label="Price" value={price} onValueChange={setPrice} max={5000} step={100} minStepsBetweenThumbs={1} format={euro} thumbLabels={["Price from", "Price to"]} />
      <Slider label="People" defaultValue={[4]} min={1} max={6} dots />
      <SliderField label="Corners" defaultValue={14} max={40} format={(value) => `${value} px`} />
    </div>
  )
}
function OtpDemo() {
  const [code, setCode] = React.useState("481")
  const right = code === "481002", wrong = code.length === 6 && !right
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Field label="Code from the email" hint={right ? "Right. You are signed in." : "Try 481 002. Valid for 9 more minutes."} error={wrong ? "The code is wrong. Ask for a new one." : undefined}><InputOTP value={code} onValueChange={setCode} success={right} /></Field>
      <Field label="Code from the app"><InputOTP length={4} /></Field>
    </div>
  )
}
function ButtonGroupDemo() {
  const [count, setCount] = React.useState(2)
  return (
    <div className={row}>
      <ButtonGroup aria-label="Send">
        <Button variant="primary" onClick={say("Invoice sent")}>Send invoice</Button>
        <Menu><MenuTrigger asChild><Button variant="primary" size="icon" className="w-9" aria-label="More ways to send"><ChevronDownIcon /></Button></MenuTrigger><MenuContent align="end"><MenuItem icon={<ClockIcon />}>Send later</MenuItem><MenuItem icon={<ArrowDownTrayIcon />}>Download as PDF</MenuItem><MenuItem icon={<LinkIcon />}>Copy link</MenuItem></MenuContent></Menu>
      </ButtonGroup>
      <ButtonGroup aria-label="Day"><Button size="icon" aria-label="Back"><ChevronLeftIcon /></Button><Button>Today</Button><Button size="icon" aria-label="Forward"><ChevronRightIcon /></Button></ButtonGroup>
      <ButtonGroup aria-label="Pieces"><Button size="icon" aria-label="Less" disabled={count === 0} onClick={() => setCount(count - 1)}><MinusIcon /></Button><ButtonGroupText aria-live="polite">{count}</ButtonGroupText><Button size="icon" aria-label="More" onClick={() => setCount(count + 1)}><PlusIcon /></Button></ButtonGroup>
    </div>
  )
}
function ToggleDemo() {
  const [marks, setMarks] = React.useState(["bold"]), [list, setList] = React.useState("")
  const is = (name: string) => marks.includes(name)
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-border p-1.5">
        <ToggleGroup type="multiple" value={marks} onValueChange={setMarks} aria-label="Text"><ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon /></ToggleGroupItem><ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon /></ToggleGroupItem><ToggleGroupItem value="underline" aria-label="Underline"><UnderlineIcon /></ToggleGroupItem></ToggleGroup>
        <span aria-hidden className="mx-1.5 h-[18px] w-px bg-border" />
        <ToggleGroup type="single" value={list} onValueChange={setList} aria-label="List"><ToggleGroupItem value="disc" aria-label="Bullets"><ListBulletIcon /></ToggleGroupItem><ToggleGroupItem value="decimal" aria-label="Numbers"><NumberedListIcon /></ToggleGroupItem></ToggleGroup>
        <Toggle defaultPressed className="ml-auto"><BookmarkIcon />Pinned</Toggle>
      </div>
      <p className="px-4 pt-3.5 pb-4.5 underline-offset-[3px]" style={{ fontWeight: is("bold") ? 600 : undefined, fontStyle: is("italic") ? "italic" : undefined, textDecoration: is("underline") ? "underline" : undefined, display: list ? "list-item" : undefined, listStyle: list ? `${list} inside` : undefined }}>The wall behind the counter is not straight. We need 2 cm more on the left.</p>
    </Card>
  )
}
function MenubarDemo() {
  const [side, setSide] = React.useState(true)
  const menus: [string, [string, string][]][] = [["File", [["New order", "⌘ N"], ["Open", "⌘ O"], ["Save", "⌘ S"], ["Print", "⌘ P"]]], ["Edit", [["Undo", "⌘ Z"], ["Redo", "⇧ ⌘ Z"], ["Copy", "⌘ C"], ["Paste", "⌘ V"]]]]
  return (
    <Card className="overflow-hidden p-0">
      <Menubar className="border-b border-border">
        {menus.map(([name, list]) => <MenubarMenu key={name}><MenubarTrigger>{name}</MenubarTrigger><MenubarContent>{list.map(([label, keys]) => <MenubarItem key={label} shortcut={keys}>{label}</MenubarItem>)}</MenubarContent></MenubarMenu>)}
        <MenubarMenu><MenubarTrigger>View</MenubarTrigger><MenubarContent><MenubarItem shortcut="⌘ +">Larger</MenubarItem><MenubarItem shortcut="⌘ −">Smaller</MenubarItem><MenubarSeparator /><MenubarCheckboxItem checked={side} onCheckedChange={(next) => setSide(next === true)}>Sidebar</MenubarCheckboxItem></MenubarContent></MenubarMenu>
        <MenubarMenu><MenubarTrigger>Help</MenubarTrigger><MenubarContent><MenubarItem shortcut="?">Shortcuts</MenubarItem><MenubarItem>Write to support</MenubarItem></MenubarContent></MenubarMenu>
      </Menubar>
      <div className="flex h-32">{side ? <div className="w-32 border-r border-border bg-muted p-4 text-sm text-subtle-foreground">Sidebar</div> : null}<p className="p-4 text-sm text-subtle-foreground">Open a menu and move to the next one.</p></div>
    </Card>
  )
}

const pages = [
  { name: "Product", columns: 2 as const, links: [["Orders", "From measuring to handover", <ClipboardDocumentListIcon />], ["Calendar", "Dates for the whole team", <CalendarDaysIcon />], ["Invoices", "Write, send, remind", <DocumentTextIcon />], ["Assistant", "Asks before it guesses", <SparklesIcon />]] },
  { name: "Solutions", links: [["Shop fitting", "Counters, shelves, whole rooms", <BuildingStorefrontIcon />], ["Furniture", "Single pieces and small series", <CubeIcon />]] },
  { name: "Help", links: [["Guides", "Explained step by step", <BookOpenIcon />], ["Contact", "We answer the same day", <ChatBubbleLeftIcon />]] },
] as { name: string; columns?: 2; links: [string, string, React.ReactNode][] }[]

function NavigationDemo() {
  const stay = (event: React.SyntheticEvent) => event.preventDefault()
  return (
    <div className="grid h-[68px] grid-cols-[1fr_auto_1fr] items-center gap-3 border border-border bg-card px-4 squircle-xl max-md:grid-cols-[1fr_auto]">
      <span className="flex items-center gap-2.5 font-semibold"><span aria-hidden className="grid size-7 place-items-center rounded-[9px] bg-primary text-sm text-primary-foreground">S</span>Studio</span>
      <NavigationMenu className="max-md:hidden" aria-label="Example">
        {pages.map(({ name, columns, links }) => <NavigationMenuItem key={name}><NavigationMenuTrigger>{name}</NavigationMenuTrigger><NavigationMenuContent columns={columns}>{links.map(([title, text, icon]) => <NavigationMenuEntry key={title} href="#" onClick={stay} title={title} description={text} icon={icon} />)}</NavigationMenuContent></NavigationMenuItem>)}
        <NavigationMenuItem><NavigationMenuLink href="#" onClick={stay}>Prices</NavigationMenuLink></NavigationMenuItem>
      </NavigationMenu>
      <span className="flex justify-end gap-1.5">
        <Button size="sm" variant="primary">Sign in</Button>
        <Drawer>
          <DrawerTrigger asChild><Button size="icon-sm" aria-label="Menu" className="md:hidden"><Bars3Icon /></Button></DrawerTrigger>
          <DrawerContent title="Studio"><DrawerBody>{pages.map(({ name, links }) => <div key={name}><p className="text-sm text-subtle-foreground">{name}</p>{links.map(([title]) => <DrawerClose key={title} asChild><a href="#" onClick={stay} className="block rounded-sm py-1.5 font-strong outline-ring focus-visible:outline-2">{title}</a></DrawerClose>)}</div>)}</DrawerBody></DrawerContent>
        </Drawer>
      </span>
    </div>
  )
}
function PaginationDemo() {
  const [page, setPage] = React.useState(5)
  return <div className="flex flex-wrap items-center gap-x-10 gap-y-5"><Pagination page={page} pages={12} onPageChange={setPage} /><Pagination compact className="w-72" page={page} pages={12} onPageChange={setPage} /></div>
}
const woods = [["Oak", "Hard and warm, darker over the years", "#c9a26b"], ["Ash", "Light and tough, clear grain", "#e2d3b4"], ["Walnut", "Dark and calm, for single pieces", "#6d4a34"], ["Cherry", "Reddish and smooth, darkens quickly", "#b0714a"], ["Maple", "Almost white, very even", "#ecdfc8"], ["Smoked oak", "Deep brown without stain", "#4a372a"]]
function QuestionnaireDemo() {
  const [answers, setAnswers] = React.useState<QuestionnaireAnswers | null>(null)
  if (answers) return <Card className={row}><span className="flex-1">Thanks, I am writing the offer now. {Object.values(answers).flatMap(({ picked, other }) => [...picked, ...(other ? [other] : [])]).join(", ")}</span><Button size="sm" onClick={() => setAnswers(null)}>Again</Button></Card>
  return (
    <Questionnaire
      className="max-w-[560px]"
      onDone={setAnswers}
      questions={[
        { id: "wood", question: "Which wood should I price?", options: [{ value: "Oak", label: "Oak", description: "Hard and warm, 40 mm thick" }, { value: "Ash", label: "Ash", description: "Lighter and a little cheaper" }, { value: "Both woods", label: "Compare both", description: "Two prices in one offer" }] },
        { id: "extras", question: "What should be included?", multiple: true, options: [{ value: "Delivery", label: "Delivery" }, { value: "Assembly", label: "Assembly", description: "Two people, three days" }, { value: "Oil for care", label: "Oil for care" }] },
        { id: "length", question: "How long may it be?", other: false, options: [{ value: "One page", label: "One page", description: "Price, scope, date" }, { value: "Detailed", label: "Detailed", description: "With drawings and a list of materials" }] },
      ]}
    />
  )
}
function TraceDemo() {
  const [at, setAt] = React.useState(3)
  React.useEffect(() => { if (at >= 5 || at === 3) return; const timer = setTimeout(() => setAt(at === 2 ? 3.5 : Math.floor(at) + 1), 1100); return () => clearTimeout(timer) }, [at])
  const now = Math.floor(at), done = now >= 5
  const steps = [
    { title: "Searched orders", busy: "Searching orders", time: "0.8 s", icon: <MagnifyingGlassIcon /> },
    { title: "Read 3 files", busy: "Reading files", time: "2.1 s", icon: <DocumentTextIcon />, files: ["measurements-linde.pdf", "window.jpg", "prices-oak.xlsx"] },
    { title: "Calendar did not answer, trying later", busy: "Asking the calendar", error: true },
    { title: "Calculated the price", busy: "Calculating the price", time: "1.4 s", icon: <CalculatorIcon /> },
    { title: "Wrote the offer", busy: "Writing the offer", time: "6.2 s", files: ["offer-2026-114"], end: true },
  ]
  return (
    <div className="grid justify-items-start gap-5">
      <Trace busy={!done} defaultOpen title={done ? "Finished in 11 seconds, 5 steps" : "Working on your offer"}>
        {steps.slice(0, now + 1).map((step, index) => index === now ? <TraceStep key={index} status="busy" title={step.busy} /> : <TraceStep key={index} status={step.error ? "error" : step.end ? "complete" : "done"} icon={step.icon} title={step.title} time={step.time}>{step.files ? <TraceSources>{step.files.map((file) => <TraceSource key={file} href="#" onClick={(event) => event.preventDefault()}>{file}</TraceSource>)}</TraceSources> : null}</TraceStep>)}
      </Trace>
      <Button size="sm" onClick={() => setAt(0)}><ArrowPathIcon />Play again</Button>
    </div>
  )
}

function ScheduleDemo() {
  const [events, setEvents] = React.useState<ScheduleEvent[]>(() => {
    const [monday] = scheduleDays(new Date(), "week"), at = (day: number, hour: number) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day, 0, hour * 60)
    return ([[0, 9, 2, "Cut the counter", "a"], [1, 8.5, 3, "Edges and sanding", "a"], [1, 10, 1.5, "Measure the practice", "b"], [2, 11, 2, "Team meeting", "c"], [3, 9, 3.5, "Oil the surface", "b"], [4, 8, 4, "Set up Café Linde", "a"]] as const).map(([day, hour, length, title, group], index) => ({ id: String(index), title, group, start: at(day, hour), end: at(day, hour + length) }))
  })
  const [narrow] = React.useState(() => innerWidth < 700)
  return (
    <Card className="overflow-hidden p-0">
      <Schedule date={narrow ? events[2].start : new Date()} view={narrow ? "day" : "week"} hours={[8, 14]} language="en-GB" events={events} groups={[{ id: "a", name: "Jonas" }, { id: "b", name: "Mei" }, { id: "c", name: "Mara" }]}
        onEventChange={(next) => setEvents(events.map((event) => (event.id === next.id ? next : event)))}
        onCreate={(start, end) => { const id = `new-${start.getTime()}`; setEvents([...events, { id, title: "New event", start, end, group: "c" }]); return id }}
        renderDetails={(event, close) => <div className="grid gap-3"><p className="font-strong">{event.title}</p><Button size="sm" onClick={() => { setEvents(events.filter((other) => other.id !== event.id)); close() }}><TrashIcon />Delete</Button></div>} />
    </Card>
  )
}
function WorkloadDemo() {
  const [monday] = React.useState(() => scheduleDays(new Date(), "week")[0])
  const days = [8, 6, 6, 5, 6, 3, 6, 0, 2, 0].map((planned, index) => ({ date: new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index + (index > 4 ? 2 : 0)), planned, capacity: index === 7 ? 0 : index % 5 === 4 ? 6 : 8 }))
  const [day, setDay] = React.useState(days[3].date)
  const picked = days.find(({ date }) => date.getTime() === day.getTime())!, room = picked.capacity - picked.planned
  return <Card className="grid max-w-[560px] gap-4 p-5"><Workload aria-label="The next two weeks" language="en-GB" days={days} value={day} onValueChange={setDay} /><p aria-live="polite" className="text-muted-foreground">{day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}: {picked.capacity === 0 ? "not here" : room > 0 ? `${room} hours free` : "full"}</p></Card>
}
const note = `<h1>Measuring at Café Linde</h1><p>We were on site with Lena today. The counter gets <strong>3.12 m wide</strong> and stands with its back to the window. Water comes from the left, power from below.</p><h2>Still open</h2><ul data-checklist><li data-done>Sizes of the window front</li><li>Agree on the color of the back wall</li><li>Three lamps instead of two?</li></ul><blockquote>“The counter may look like a workshop. As long as people get past it.”</blockquote><p>The draft is in <a href="https://example.com/plans">Plans</a>. Tuana works out the wood until Friday.</p>`
function EditorDemo() {
  const [status, setStatus] = React.useState("Saved")
  React.useEffect(() => { if (status === "Saved") return; const timer = setTimeout(() => setStatus("Saved"), 800); return () => clearTimeout(timer) }, [status])
  return <Editor label="Notes" defaultValue={note} status={status} onValueChange={() => setStatus("Saving ...")} />
}
const files: TreeItem[] = [
  { id: "linde", name: "Café Linde", folder: true }, { id: "plans", name: "Plans", parent: "linde", folder: true }, { id: "p1", name: "Counter from above.pdf", parent: "plans" }, { id: "p2", name: "Counter from the front.pdf", parent: "plans" }, { id: "p3", name: "Wood list.xlsx", parent: "plans", icon: <TableCellsIcon /> },
  { id: "photos", name: "Photos", parent: "linde", folder: true }, { id: "f1", name: "Empty room.jpg", parent: "photos", icon: <PhotoIcon /> }, { id: "f2", name: "Window front.jpg", parent: "photos", icon: <PhotoIcon /> }, { id: "a1", name: "Offer.pdf", parent: "linde" },
  { id: "seidel", name: "Practice Dr. Seidel", folder: true }, { id: "s1", name: "Sketch.jpg", parent: "seidel", icon: <PhotoIcon /> }, { id: "drafts", name: "Templates", folder: true }, { id: "v1", name: "Invoice.docx", parent: "drafts" },
]
function TreeDemo() {
  const [items, setItems] = React.useState(files), [open, setOpen] = React.useState(["linde", "plans"]), [id, setId] = React.useState("plans"), [editing, setEditing] = React.useState<string | null>(null)
  const item = items.find((entry) => entry.id === id)!, folder = item.folder ? item : items.find((entry) => entry.id === item.parent), inside = treeChildren(items, folder?.id ?? null)
  const add = () => { const next = `new-${Date.now()}`; setItems([...items, { id: next, name: "New folder", folder: true, parent: folder?.id ?? null }]); if (folder) setOpen([...open, folder.id]); setId(next); setEditing(next) }
  return (
    <Card className="grid overflow-hidden p-0 sm:grid-cols-[300px_minmax(0,1fr)]">
      <div className="border-border p-3 max-sm:border-b sm:border-r">
        <div className="flex items-center justify-between pb-2 pl-2.5"><p className="font-strong">Files</p><Button variant="ghost" size="icon-sm" aria-label="New folder" onClick={add}><FolderPlusIcon /></Button></div>
        <Tree aria-label="Files" items={items} open={open} onOpenChange={setOpen} selected={id} onSelect={(entry) => setId(entry.id)} editing={editing} onEditingChange={setEditing}
          onMove={(moved, parent) => { const before = items; setItems(items.map((entry) => (entry.id === moved ? { ...entry, parent } : entry))); toast("Moved", { action: { label: "Undo", onClick: () => setItems(before) } }) }}
          onRename={(changed, name) => setItems((list) => list.map((entry) => (entry.id === changed ? { ...entry, name } : entry)))} />
      </div>
      <div className="p-5"><p className="text-sm text-subtle-foreground">{treePath(items, folder?.id).map((entry) => entry.name).join(" / ") || "Files"}</p><p className="mt-1 text-heading">{item.name}</p><ul className="mt-4 grid gap-1 text-muted-foreground">{inside.map((entry) => <li key={entry.id} className={entry.id === id ? "font-strong text-foreground" : undefined}>{entry.name}</li>)}</ul>{inside.length ? null : <p className="text-muted-foreground">Nothing in here yet. Drag a file onto the folder.</p>}</div>
    </Card>
  )
}
function GanttDemo() {
  const [monday] = React.useState(() => scheduleDays(new Date(), "week")[0])
  const at = (days: number) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - 7 + days)
  const plan: GanttTask[] = [
    { id: "measure", title: "Measuring", start: at(0), days: 2, progress: 100, person: "Tuana Sari" }, { id: "plans", title: "Draw plans", start: at(2), days: 3, progress: 100, person: "Tuana Sari", after: ["measure"] }, { id: "wood", title: "Order wood", start: at(4), days: 4, progress: 100, person: "Mara Vogt", after: ["plans"] },
    { id: "counter", title: "Build the counter", start: at(8), days: 9, progress: 35, person: "Jonas Reil", after: ["wood"] }, { id: "shelves", title: "Build shelves", start: at(11), days: 7, person: "Mara Vogt", after: ["wood"] }, { id: "oil", title: "Oil and dry", start: at(18), days: 4, person: "Jonas Reil", after: ["counter", "shelves"] }, { id: "setup", title: "Set up on site", start: at(24), days: 5, person: "Jonas Reil", after: ["oil"] },
  ]
  const [tasks, setTasks] = React.useState(plan)
  const goal = { title: "Opening", date: at(32) }, left = ganttSlack(tasks, goal.date), days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><p role="status" className="flex items-center gap-2 font-strong [&_svg]:size-4">{left >= 0 ? <CheckCircleIcon className="text-success" /> : <ExclamationTriangleIcon className="text-destructive" />}{left > 0 ? `${days(left)} to spare until the opening` : left === 0 ? "Just in time, nothing to spare" : `${days(-left)} too late for the opening`}</p><Button size="sm" disabled={tasks.every((task, index) => task.days === plan[index].days && task.start.getTime() === plan[index].start.getTime())} onClick={() => setTasks(plan)}><ArrowUturnLeftIcon />Start over</Button></div>
      <Card className="overflow-hidden p-0"><Gantt tasks={tasks} onTasksChange={setTasks} goal={goal} /></Card>
    </div>
  )
}
const EmailDemo = () => <div data-theme="light" className="overflow-hidden border border-border bg-background squircle-xl"><div className="mx-auto max-w-[620px]"><EmailFrame brand="Studio" footer="Studio, Werkhof 4, Leipzig"><EmailTitle>Your code to sign in</EmailTitle><EmailCode>482 915</EmailCode><EmailText>It works for ten minutes. You did not try to sign in? Then delete this mail.</EmailText></EmailFrame></div></div>
const pictures = [["counter", "Counter Café Linde", "Oiled oak, 3.12 m", "Counter made of oak below three lamps"], ["shelf-oak", "Shelf for a bookshop", "Four boards, two boxes", "Shelf with books"], ["table-oak", "Table for eight", "A top from a single trunk", "Long table with a bowl of fruit"], ["bench-walnut", "Bench in the hallway", "Room for shoes below", "Bench with two cushions"], ["joint", "Dovetails by hand", "Hold without glue", "Two boards joined by dovetails"], ["workshop", "Our workbench", "In use since 1998", "Workbench below a window"]].map(([name, title, description, alt]) => ({ src: `./samples/${name}.svg`, title, description, alt }))
const stations = [["request", "Request", "Someone writes to you."], ["measuring", "Measuring", "You look at it on site."], ["offer", "Offer", "They know what it costs."], ["making", "Making", "The workshop gets going."], ["invoice", "Invoice", "And it is paid."]]

const code = `import { Slider } from "./slider"

export function Price() {
  const [value, setValue] = useState([800, 3200])
  // Steps of 100 are exact enough here.
  return <Slider value={value} step={100} onValueChange={setValue} />
}`
const customers = [["Lena Kurz", 3], ["Daniel Okafor", 1], ["Mei Lin Chen", 2], ["Tomás Herrera", 5], ["Aisha Bello", 1], ["Lucas Moreau", 2], ["Hannah Weiss", 4], ["Kenji Sato", 1], ["Emil Brandt", 2], ["Olivia Brooks", 1]] as const

export const moreDemos: Record<string, React.ReactNode> = {
  editor: <EditorDemo />,
  tree: <TreeDemo />,
  gantt: <GanttDemo />,
  lightbox: <Gallery images={pictures} />,
  email: <EmailDemo />,
  schedule: <ScheduleDemo />,
  ruler: <Card className="overflow-hidden p-0"><Ruler defaultValue="measuring"><RulerList aria-label="Stations">{stations.map(([value, name]) => <RulerTrigger key={value} value={value}>{name}</RulerTrigger>)}</RulerList>{stations.map(([value, name, text]) => <RulerContent key={value} value={value} className="px-6 py-7"><p className="text-heading">{name}</p><p className="mt-1 text-muted-foreground">{text}</p></RulerContent>)}</Ruler></Card>,
  workload: <WorkloadDemo />,
  "navigation-menu": <NavigationDemo />,
  breadcrumb: <Breadcrumb><BreadcrumbLink href="#">Orders</BreadcrumbLink><BreadcrumbMore><MenuItem>Leipzig</MenuItem><MenuItem>Restaurants</MenuItem></BreadcrumbMore><BreadcrumbLink href="#">Café Linde</BreadcrumbLink><BreadcrumbPage>Measurements</BreadcrumbPage></Breadcrumb>,
  pagination: <PaginationDemo />,
  menubar: <MenubarDemo />,
  "context-menu": (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-44 place-items-center border-[1.5px] border-dashed border-input p-6 outline-none squircle-lg select-none">
        <Card className="w-60"><p className="font-strong">Offer Café Linde</p><p className="text-sm text-subtle-foreground">Right click, or press and hold</p></Card>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem icon={<ArrowTopRightOnSquareIcon />} shortcut="↵">Open</ContextMenuItem>
        <ContextMenuItem icon={<PencilIcon />} shortcut="F2">Rename</ContextMenuItem>
        <ContextMenuItem icon={<DocumentDuplicateIcon />} shortcut="⌘ D">Duplicate</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub><ContextMenuSubTrigger icon={<FolderIcon />}>Move to</ContextMenuSubTrigger><ContextMenuSubContent><ContextMenuItem>Leipzig</ContextMenuItem><ContextMenuItem>Halle</ContextMenuItem></ContextMenuSubContent></ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem icon={<TrashIcon />} destructive shortcut="⌫" onSelect={say("This is a demo")}>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  "hover-card": (
    <p>Please agree on the size with{" "}
      <HoverCard>
        <HoverCardTrigger href="#" onClick={(event) => event.preventDefault()}>Jonas Reil</HoverCardTrigger>
        <HoverCardContent>
          <div className="flex items-center gap-3"><Avatar name="Jonas Reil" className="size-10 text-sm" /><div><p className="text-base font-strong">Jonas Reil</p><p className="text-subtle-foreground">Carpenter, Leipzig</p></div></div>
          <div className="mt-3.5 grid gap-1.5 text-muted-foreground [&_svg]:size-4 [&_svg]:text-subtle-foreground"><p className="flex items-center gap-2"><BriefcaseIcon />3 open orders</p><p className="flex items-center gap-2"><CalendarIcon />Free tomorrow from 14:00</p></div>
          <div className="mt-4 flex gap-2"><Button size="sm" className="flex-1">Message</Button><Button size="sm" className="flex-1">Call</Button></div>
        </HoverCardContent>
      </HoverCard>{" "}before we order.
    </p>
  ),
  drawer: (
    <Drawer>
      <DrawerTrigger asChild><Button>Open drawer</Button></DrawerTrigger>
      <DrawerContent title="Measuring at Café Linde" description="Tuesday, 29 December, 09:30">
        <DrawerBody><List><ListRow action="Lindenstraße 12">Place</ListRow><ListRow action="Lena Kurz">Customer</ListRow><ListRow action="1 hour">Length</ListRow></List></DrawerBody>
        <DrawerFooter><DrawerClose asChild><Button variant="primary" onClick={() => toast.success("Date confirmed")}>Confirm date</Button></DrawerClose><DrawerClose asChild><Button>Move</Button></DrawerClose></DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  slider: <SliderDemo />,
  "input-otp": <OtpDemo />,
  "button-group": <ButtonGroupDemo />,
  toggle: <ToggleDemo />,
  calendar: <Card className="max-w-[540px] overflow-hidden p-0"><CalendarRange language="en-GB" defaultValue={{ from: new Date(2026, 11, 28), to: new Date(2027, 0, 7) }} presets={[{ label: "Today", from: new Date(2026, 11, 26), to: new Date(2026, 11, 26) }, { label: "This week", from: new Date(2026, 11, 21), to: new Date(2026, 11, 27) }, { label: "Holidays", from: new Date(2026, 11, 28), to: new Date(2027, 0, 7) }, { label: "December", from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) }]} /></Card>,
  carousel: <Carousel title="Woods">{woods.map(([name, text, color]) => <CarouselItem key={name}><Card className="overflow-hidden p-0"><div aria-hidden className="h-40" style={{ background: `repeating-linear-gradient(94deg, rgba(0,0,0,.05) 0 2px, transparent 2px 13px), repeating-linear-gradient(91deg, rgba(255,255,255,.07) 0 5px, transparent 5px 31px), ${color}` }} /><div className="p-4"><h3 className="font-strong">{name}</h3><p className="text-sm text-subtle-foreground">{text}</p></div></Card></CarouselItem>)}</Carousel>,
  "aspect-ratio": <div className="grid grid-cols-[1.78fr_1fr_.75fr] items-end gap-3 text-sm text-muted-foreground">{([[16 / 9, "16 : 9"], [1, "1 : 1"], [3 / 4, "3 : 4"]] as const).map(([ratio, name]) => <AspectRatio key={name} ratio={ratio} className="grid place-items-center">{name}</AspectRatio>)}</div>,
  "code-block": <div className="grid gap-4"><CodeBlock title="price.tsx" highlight={[6]} code={code} /><CodeBlock language="shell" numbers={false} code="npx stillo add slider pagination" /></div>,
  "scroll-area": <Card className="p-0"><ScrollArea label="Customers" className="h-56"><ul className="py-1.5">{customers.map(([name, count]) => <li key={name} className="flex items-center justify-between px-5 py-2"><span>{name}</span><span className="text-sm text-subtle-foreground">{count} {count === 1 ? "order" : "orders"}</span></li>)}</ul></ScrollArea></Card>,
  resizable: <Card className="overflow-hidden p-0"><Resizable defaultSize={38} className="h-56"><div className="h-full bg-muted px-5 py-4"><p className="font-strong">Orders</p><p className="text-sm text-subtle-foreground">12 open</p></div><div className="px-5 py-4"><p className="font-strong">Café Linde</p><p className="text-sm text-subtle-foreground">Drag the line, use the arrow keys or double click to set it back.</p></div></Resizable></Card>,
  questionnaire: <QuestionnaireDemo />,
  trace: <TraceDemo />,
  marker: <div className="mx-auto grid max-w-[600px] gap-5"><Marker line icon={<AdjustmentsHorizontalIcon />}>“Thorough” answers from here on</Marker><Marker icon={<DocumentTextIcon />}>You added “measurements-linde.pdf”</Marker><Marker tone="destructive" icon={<ExclamationCircleIcon />} action={<MarkerAction onClick={say("This is a demo")}>Connect again</MarkerAction>}>Connection lost</Marker></div>,
  spinner: <div className="flex flex-wrap items-center gap-6 text-subtle-foreground"><Spinner label="Loading" className="size-5" /><Spinner /><Button variant="primary" disabled aria-busy><Spinner />Sending</Button><Button disabled aria-busy><Spinner />Loading</Button></div>,
}
