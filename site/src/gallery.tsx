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
import { DatePicker } from "../../components/date-picker"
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
  return <Field label="Date" className="max-w-80"><DatePicker withTime language="en-GB" value={date} onValueChange={setDate} /></Field>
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

const canvas = "relative h-[560px] min-[1100px]:-mx-[120px] overflow-hidden border border-border bg-background squircle-lg"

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

const demos: Record<string, React.ReactNode> = {
  sidebar: <SidebarDemo />,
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
      <Field label="Note" className="sm:col-span-2"><Textarea placeholder="What should the team know?" /></Field>
    </div>
  ),
  select: <Select defaultValue="fixed"><Field label="Billing" className="max-w-72"><SelectTrigger><SelectValue /></SelectTrigger></Field><SelectContent><SelectItem value="fixed">Fixed price</SelectItem><SelectItem value="hours">By the hour</SelectItem><SelectItem value="monthly">Monthly plan</SelectItem></SelectContent></Select>,
  combobox: <ComboboxDemo />,
  "date-picker": <DateDemo />,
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
  skeleton: <Card aria-busy className="grid gap-3"><Skeleton className="h-3.5 w-14" /><Skeleton className="h-5 w-3/5" /><Skeleton className="h-3.5 w-2/5" /></Card>,
}

const items = registry.items as Record<string, { about: string; use: string; type: string }>

export function Gallery() {
  return (
    <main className="mx-auto max-w-[832px] px-4 py-12">
      <h1 className="text-display">Components</h1>
      <p className="mt-2 max-w-[56ch] text-muted-foreground">Everything here is live. Click, type and switch to dark mode at the top.</p>
      {Object.keys(demos).map((name) => (
        <section key={name} className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 border-t border-border pt-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 max-w-[52ch] flex-1 basis-72"><h2 className="text-heading">{name}</h2><p className="mt-1 text-muted-foreground">{items[name].about} <span className="text-subtle-foreground">{items[name].use}</span></p></div>
            <Command>{`npx stillo add ${name}`}</Command>
          </div>
          <div>{demos[name]}</div>
        </section>
      ))}
    </main>
  )
}
