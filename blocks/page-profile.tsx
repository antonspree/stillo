"use client"

import * as React from "react"
import { ArrowDownTrayIcon, ChatBubbleLeftIcon, DocumentTextIcon, EnvelopeIcon, IdentificationIcon, LockClosedIcon, MapPinIcon, PhoneIcon } from "@heroicons/react/16/solid"
import { Tabs } from "radix-ui"

import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Button } from "./button"
import { List, ListRow } from "./list"
import { Progress } from "./progress"
import { Textarea } from "./input"
import { toast } from "./toast"
import { Workload } from "./workload"

type Job = { title: string; hours: number }
type Day = { date: Date; capacity: number; jobs: Job[] }
type Person = {
  name: string
  role: string
  src?: string
  status?: string
  phone: string
  email: string
  place: string
  skills: string[]
  mates: { name: string; role: string }[]
  orders: { title: string; description: string; state: string; progress: number }[]
  files: { name: string; description: string; kind: "document" | "card" | "private" }[]
  notes: string
}

const sample: Person = {
  name: "Jonas Reil",
  role: "Carpenter, here since 2019",
  status: "In the workshop until 4 pm",
  phone: "+49 341 555 0142",
  email: "jonas@vogt.example",
  place: "Werkhof 4, Leipzig",
  skills: ["Solid wood", "Surfaces", "CNC", "Setup on site"],
  mates: [{ name: "Mei Lin Chen", role: "Surfaces" }, { name: "Aisha Bello", role: "Planning" }],
  orders: [
    { title: "Counter for Café Linde", description: "Setup this Friday", state: "Production", progress: 72 },
    { title: "Shelf for the bookshop", description: "Delivery next Tuesday", state: "Production", progress: 40 },
    { title: "Reception for Dr. Seidel", description: "Waiting for approval", state: "Offer", progress: 15 },
    { title: "Tables for Bistro Ost", description: "Starts next Thursday", state: "Planned", progress: 0 },
  ],
  files: [
    { name: "Trade certificate.pdf", description: "Added on 3 April 2019", kind: "document" },
    { name: "Forklift licence.pdf", description: "Valid until August 2028", kind: "card" },
    { name: "Contract.pdf", description: "Only Mara and Jonas can see it", kind: "private" },
  ],
  notes: "Off on Fridays from 2 pm. Likes going to Halle when the van is free.",
}
const fileIcons = { document: <DocumentTextIcon />, card: <IdentificationIcon />, private: <LockClosedIcon /> }

/** The ten working days from Monday of this week. */
function sampleDays(): Day[] {
  const today = new Date(), monday = today.getDate() - ((today.getDay() + 6) % 7)
  const jobs: Job[][] = [
    [{ title: "Cut the counter", hours: 4 }, { title: "Shelf for the bookshop", hours: 4 }], [{ title: "Edges and sanding", hours: 5 }, { title: "Storage", hours: 1 }], [{ title: "Shelf for the bookshop", hours: 6 }], [{ title: "Shelf for the bookshop", hours: 5 }], [{ title: "Set up Café Linde", hours: 6 }],
    [{ title: "Reception desk", hours: 3 }], [{ title: "Reception desk", hours: 4 }, { title: "Deliver the shelf", hours: 2 }], [], [{ title: "Tables for the bistro", hours: 2 }], [],
  ]
  return jobs.map((list, index) => ({ date: new Date(today.getFullYear(), today.getMonth(), monday + index + (index > 4 ? 2 : 0)), capacity: index % 5 === 4 ? 6 : 8, jobs: list }))
}

const planned = (day: Day) => day.jobs.reduce((sum, job) => sum + job.hours, 0)
const free = (day: Day) => Math.max(0, day.capacity - planned(day))
const hours = (count: number) => `${count} ${count === 1 ? "hour" : "hours"}`

function CopyRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(timer) }, [copied])
  return <ListRow icon={icon} description={value} className="pr-1.5" action={<Button variant="ghost" size="sm" aria-label={`Copy ${label.toLowerCase()}`} onClick={async () => { try { await navigator.clipboard.writeText(value); setCopied(true) } catch { toast.error("Copying is blocked in this browser") } }}>{copied ? "Copied" : "Copy"}</Button>}>{label}</ListRow>
}

type PageProfileProps = {
  person?: Person
  days?: Day[]
  language?: string
  /** What can be planned from here. */
  tasks?: string[]
  onPlan?: (day: Date, job: Job) => void
  onMessage?: () => void
  onNotes?: (notes: string) => void
}

export function PageProfile({ person = sample, days: given, language = "en-GB", tasks = ["Counter for Café Linde", "Tables for the bistro", "Workshop"], onPlan, onMessage, onNotes }: PageProfileProps) {
  const [days, setDays] = React.useState(() => given ?? sampleDays())
  const [at, setAt] = React.useState(() => Math.max(0, days.findIndex((day) => free(day) > 0)))
  const [asking, setAsking] = React.useState(false)
  const day = days[at], room = free(day)
  const weekday = new Intl.DateTimeFormat(language, { weekday: "long" }).format(day.date)

  function plan(title: string) {
    const job = { title, hours: Math.min(2, room) }, before = days
    setDays(days.map((entry, index) => (index === at ? { ...entry, jobs: [...entry.jobs, job] } : entry)))
    setAsking(false)
    onPlan?.(day.date, job)
    toast.success(`Planned ${hours(job.hours)} on ${weekday}`, { action: { label: "Undo", onClick: () => setDays(before) } })
  }

  const tab = "relative h-11 shrink-0 font-strong text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 data-[state=active]:text-foreground data-[state=active]:shadow-[inset_0_-2px_var(--foreground)]"
  return (
    <div className="mx-auto grid w-full max-w-[1088px] gap-8">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-5">
        <Avatar name={person.name} src={person.src} className="size-24 rounded-[20px] text-[32px] tracking-tight squircle-xl" />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-title sm:text-[34px] sm:leading-[42px]">{person.name}</h1>
          <p className="text-muted-foreground">{person.role}</p>
          {person.status ? <p className="mt-1.5 flex items-center gap-2 text-sm font-strong text-success"><span aria-hidden className="size-2 rounded-full bg-current" />{person.status}</p> : null}
        </div>
        <Button onClick={onMessage}><ChatBubbleLeftIcon />Message</Button>
      </header>

      <section aria-labelledby="profile-time" className="grid gap-x-10 gap-y-7 border border-border bg-card p-6 squircle-xl md:grid-cols-2 max-sm:p-5">
        <div className="grid min-w-0 content-start gap-4.5">
          <div className="flex items-baseline justify-between gap-3"><h2 id="profile-time" className="text-item font-semibold">When {person.name.split(" ")[0]} has time</h2><span className="text-sm text-subtle-foreground tabular-nums">{hours(days.reduce((sum, entry) => sum + free(entry), 0))} free</span></div>
          <Workload aria-labelledby="profile-time" language={language} days={days.map((entry) => ({ date: entry.date, planned: planned(entry), capacity: entry.capacity }))} value={day.date} onValueChange={(date) => { setAt(days.findIndex((entry) => entry.date.getTime() === date.getTime())); setAsking(false) }} />
        </div>
        <div className="flex min-h-[178px] min-w-0 flex-col gap-3">
          <div aria-live="polite"><h3 className="font-strong">{new Intl.DateTimeFormat(language, { weekday: "long", day: "numeric", month: "long" }).format(day.date)}</h3><p className="text-sm text-muted-foreground">{room ? `${hours(room)} still free` : "No room left"}</p></div>
          <ul className="flex-1 space-y-1.5">{day.jobs.map((job, index) => <li key={index} className="flex justify-between gap-3"><span className="min-w-0 truncate">{job.title}</span><span className="text-subtle-foreground tabular-nums">{job.hours} h</span></li>)}</ul>
          {asking ? (
            <div role="group" aria-label="Pick an order" className="flex flex-wrap gap-1.5">{tasks.map((task) => <Button key={task} size="sm" onClick={() => plan(task)}>{task}</Button>)}<Button size="sm" variant="ghost" onClick={() => setAsking(false)}>Cancel</Button></div>
          ) : (
            <Button variant="primary" className="self-start" disabled={!room} onClick={() => setAsking(true)}>{room ? `Plan for ${weekday}` : "Fully booked"}</Button>
          )}
        </div>
      </section>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Tabs.Root defaultValue="orders" className="grid min-w-0 gap-5">
          <Tabs.List aria-label={person.name} className="flex gap-6 overflow-x-auto border-b border-border [scrollbar-width:none]"><Tabs.Trigger value="orders" className={tab}>Orders</Tabs.Trigger><Tabs.Trigger value="files" className={tab}>Files</Tabs.Trigger><Tabs.Trigger value="notes" className={tab}>Notes</Tabs.Trigger></Tabs.List>
          <Tabs.Content value="orders">
            <List>{person.orders.map((order) => <ListRow key={order.title} description={order.description} className="px-4.5 py-3" action={<><span className="text-sm text-muted-foreground">{order.state}</span><Progress size="sm" label={`${order.title}, done`} value={order.progress} className="w-28 max-sm:w-14" /></>}>{order.title}</ListRow>)}</List>
          </Tabs.Content>
          <Tabs.Content value="files">
            <List>{person.files.map((file) => <ListRow key={file.name} icon={fileIcons[file.kind]} description={file.description} action={<Button variant="ghost" size="icon-sm" aria-label={`Download ${file.name}`}><ArrowDownTrayIcon /></Button>}>{file.name}</ListRow>)}</List>
          </Tabs.Content>
          <Tabs.Content value="notes"><Textarea aria-label="Notes, everyone in the office sees them" rows={5} defaultValue={person.notes} onBlur={(event) => onNotes?.(event.target.value)} /><p className="mt-1.5 text-caption text-subtle-foreground">Everyone in the office sees this.</p></Tabs.Content>
        </Tabs.Root>
        <aside className="grid gap-6">
          <List aria-label="Contact">
            <CopyRow icon={<PhoneIcon />} label="Phone" value={person.phone} />
            <CopyRow icon={<EnvelopeIcon />} label="Email" value={person.email} />
            <ListRow icon={<MapPinIcon />} description={person.place}>Place</ListRow>
          </List>
          <section><h2 className="mb-2.5 font-strong">Especially good at</h2><div className="flex flex-wrap gap-1.5">{person.skills.map((skill) => <Badge key={skill}>{skill}</Badge>)}</div></section>
          <section><h2 className="mb-3 font-strong">Often works with</h2><ul className="grid gap-2.5">{person.mates.map((mate) => <li key={mate.name} className="flex items-center gap-3"><Avatar name={mate.name} /><span className="flex-1">{mate.name}</span><span className="text-sm text-subtle-foreground">{mate.role}</span></li>)}</ul></section>
        </aside>
      </div>
    </div>
  )
}
