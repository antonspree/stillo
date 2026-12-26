import * as React from "react"
import { ArrowDownTrayIcon, CheckIcon, ChevronDownIcon, ClockIcon, DocumentTextIcon, EllipsisHorizontalIcon, ExclamationCircleIcon, GlobeAltIcon, InboxIcon, LockClosedIcon, MagnifyingGlassIcon, PencilIcon, PlusIcon, Square2StackIcon, TrashIcon } from "@heroicons/react/16/solid"
import { CalendarDaysIcon as CalendarDaysOutline, CalendarIcon, ClipboardDocumentListIcon, DocumentTextIcon as DocumentTextOutline, HomeIcon, InboxIcon as InboxOutline, TrashIcon as TrashOutline, UsersIcon } from "@heroicons/react/24/outline"

import registry from "../../registry.json"
import { Avatar, AvatarGroup } from "../../components/avatar"
import { Badge } from "../../components/badge"
import { Button } from "../../components/button"
import { Card } from "../../components/card"
import { Checkbox, ChoiceLabel, Radio, RadioGroup, Switch } from "../../components/choice"
import { Combobox } from "../../components/combobox"
import { Confirm } from "../../components/confirm"
import { DatePicker, DateRangePicker } from "../../components/date-picker"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "../../components/dialog"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandTrigger } from "../../components/command"
import { Dock, DockDocument, DockItem, DockSeparator, DockSettings } from "../../components/dock"
import { EmptyState } from "../../components/empty-state"
import { Field } from "../../components/field"
import { Input, PrefixInput, Textarea } from "../../components/input"
import { List, ListButton, ListRow } from "../../components/list"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "../../components/menu"
import { Segment, SegmentItem } from "../../components/segment"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/select"
import { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarUser } from "../../components/sidebar"
import { SidePanel, SidePanelContent, SidePanelSection, SidePanelTrigger } from "../../components/side-panel"
import { Skeleton } from "../../components/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/table"
import { TabNav, TabNavLink } from "../../components/tabs"
import { Timeline, TimelineGroup } from "../../components/timeline"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/tooltip"
import { Topbar, TopbarLabel, TopbarLink } from "../../components/topbar"
import { Glide } from "../../components/glide"
import { toast } from "../../components/toast"
import { Command } from "./command"
import { moreDemos } from "./gallery-more"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/accordion"
import { Callout } from "../../components/callout"
import { Chart, Sparkline } from "../../components/chart"
import { Chat, ChatMessage, useChat } from "../../components/chat"
import { Checklist } from "../../components/checklist"
import { ChoiceCard, ChoiceCards } from "../../components/choice-card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../components/collapsible"
import { Dropzone, FileItem, FileList, ImageInput } from "../../components/dropzone"
import { FormActions, FormGrid, FormSection } from "../../components/form"
import { CopyInput, IconInput, PasswordInput } from "../../components/input"
import { Kbd, KbdGroup } from "../../components/kbd"
import { Notifications } from "../../components/notifications"
import { Popover, PopoverContent, PopoverTrigger } from "../../components/popover"
import { Progress, ProgressParts, ProgressRing } from "../../components/progress"
import { Prompt, PromptAdd, PromptMenu, PromptSuggestion, PromptSuggestions, PromptToggle } from "../../components/prompt"
import { Separator } from "../../components/separator"
import { SidebarSection, SidebarSwitcher, SidebarTree, SidebarTreeItem } from "../../components/sidebar-parts"
import { Stat, StatGroup } from "../../components/stat"
import { Step, StepBar, Steps } from "../../components/steps"
import { Tile, TileGrid } from "../../components/tile"

const people = ["Mara Vogt", "Jonas Reil", "Tuana Sari", "Emil Brandt", "Lena Kurz", "Noah Winter"].map((label) => ({ value: label, label }))
const row = "flex flex-wrap items-center gap-2"

function VisibilityMenu() {
  const [value, setValue] = React.useState("Public")
  return (
    <Menu>
      <MenuTrigger asChild><Button size="sm"><GlobeAltIcon />{value}<ChevronDownIcon /></Button></MenuTrigger>
      <MenuContent className="w-64">
        <MenuRadioGroup value={value} onValueChange={setValue}>
          <MenuRadioItem value="Public" icon={<GlobeAltIcon />} description="Everyone with the link can see it.">Public</MenuRadioItem>
          <MenuRadioItem value="Team only" icon={<LockClosedIcon />} description="Only members who are signed in.">Team only</MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}
function DateDemo() {
  const [date, setDate] = React.useState(new Date(2026, 11, 29, 9, 30))
  return <Field label="Date" ><DatePicker withTime language="en-GB" value={date} onValueChange={setDate} /></Field>
}
function PeriodDemo() {
  const [range, setRange] = React.useState({ from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) })
  return <Field label="Period"><DateRangePicker language="en-GB" value={range} onValueChange={setRange} presets={[{ label: "December", from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) }, { label: "This year", from: new Date(2026, 0, 1), to: new Date(2026, 11, 31) }]} /></Field>
}
function ComboboxDemo() {
  const [person, setPerson] = React.useState("Mara Vogt")
  return <Field label="Assigned to" className="max-w-72"><Combobox options={people} value={person} onValueChange={setPerson} searchPlaceholder="Search people" /></Field>
}
function TabsDemo() {
  const [tab, setTab] = React.useState("Account")
  return <TabNav aria-label="Example">{["Account", "Payment", "Team"].map((name) => <TabNavLink key={name} href="#tabs" active={tab === name} onClick={(event) => { event.preventDefault(); setTab(name) }}>{name}</TabNavLink>)}</TabNav>
}

const areas = [
  ["Home", <HomeIcon />], ["Inbox", <InboxOutline />], ["Orders", <ClipboardDocumentListIcon />], ["Calendar", <CalendarIcon />], ["Customers", <UsersIcon />],
] as const

function DockDemo() {
  const [active, setActive] = React.useState("Orders")
  const item = (name: string) => ({ label: name, active: active === name, onClick: () => setActive(name) })
  return (
    <div className="relative flex h-[600px] flex-col items-center overflow-hidden border border-border bg-background pt-10 squircle-lg">
      <span className="text-title">{active}</span>
      <span className="mt-1 text-muted-foreground max-sm:hidden">Right click the dock to move it</span>
      <Dock attach="container" aria-label="Example">
        {areas.map(([name, icon]) => <DockItem key={name} {...item(name)} badge={name === "Inbox" ? 3 : undefined}>{icon}</DockItem>)}
        <DockSeparator className="max-sm:hidden" />
        <DockItem {...item("Quote Café Linde")} className="max-sm:hidden"><DockDocument tone="success" /></DockItem>
        <DockItem {...item("Invoice Dr. Seidel")} className="max-sm:hidden"><DockDocument tone="warning" /></DockItem>
        <DockSeparator />
        <DockSettings />
      </Dock>
    </div>
  )
}

const papers = ["Quote Café Linde", "Invoice Dr. Seidel"]
const Mark = () => <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-[15px] font-semibold text-primary-foreground [corner-shape:squircle]">S</span>

function Jump({ open, setOpen, go }: { open: boolean; setOpen: (open: boolean) => void; go: (name: string) => void }) {
  const pick = (name: string) => () => { go(name); setOpen(false) }
  return (
    <CommandDialog open={open} onOpenChange={setOpen} shortcut={false}>
      <CommandInput placeholder="Where to?" />
      <CommandList>
        <CommandEmpty>Nothing here by that name. Try a customer.</CommandEmpty>
        <CommandGroup>{areas.map(([name, icon]) => <CommandItem key={name} onSelect={pick(name)}>{icon}{name}</CommandItem>)}</CommandGroup>
        <CommandGroup heading="Open">{papers.map((name) => <CommandItem key={name} onSelect={pick(name)}><DocumentTextOutline />{name}</CommandItem>)}</CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}

const canvas = "relative h-[560px] overflow-hidden border border-border bg-background squircle-lg"

function SidebarDemo() {
  const [active, setActive] = React.useState("Orders")
  const [open, setOpen] = React.useState(false)
  const item = (name: string, icon: React.ReactNode) => (
    <SidebarMenuItem key={name}>
      <SidebarMenuButton isActive={active === name} tooltip={name} onClick={() => setActive(name)}>{icon}<span>{name}</span></SidebarMenuButton>
      {name === "Inbox" ? <SidebarMenuBadge>3</SidebarMenuBadge> : null}
    </SidebarMenuItem>
  )
  return (
    <div className={canvas}>
      <SidebarProvider className="h-full [--sidebar-height:100%]">
        <Sidebar>
          <SidebarHeader><Mark /><SidebarLabel>Studio</SidebarLabel></SidebarHeader>
          <CommandTrigger className="mb-2.5 shrink-0 pl-3.5" onClick={() => setOpen(true)} />
          <SidebarContent>
            <SidebarGroup><SidebarMenu>{areas.map(([name, icon]) => item(name, icon))}</SidebarMenu></SidebarGroup>
            <SidebarGroup><SidebarGroupLabel>Open</SidebarGroupLabel><SidebarMenu>{papers.map((name) => item(name, <DocumentTextOutline />))}</SidebarMenu></SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarCollapse />
            <SidebarUser><Avatar name="Mara Vogt" size="sm" /><SidebarLabel>Mara Vogt</SidebarLabel></SidebarUser>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex items-start gap-3 p-8"><SidebarTrigger /><span className="text-title">{active}</span></SidebarInset>
      </SidebarProvider>
      <Jump open={open} setOpen={setOpen} go={setActive} />
    </div>
  )
}

function TopbarDemo() {
  const [active, setActive] = React.useState("Orders")
  const [open, setOpen] = React.useState(false)
  return (
    <div className={`${canvas} h-[240px]!`}>
      <Topbar brand={<><Mark /><TopbarLabel>Studio</TopbarLabel></>} actions={<><CommandTrigger onClick={() => setOpen(true)} /><Avatar name="Mara Vogt" size="sm" /></>}>
        {areas.map(([name, icon]) => <TopbarLink key={name} asChild icon={icon} badge={name === "Inbox" ? 3 : undefined} active={active === name}><button type="button" onClick={() => setActive(name)}>{name}</button></TopbarLink>)}
      </Topbar>
      <p className="p-8 text-title">{active}</p>
      <Jump open={open} setOpen={setOpen} go={setActive} />
    </div>
  )
}

function CommandDemo() {
  const [open, setOpen] = React.useState(false)
  return <><CommandTrigger className="w-56" onClick={() => setOpen(true)} /><CommandDialog open={open} onOpenChange={setOpen}><CommandInput placeholder="Where to?" /><CommandList><CommandEmpty>Nothing here by that name. Try a customer.</CommandEmpty>{areas.map(([name, icon]) => <CommandItem key={name} onSelect={() => { setOpen(false); toast(`Opened ${name}`) }}>{icon}{name}</CommandItem>)}</CommandList></CommandDialog></>
}

function GlideDemo() {
  const [active, setActive] = React.useState("Day")
  return <div className="relative flex w-fit gap-1"><Glide />{["Day", "Week", "Month"].map((name) => <button key={name} type="button" aria-current={active === name ? "page" : undefined} onClick={() => setActive(name)} className="relative h-10 rounded-md px-4 font-strong text-muted-foreground outline-ring focus-visible:outline-2 aria-[current=page]:text-foreground">{name}</button>)}</div>
}

const more = () => toast("This is a demo")
const dots = (label: string) => <Menu><MenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={label}><EllipsisHorizontalIcon /></Button></MenuTrigger><MenuContent align="end"><MenuItem icon={<PencilIcon />} onSelect={more}>Rename</MenuItem><MenuItem icon={<TrashIcon />} destructive onSelect={more}>Delete</MenuItem></MenuContent></Menu>
const week = ([["Mon", 2100, 1900, 5, 3], ["Tue", 2900, 2200, 7, 4], ["Wed", 2450, 2600, 6, 3], ["Thu", 3300, 2400, 8, 4], ["Fri", 3900, 3100, 9, 5], ["Sat", 2300, 2050, 5, 2], ["Sun", 1470, 1520, 2, 1]] as const).map(([day, now, before, repairs, builds]) => ({ day, now, before, repairs, builds }))
const euro = (value: number) => `€${value.toLocaleString("en-GB")}`
const link = "rounded-sm font-strong text-brand outline-ring hover:underline focus-visible:outline-2"

function ChatDemo() {
  const chat = useChat({
    initial: [
      { id: "1", from: "me", text: "What should I watch out for with an oak counter?" },
      { id: "2", from: "assistant", seconds: 4, thinking: "Main risks: marks from iron, movement across the grain, care by the customer.", text: "Three things:\n\n1. **Iron and water** leave black marks. Use stainless steel screws.\n2. **Movement.** A top of 70 cm moves up to 5 mm over the year.\n3. **Care.** Give the customer a small bottle of oil." },
    ],
    async *reply(_, { signal, think }) {
      think("No model is connected here.")
      for (const word of "This is a sample answer. Connect your own server and the text arrives here **piece by piece**.".split(/(?<=\s)/)) { await new Promise((resolve) => setTimeout(resolve, 60)); if (signal.aborted) return; yield word }
    },
  })
  return (
    <div className="flex h-[520px] flex-col overflow-hidden border border-border bg-background squircle-lg">
      <Chat>{chat.entries.map((entry) => <ChatMessage key={entry.id} entry={entry} onEdit={(text) => chat.edit(entry.id, text)} onRetry={() => chat.retry(entry.id)} onRate={() => {}} />)}</Chat>
      <div className="px-4 pb-4"><Prompt layout="bar" busy={chat.busy} onStop={chat.stop} onSend={chat.send} /></div>
    </div>
  )
}
function PromptDemo() {
  const [text, setText] = React.useState(""), [web, setWeb] = React.useState(false), [model, setModel] = React.useState("auto")
  return (
    <div className="grid gap-4">
      <Prompt files voice value={text} onValueChange={setText} onSend={() => toast.success("Sent")} tools={<><PromptAdd /><PromptToggle pressed={web} onPressedChange={setWeb}><GlobeAltIcon />Web</PromptToggle></>} end={<PromptMenu label="Model" value={model} onValueChange={setModel} options={[{ value: "auto", label: "Auto", description: "Picks what fits the question." }, { value: "deep", label: "Thorough", description: "Thinks longer." }]} />} />
      <PromptSuggestions>{["Write an offer", "Plan my week"].map((idea) => <PromptSuggestion key={idea} onClick={() => setText(idea)}>{idea}</PromptSuggestion>)}</PromptSuggestions>
      <Prompt layout="bar" files voice placeholder="One line" tools={<PromptAdd />} onSend={() => toast.success("Sent")} />
    </div>
  )
}
function ChecklistDemo() {
  const [done, setDone] = React.useState(["studio"])
  const act = (id: string, label: string) => <Button size="sm" variant="primary" onClick={() => setDone([...done, id])}>{label}</Button>
  return <Checklist title="First steps" done={done} onDoneChange={setDone} tasks={[{ id: "studio", title: "Name your studio" }, { id: "team", title: "Invite your team", description: "Everyone gets their own account.", action: act("team", "Invite people") }, { id: "order", title: "Create the first order", description: "Add a customer, a date and a place.", action: act("order", "Create order") }]} />
}
function ChoiceCardDemo() {
  const [plan, setPlan] = React.useState("team")
  return (
    <ChoiceCards value={plan} onValueChange={setPlan} aria-label="Plan" min={210}>
      <ChoiceCard value="solo" title="Solo" description="For one person" features={["3 open orders", "5 GB for photos"]} footer="€15 a month" />
      <ChoiceCard value="team" title="Team" badge={<Badge variant="brand">Recommended</Badge>} description="For up to 20 people" features={["Orders without limit", "Shared calendar"]} footer="€49 a month" />
      <ChoiceCard value="company" title="Company" description="For several locations" features={["Single sign-on", "Your own contact"]} footer="On request" />
    </ChoiceCards>
  )
}
function DropzoneDemo() {
  const [files, setFiles] = React.useState<File[]>([])
  return (
    <div className="grid gap-4">
      <Dropzone maxSize={20 * 1024 * 1024} accept="image/*,.pdf" hint="Photos and PDF up to 20 MB" onFiles={(list) => setFiles([...files, ...list])} />
      <Dropzone size="sm" accept=".csv" maxFiles={1} title="Choose a CSV file" hint="One file" onFiles={(list) => setFiles([...files, ...list])} />
      <FileList>
        <FileItem name="floor-plan.pdf" size={412000} progress={62} onRemove={more} />
        <FileItem name="window-seat.jpg" size={2140000} status="error" error="Did not arrive. Check your connection." onRetry={more} onRemove={more} />
        <FileItem name="counter.jpg" size={1840000} onRemove={more} />
        {files.map((file, index) => <FileItem key={index} name={file.name} size={file.size} onRemove={() => setFiles(files.filter((_, place) => place !== index))} />)}
      </FileList>
      <ImageInput name="Mara Vogt" onFile={() => toast.success("Picture changed")} />
    </div>
  )
}
function NotificationsDemo() {
  const [read, setRead] = React.useState(false)
  return <Notifications align="start" onReadAll={() => setRead(true)} items={[{ id: "1", from: "Jonas Reil", title: "Jonas Reil assigned an order to you", time: "4 min ago", unread: !read }, { id: "2", icon: <DocumentTextIcon />, title: "Offer 2026-113 was accepted", time: "Yesterday" }]} />
}
function SidebarPartsDemo() {
  const [page, setPage] = React.useState("Requests"), [space, setSpace] = React.useState("leipzig")
  const sub = (name: string) => <SidebarTreeItem key={name} asChild isActive={page === name}><button type="button" onClick={() => setPage(name)}>{name}</button></SidebarTreeItem>
  return (
    <div className={canvas}>
      <SidebarProvider className="h-full [--sidebar-height:100%]">
        <Sidebar variant="inset">
          <div className="mb-2 shrink-0"><SidebarSwitcher value={space} onValueChange={setSpace} spaces={[{ id: "leipzig", name: "Studio Leipzig", note: "Team plan" }, { id: "halle", name: "Studio Halle", note: "Solo plan" }]} /></div>
          <SidebarContent>
            <SidebarGroup><SidebarMenu><SidebarTree label="Customers" icon={<UsersIcon />} defaultOpen>{["All customers", "Requests"].map(sub)}</SidebarTree><SidebarTree label="Orders" icon={<ClipboardDocumentListIcon />}>{["Open", "Finished"].map(sub)}</SidebarTree></SidebarMenu></SidebarGroup>
            <SidebarSection label="Favorites"><SidebarMenu>{papers.map((name) => <SidebarMenuItem key={name}><SidebarMenuButton isActive={page === name} tooltip={name} onClick={() => setPage(name)}><DocumentTextOutline /><span>{name}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarSection>
          </SidebarContent>
          <SidebarFooter><SidebarCollapse /></SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex items-start gap-3 p-8"><SidebarTrigger /><span className="text-title">{page}</span></SidebarInset>
      </SidebarProvider>
    </div>
  )
}

const demos: Record<string, React.ReactNode> = {
  sidebar: <SidebarDemo />,
  "sidebar-parts": <SidebarPartsDemo />,
  topbar: <TopbarDemo />,
  command: <CommandDemo />,
  glide: <GlideDemo />,
  tooltip: <Tooltip><TooltipTrigger asChild><Button size="icon" aria-label="Copy link"><Square2StackIcon /></Button></TooltipTrigger><TooltipContent>Copy link</TooltipContent></Tooltip>,
  dock: <DockDemo />,
  button: (
    <div className="grid gap-4">
      <div className={row}><Button variant="primary">Create order</Button><Button>Duplicate</Button><Button variant="ghost">Cancel</Button><Button variant="destructive">Delete for good</Button></div>
      <div className={row}><Button variant="primary" size="sm"><PlusIcon />New</Button><Button size="sm"><ArrowDownTrayIcon />Export</Button><Button size="icon-sm" aria-label="Search"><MagnifyingGlassIcon /></Button><Button disabled size="sm">Disabled</Button></div>
    </div>
  ),
  menu: (
    <div className={row}>
      <Menu>
        <MenuTrigger asChild><Button size="sm">Actions<ChevronDownIcon /></Button></MenuTrigger>
        <MenuContent><MenuItem icon={<PencilIcon />}>Edit</MenuItem><MenuItem icon={<Square2StackIcon />}>Duplicate</MenuItem><MenuItem icon={<ArrowDownTrayIcon />}>Export</MenuItem><MenuSeparator /><MenuItem icon={<TrashIcon />} destructive>Delete</MenuItem></MenuContent>
      </Menu>
      <VisibilityMenu />
      <Menu><MenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="More"><EllipsisHorizontalIcon /></Button></MenuTrigger><MenuContent><MenuItem icon={<Square2StackIcon />}>Copy link</MenuItem></MenuContent></Menu>
    </div>
  ),
  "side-panel": (
    <SidePanel>
      <SidePanelTrigger asChild><Button>Open details</Button></SidePanelTrigger>
      <SidePanelContent title="Café Linde" meta={<><Badge variant="success"><CheckIcon />Confirmed</Badge>Order 2026-114</>} actions={<Button size="sm" onClick={() => toast.success("Link copied")}><Square2StackIcon />Copy link</Button>}>
        <SidePanelSection title="Notes"><p>Counter, shelf wall and bench on the ground floor. Measure on site, then send the offer.</p></SidePanelSection>
      </SidePanelContent>
    </SidePanel>
  ),
  dialog: (
    <Dialog>
      <DialogTrigger asChild><Button>Add note</Button></DialogTrigger>
      <DialogContent title="Add note">
        <DialogBody><Field label="Note"><Textarea placeholder="What should the team know?" /></Field></DialogBody>
        <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><DialogClose asChild><Button variant="primary" onClick={() => toast.success("Note added")}>Add note</Button></DialogClose></DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  confirm: <Confirm trigger={<Button>Delete order</Button>} icon={<TrashOutline />} title="Delete this order?" description="“Café Linde” and two appointments will be removed. This cannot be undone." confirmLabel="Delete order" cancelLabel="Keep" destructive onConfirm={() => toast.success("Order deleted")} />,
  toast: <Button onClick={() => toast.success("Invoice sent", { action: { label: "Undo", onClick: () => toast("Sending cancelled") } })}>Send invoice</Button>,
  field: (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Customer"><Input defaultValue="Café Linde" /></Field>
      <Field label="Email" error="The ending is missing, for example “.com”."><Input defaultValue="lena@cafe-linde" /></Field>
      <Field label="Order number" hint="Assigned automatically."><Input defaultValue="2026-114" disabled /></Field>
    </div>
  ),
  input: (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Project"><Input placeholder="e.g. Shop fitting" /></Field>
      <Field label="Web address"><PrefixInput prefix="studio.app/" placeholder="cafe-linde" /></Field>
      <Field label="Password"><PasswordInput autoComplete="off" defaultValue="oak-and-linoleum" /></Field>
      <Field label="Link"><CopyInput value="https://studio.app/offer/2026-114" /></Field>
      <Field label="Search" className="sm:col-span-2"><IconInput icon={<MagnifyingGlassIcon />} end={<Kbd className="mr-2">/</Kbd>} placeholder="Name or number" /></Field>
      <Field label="Note" className="sm:col-span-2"><Textarea placeholder="What should the team know?" /></Field>
    </div>
  ),
  select: <Select defaultValue="fixed"><Field label="Billing" className="max-w-72"><SelectTrigger><SelectValue /></SelectTrigger></Field><SelectContent><SelectItem value="fixed">Fixed price</SelectItem><SelectItem value="hours">By the hour</SelectItem><SelectItem value="monthly">Monthly plan</SelectItem></SelectContent></Select>,
  combobox: <ComboboxDemo />,
  "date-picker": <div className="grid gap-4 sm:grid-cols-2"><DateDemo /><PeriodDemo /></div>,
  choice: (
    <div className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
      <div className="grid content-start gap-3"><ChoiceLabel control={<Checkbox defaultChecked />}>Attach a PDF</ChoiceLabel><ChoiceLabel control={<Checkbox />} description="Goes to your account address.">Copy to me</ChoiceLabel></div>
      <RadioGroup defaultValue="fixed" aria-label="Billing"><ChoiceLabel control={<Radio value="fixed" />}>Fixed price</ChoiceLabel><ChoiceLabel control={<Radio value="hours" />}>By the hour</ChoiceLabel></RadioGroup>
      <label className="flex items-center justify-between gap-3">Send reminders<Switch defaultChecked /></label>
      <label className="flex items-center justify-between gap-3">Needs approval<Switch /></label>
    </div>
  ),
  segment: <Segment defaultValue="upcoming" aria-label="Period"><SegmentItem value="upcoming">Upcoming</SegmentItem><SegmentItem value="past">Past</SegmentItem></Segment>,
  tabs: <TabsDemo />,
  card: (
    <Card interactive asChild><a href="#card" onClick={(event) => event.preventDefault()}><span className="block text-subtle-foreground">09:30</span><span className="mt-0.5 mb-3 block text-item">Measuring at Café Linde</span><span className={row}><Badge variant="success"><CheckIcon />Confirmed</Badge><AvatarGroup people={[{ name: "Mara Vogt" }, { name: "Jonas Reil" }]} /></span></a></Card>
  ),
  list: <List><ListButton icon={<InboxIcon />} value="Email, Push">New requests</ListButton><ListButton icon={<DocumentTextIcon />} value="Email">Payments</ListButton><ListRow icon={<LockClosedIcon />} action={<Switch aria-label="Two-step sign-in" defaultChecked />}>Two-step sign-in</ListRow></List>,
  table: (
    <Table>
      <TableHead><TableRow><TableHeader>Number</TableHeader><TableHeader>Customer</TableHeader><TableHeader>State</TableHeader><TableHeader numeric>Amount</TableHeader></TableRow></TableHead>
      <TableBody>
        {([["2026-114", "Café Linde", <Badge variant="success"><CheckIcon />Confirmed</Badge>, "€4,820"], ["2026-113", "Dr. Seidel", <Badge variant="warning"><ClockIcon />Waiting</Badge>, "€1,260"], ["2026-112", "Buchhandlung Ost", <Badge variant="destructive"><ExclamationCircleIcon />Overdue</Badge>, "€940"]] as const).map(([id, name, state, amount]) => (
          <TableRow key={id}><TableCell className="text-subtle-foreground">{id}</TableCell><TableCell className="font-strong">{name}</TableCell><TableCell>{state}</TableCell><TableCell numeric>{amount}</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  timeline: <Timeline><TimelineGroup title="29 Dec" subtitle="Tuesday"><Card>Measuring at Café Linde</Card><Card>Material samples</Card></TimelineGroup><TimelineGroup title="7 Jan" subtitle="Thursday"><Card>Handover</Card></TimelineGroup></Timeline>,
  badge: <div className={row}><Badge variant="success"><CheckIcon />Confirmed</Badge><Badge variant="warning"><ClockIcon />Waiting</Badge><Badge variant="destructive"><ExclamationCircleIcon />Overdue</Badge><Badge variant="brand">New</Badge><Badge>Draft</Badge></div>,
  avatar: <div className={row}><Avatar name="Mara Vogt" size="lg" /><Avatar name="Mara Vogt" /><Avatar name="Mara Vogt" size="sm" /><AvatarGroup people={people.map((p) => ({ name: p.label }))} size="md" /></div>,
  "empty-state": <EmptyState icon={<CalendarDaysOutline />} title="No orders yet" description="Create the first one or import your customers from a CSV file." action={<Button variant="primary"><PlusIcon />Create order</Button>} />,
  stat: (
    <div className="grid gap-4">
      <StatGroup frame="joined"><Stat label="Revenue" value="€18,420" change="+16.8%" /><Stat label="Late payments" value="4" change="-20%" invert /><Stat label="Offers accepted" value="72%" change="-3.4%" /></StatGroup>
      <StatGroup min={220}>
        <Stat label="Emails" value="4,328" note="of 5,000"><Progress value={4328} max={5000} tone="warning" label="Emails" /></Stat>
        <Stat label="Visitors" value="10,450" change="+12%" changeAt="label" changeBadge><Sparkline data={[12, 14, 13, 17, 16, 19, 18, 22]} tone="success" fill /></Stat>
        <Stat label="Material" value="€1,300" note="of €2,000" icon={<ProgressRing value={65} label="Material">65%</ProgressRing>} />
        <Stat label="Leipzig" value="€14,092" status={<Badge variant="success"><CheckIcon />On track</Badge>} footer={<a href="#" className={link}>Open location</a>}><Progress value={5} steps={5} tone="success" label="Goals" /></Stat>
        <Stat label="Halle" value="€10,023" status={<Badge variant="warning"><ClockIcon />Behind</Badge>} footer={<a href="#" className={link}>Open location</a>}><Progress value={3} steps={5} tone="warning" label="Goals" /></Stat>
        <Stat label="Open orders" value="38" />
      </StatGroup>
    </div>
  ),
  chart: (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="p-5"><Chart label="Revenue this week and last week" data={week} x="day" format={euro} formatAxis={(value) => value ? `€${value / 1000}k` : "€0"} series={[{ key: "now", label: "This week" }, { key: "before", label: "Last week", tone: "neutral" }]} /></Card>
      <Card className="p-5"><Chart type="bar" stacked label="Orders by kind" data={week} x="day" series={[{ key: "repairs", label: "Repairs" }, { key: "builds", label: "New pieces" }]} /></Card>
    </div>
  ),
  progress: (
    <div className="grid gap-6">
      <div className="grid items-center gap-5 sm:grid-cols-3"><Progress value={62} label="Upload" /><Progress value={3} steps={5} tone="success" label="Goals" /><Progress label="Loading" tone="brand" /></div>
      <div className={row}><ProgressRing value={20} label="Workspaces">20%</ProgressRing><ProgressRing value={85} tone="warning" label="Emails">85%</ProgressRing><ProgressRing size={20} value={40} tone="brand" label="Photos" /></div>
      <ProgressParts total={15} restLabel="Free" format={(value) => `${value.toFixed(1)} GB`} parts={[{ label: "Photos", value: 3.4 }, { label: "Plans", value: 1.8 }, { label: "Videos", value: 2.2 }, { label: "Other", value: 0.9 }]} />
    </div>
  ),
  steps: (
    <div className="grid gap-8">
      <StepBar steps={[{ label: "Details", status: "done" }, { label: "Material", status: "current", progress: 45 }, { label: "Price", status: "upcoming" }]} />
      <Steps><Step status="done" title="Offer sent" time="2 days ago" description="To lena@cafe-linde.de" /><Step status="current" title="Waiting for approval" description="Usually takes three days." /><Step status="upcoming" title="Measuring" /></Steps>
    </div>
  ),
  checklist: <ChecklistDemo />,
  accordion: (
    <Accordion type="single" collapsible defaultValue="care">
      {[["care", "How do I care for the counter?", "Wipe it dry after water and oil it twice a year."], ["time", "How long does an order take?", "Six weeks from the approved offer."], ["change", "Can I change the date?", "Yes, up to three days before."]].map(([id, title, text]) => <AccordionItem key={id} value={id}><AccordionTrigger>{title}</AccordionTrigger><AccordionContent>{text}</AccordionContent></AccordionItem>)}
    </Accordion>
  ),
  callout: <div className="grid gap-3"><Callout title="Need a hand?" action={<Button size="sm" onClick={more}>Ask for a call</Button>}>We set it up together with you.</Callout><Callout tone="warning" title="Two invoices are overdue">The oldest is from 3 December.</Callout><Callout tone="destructive" title="The bank connection stopped">Sign in again to see new payments.</Callout><Callout tone="success">Everything is up to date.</Callout></div>,
  tile: (
    <div className="grid gap-5">
      <TileGrid><Tile title="Mara Vogt" description="Planner" media={<Avatar name="Mara Vogt" className="size-10 text-sm" />} href="#" /><Tile title="Shop fitting" description="37 orders" icon="SF" tone="brand" href="#" action={dots("More for Shop fitting")} /><Tile title="Furniture" description="29 orders" icon="FU" tone="success" href="#" action={dots("More for Furniture")} /></TileGrid>
      <TileGrid joined min={230}><Tile layout="stack" icon={<HomeIcon />} title="Getting started" description="The first order in ten minutes." href="#" /><Tile layout="stack" icon={<UsersIcon />} title="Your team" description="Invite people and give them roles." href="#" /><Tile layout="stack" icon={<CalendarIcon />} title="Calendar" description="Connect the calendar you already use." href="#" /></TileGrid>
    </div>
  ),
  "choice-card": <ChoiceCardDemo />,
  form: <form onSubmit={(event) => { event.preventDefault(); more() }}><FormSection title="About you" description="Customers see it on offers."><FormGrid><Field label="First name"><Input defaultValue="Mara" /></Field><Field label="Last name"><Input defaultValue="Vogt" /></Field><Field label="Email" className="col-span-full"><Input defaultValue="mara@studio.app" /></Field></FormGrid></FormSection><FormActions><Button type="submit" variant="primary">Save changes</Button></FormActions></form>,
  dropzone: <DropzoneDemo />,
  prompt: <PromptDemo />,
  chat: <ChatDemo />,
  notifications: <NotificationsDemo />,
  popover: <Popover><PopoverTrigger asChild><Button>Display</Button></PopoverTrigger><PopoverContent className="grid w-64 gap-3 text-base"><label className="flex items-center justify-between">Weekends<Switch defaultChecked /></label><label className="flex items-center justify-between">Holidays<Switch /></label></PopoverContent></Popover>,
  collapsible: <Collapsible className="group/more"><CollapsibleTrigger asChild><Button size="sm">More options<ChevronDownIcon className="transition-transform group-data-[state=open]/more:rotate-180" /></Button></CollapsibleTrigger><CollapsibleContent><div className="pt-4"><ChoiceLabel control={<Checkbox />}>Attach a PDF</ChoiceLabel></div></CollapsibleContent></Collapsible>,
  separator: <Separator className="max-w-72">or</Separator>,
  kbd: <div className={row}><Kbd>Esc</Kbd><KbdGroup keys={["⌘", "K"]} /><KbdGroup keys={["↑", "↓"]} /></div>,
  skeleton: <Card aria-busy className="grid gap-3"><Skeleton className="h-3.5 w-14" /><Skeleton className="h-5 w-3/5" /><Skeleton className="h-3.5 w-2/5" /></Card>,
}

Object.assign(demos, moreDemos)

const items = registry.items as Record<string, { about: string; use: string; type: string }>

const names = Object.keys(demos)

export function Gallery() {
  const [query, setQuery] = React.useState("")
  const jump = (name: string) => document.getElementById(`c-${name}`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  const shown = [...names].sort().filter((name) => name.includes(query.trim().toLowerCase().replace(/\s+/g, "-")))
  return (
    <div className="mx-auto flex max-w-[1240px]">
      <nav aria-label="Components" className="sticky top-14 h-[calc(100svh-57px)] w-52 shrink-0 overflow-y-auto px-3 py-6 max-lg:hidden">
        <IconInput type="search" aria-label="Find a component" icon={<MagnifyingGlassIcon />} placeholder="Find" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && shown[0]) jump(shown[0]) }} className="h-9" />
        <div className="mt-3">{shown.map((name) => <button key={name} type="button" onClick={() => jump(name)} className="block w-full rounded-[10px] px-3 py-1 text-left text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2">{name}</button>)}</div>
      </nav>
      <main className="mx-auto w-full max-w-[832px] min-w-0 px-4 py-12">
        <h1 className="text-display">Components</h1>
        <p className="mt-2 max-w-[56ch] text-muted-foreground">Everything here is live. Click, type and switch to dark mode at the top.</p>
        {names.map((name) => (
          <section key={name} id={`c-${name}`} className="mt-8 grid scroll-mt-14 grid-cols-[minmax(0,1fr)] gap-4 border-t border-border pt-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 max-w-[52ch] flex-1 basis-72"><h2 className="text-heading">{name}</h2><p className="mt-1 text-muted-foreground">{items[name].about} <span className="text-subtle-foreground">{items[name].use}</span></p></div>
              <Command>{`npx stillo add ${name}`}</Command>
            </div>
            <div>{demos[name]}</div>
          </section>
        ))}
      </main>
    </div>
  )
}
