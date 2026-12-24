import * as React from "react"
import { createRoot } from "react-dom/client"
import { CalendarDays, Check, ChevronDown, CircleAlert, Clock, Copy, Download, Ellipsis, Globe, Inbox, Lock, Moon, Pencil, Plus, Receipt, Search, Sun, Trash2 } from "lucide-react"

import "./index.css"
import registry from "../../registry.json"
import { PageList } from "../../blocks/page-list"
import { PageSettings } from "../../blocks/page-settings"
import { Avatar, AvatarGroup } from "../../components/avatar"
import { Badge } from "../../components/badge"
import { Button } from "../../components/button"
import { Card } from "../../components/card"
import { Checkbox, ChoiceLabel, Radio, RadioGroup, Switch } from "../../components/choice"
import { Combobox } from "../../components/combobox"
import { Confirm } from "../../components/confirm"
import { DatePicker } from "../../components/date-picker"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "../../components/dialog"
import { EmptyState } from "../../components/empty-state"
import { Field } from "../../components/field"
import { Input, PrefixInput, Textarea } from "../../components/input"
import { List, ListButton, ListRow } from "../../components/list"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "../../components/menu"
import { Segment, SegmentItem } from "../../components/segment"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/select"
import { SidePanel, SidePanelContent, SidePanelSection, SidePanelTrigger } from "../../components/side-panel"
import { Skeleton } from "../../components/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/table"
import { TabNav, TabNavLink } from "../../components/tabs"
import { Timeline, TimelineGroup } from "../../components/timeline"
import { Toaster, toast } from "../../components/toast"

const people = ["Mara Vogt", "Jonas Reil", "Tuana Sari", "Emil Brandt", "Lena Kurz", "Noah Winter"].map((label) => ({ value: label, label }))
const row = "flex flex-wrap items-center gap-2"

function VisibilityMenu() {
  const [value, setValue] = React.useState("Public")
  return (
    <Menu>
      <MenuTrigger asChild><Button size="sm"><Globe />{value}<ChevronDown /></Button></MenuTrigger>
      <MenuContent className="w-64">
        <MenuRadioGroup value={value} onValueChange={setValue}>
          <MenuRadioItem value="Public" icon={<Globe />} description="Everyone with the link can see it.">Public</MenuRadioItem>
          <MenuRadioItem value="Team only" icon={<Lock />} description="Only members who are signed in.">Team only</MenuRadioItem>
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

const demos: Record<string, React.ReactNode> = {
  button: (
    <div className="grid gap-4">
      <div className={row}><Button variant="primary">Create order</Button><Button>Duplicate</Button><Button variant="ghost">Cancel</Button><Button variant="destructive">Delete for good</Button></div>
      <div className={row}><Button variant="primary" size="sm"><Plus />New</Button><Button size="sm"><Download />Export</Button><Button size="icon-sm" aria-label="Search"><Search /></Button><Button disabled size="sm">Disabled</Button></div>
    </div>
  ),
  menu: (
    <div className={row}>
      <Menu>
        <MenuTrigger asChild><Button size="sm">Actions<ChevronDown /></Button></MenuTrigger>
        <MenuContent><MenuItem icon={<Pencil />}>Edit</MenuItem><MenuItem icon={<Copy />}>Duplicate</MenuItem><MenuItem icon={<Download />}>Export</MenuItem><MenuSeparator /><MenuItem icon={<Trash2 />} destructive>Delete</MenuItem></MenuContent>
      </Menu>
      <VisibilityMenu />
      <Menu><MenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="More"><Ellipsis /></Button></MenuTrigger><MenuContent><MenuItem icon={<Copy />}>Copy link</MenuItem></MenuContent></Menu>
    </div>
  ),
  "side-panel": (
    <SidePanel>
      <SidePanelTrigger asChild><Button>Open details</Button></SidePanelTrigger>
      <SidePanelContent title="Café Linde" meta={<><Badge variant="success"><Check />Confirmed</Badge>Order 2026-114</>} actions={<Button size="sm" onClick={() => toast.success("Link copied")}><Copy />Copy link</Button>}>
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
  confirm: <Confirm trigger={<Button>Delete order</Button>} icon={<Trash2 />} title="Delete this order?" description="“Café Linde” and two appointments will be removed. This cannot be undone." confirmLabel="Delete order" cancelLabel="Keep" destructive onConfirm={() => toast.success("Order deleted")} />,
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
    <Card interactive asChild><a href="#card" onClick={(event) => event.preventDefault()}><span className="block text-subtle-foreground">09:30</span><span className="mt-0.5 mb-3 block text-item">Measuring at Café Linde</span><span className={row}><Badge variant="success"><Check />Confirmed</Badge><AvatarGroup people={[{ name: "Mara Vogt" }, { name: "Jonas Reil" }]} /></span></a></Card>
  ),
  list: <List><ListButton icon={<Inbox />} value="Email, Push">New requests</ListButton><ListButton icon={<Receipt />} value="Email">Payments</ListButton><ListRow icon={<Lock />} action={<Switch aria-label="Two-step sign-in" defaultChecked />}>Two-step sign-in</ListRow></List>,
  table: (
    <Table>
      <TableHead><TableRow><TableHeader>Number</TableHeader><TableHeader>Customer</TableHeader><TableHeader>State</TableHeader><TableHeader numeric>Amount</TableHeader></TableRow></TableHead>
      <TableBody>
        {([["2026-114", "Café Linde", <Badge variant="success"><Check />Confirmed</Badge>, "€4,820"], ["2026-113", "Dr. Seidel", <Badge variant="warning"><Clock />Waiting</Badge>, "€1,260"], ["2026-112", "Buchhandlung Ost", <Badge variant="destructive"><CircleAlert />Overdue</Badge>, "€940"]] as const).map(([id, name, state, amount]) => (
          <TableRow key={id}><TableCell className="text-subtle-foreground">{id}</TableCell><TableCell className="font-strong">{name}</TableCell><TableCell>{state}</TableCell><TableCell numeric>{amount}</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  timeline: <Timeline><TimelineGroup title="29 Dec" subtitle="Tuesday"><Card>Measuring at Café Linde</Card><Card>Material samples</Card></TimelineGroup><TimelineGroup title="7 Jan" subtitle="Thursday"><Card>Handover</Card></TimelineGroup></Timeline>,
  badge: <div className={row}><Badge variant="success"><Check />Confirmed</Badge><Badge variant="warning"><Clock />Waiting</Badge><Badge variant="destructive"><CircleAlert />Overdue</Badge><Badge variant="brand">New</Badge><Badge>Draft</Badge></div>,
  avatar: <div className={row}><Avatar name="Mara Vogt" size="lg" /><Avatar name="Mara Vogt" /><Avatar name="Mara Vogt" size="sm" /><AvatarGroup people={people.map((p) => ({ name: p.label }))} size="md" /></div>,
  "empty-state": <EmptyState icon={<CalendarDays />} title="No orders yet" description="Create the first one or import your customers from a CSV file." action={<Button variant="primary"><Plus />Create order</Button>} />,
  skeleton: <Card aria-busy className="grid gap-3"><Skeleton className="h-3.5 w-14" /><Skeleton className="h-5 w-3/5" /><Skeleton className="h-3.5 w-2/5" /></Card>,
}

const pages: Record<string, React.ReactNode> = { "page-list": <PageList />, "page-settings": <PageSettings /> }
const items = registry.items as Record<string, { about: string; use: string; type: string }>

function Command({ children }: { children: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-md bg-muted py-1 pr-1 pl-3 font-mono text-sm">
      <span className="truncate">{children}</span>
      <Button variant="ghost" size="icon-sm" aria-label={`Copy ${children}`} onClick={() => { void navigator.clipboard?.writeText(children).then(() => toast.success("Command copied"), () => toast.error("Copying is blocked here")) }}><Copy /></Button>
    </span>
  )
}

function App() {
  const read = () => (pages[location.hash.slice(1)] ? location.hash.slice(1) : "components")
  const [view, setView] = React.useState(read)
  const [dark, setDark] = React.useState(() => document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches))
  React.useEffect(() => { document.documentElement.dataset.theme = dark ? "dark" : "light" }, [dark])
  React.useEffect(() => { const update = () => setView(read()); addEventListener("hashchange", update); return () => removeEventListener("hashchange", update) }, [])
  const go = (next: string) => { location.hash = next === "components" ? "" : next; setView(next); scrollTo(0, 0) }

  return (
    <>
      <div className="flex min-h-14 flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-2.5">
        <b className="font-[650] tracking-tight">Stillo</b>
        <Segment value={view} onValueChange={go} aria-label="View" className="max-sm:order-last max-sm:w-full">
          <SegmentItem value="components">Components</SegmentItem><SegmentItem value="page-list">Overview</SegmentItem><SegmentItem value="page-settings">Settings</SegmentItem>
        </Segment>
        <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={dark ? "Light mode" : "Dark mode"} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button>
      </div>
      {pages[view] ?? (
        <main className="mx-auto max-w-[832px] px-4 py-12">
          <h1 className="text-display">Quiet components you own.</h1>
          <p className="mt-2 mb-5 max-w-[56ch] text-muted-foreground">React and Tailwind source, copied into your project. One clear action per view, details without page changes, and rules your AI tools follow.</p>
          <Command>npx stillo init</Command>
          {Object.keys(demos).map((name) => (
            <section key={name} id={name} className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 border-t border-border pt-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-[52ch] flex-1 basis-72"><h2 className="text-heading">{name}</h2><p className="mt-1 text-muted-foreground">{items[name].about} <span className="text-subtle-foreground">{items[name].use}</span></p></div>
                <Command>{`npx stillo add ${name}`}</Command>
              </div>
              <div>{demos[name]}</div>
            </section>
          ))}
        </main>
      )}
      <Toaster />
    </>
  )
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>)
