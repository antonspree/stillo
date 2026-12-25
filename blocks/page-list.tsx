"use client"

import * as React from "react"
import { ArrowUpRightIcon, BellIcon, CalendarDaysIcon, CheckIcon, ClockIcon, DocumentTextIcon, EllipsisHorizontalIcon, MapPinIcon, PencilIcon, PlusIcon, Square2StackIcon, TrashIcon, UsersIcon } from "@heroicons/react/16/solid"
import { CalendarDaysIcon as CalendarDaysOutline, TrashIcon as TrashOutline } from "@heroicons/react/24/outline"

import { Avatar, AvatarGroup } from "./avatar"
import { Badge } from "./badge"
import { Button } from "./button"
import { Card } from "./card"
import { Confirm } from "./confirm"
import { DatePicker } from "./date-picker"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { EmptyState } from "./empty-state"
import { Field } from "./field"
import { Input } from "./input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "./menu"
import { AppNav, AppNavLink, Page, PageHeader } from "./page"
import { Segment, SegmentItem } from "./segment"
import { SidePanel, SidePanelContent, SidePanelSection } from "./side-panel"
import { Timeline, TimelineGroup } from "./timeline"
import { toast } from "./toast"

type Order = { id: string; title: string; place: string; date: Date; confirmed: boolean; people: { name: string }[]; notes: string }

const sample: Order[] = [
  { id: "2026-114", title: "Measuring at Café Linde", place: "Lindenstraße 12, Leipzig", date: new Date(2026, 11, 29, 9, 30), confirmed: true, people: [{ name: "Mara Vogt" }, { name: "Jonas Reil" }], notes: "Counter, shelf wall and bench on the ground floor. Measure on site, then send the offer by mid January." },
  { id: "2026-113", title: "Material samples for Dr. Seidel", place: "Workshop", date: new Date(2026, 11, 29, 14), confirmed: false, people: [{ name: "Tuana Sari" }], notes: "Oak and linoleum samples for the reception desk." },
  { id: "2026-112", title: "Handover at Buchhandlung Ost", place: "Kantstraße 4, Halle", date: new Date(2027, 0, 7, 10), confirmed: true, people: [{ name: "Jonas Reil" }], notes: "Bring the care instructions for the shelves." },
]

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" })
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" })

function Status({ confirmed }: { confirmed: boolean }) {
  return confirmed ? <Badge variant="success"><CheckIcon />Confirmed</Badge> : <Badge variant="warning"><ClockIcon />Waiting</Badge>
}

function NewOrder({ onCreate }: { onCreate: (order: Order) => void }) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string>()
  const [date, setDate] = React.useState(() => new Date(2026, 11, 30, 10))

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get("title")).trim()
    if (!title) return setError("Give the order a name, for example the customer.")
    onCreate({ id: `2026-${115 + Math.floor(Math.random() * 800)}`, title, place: String(data.get("place")).trim() || "No place yet", date, confirmed: false, people: [{ name: "Mara Vogt" }], notes: "" })
    setOpen(false)
    toast.success("Order created")
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setError(undefined) }}>
      <DialogTrigger asChild><Button variant="primary" size="sm"><PlusIcon />New</Button></DialogTrigger>
      <DialogContent title="New order">
        <form onSubmit={submit} onChange={() => setError(undefined)} noValidate className="contents">
          <DialogBody>
            <Field label="Name" error={error}><Input name="title" placeholder="e.g. Shop fitting, ground floor" /></Field>
            <Field label="Date"><DatePicker withTime language="en-GB" value={date} onValueChange={setDate} /></Field>
            <Field label="Place"><Input name="place" placeholder="Street and city" /></Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
            <Button type="submit" variant="primary">Create order</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function PageList() {
  const [orders, setOrders] = React.useState(sample)
  const [view, setView] = React.useState("upcoming")
  const [selectedId, setSelectedId] = React.useState<string>()
  const [open, setOpen] = React.useState(false)
  const [removing, setRemoving] = React.useState(false)
  const selected = orders.find((order) => order.id === selectedId)

  const days = new Map<string, Order[]>()
  if (view === "upcoming") {
    for (const order of [...orders].sort((a, b) => a.date.getTime() - b.date.getTime())) {
      days.set(day.format(order.date), [...(days.get(day.format(order.date)) ?? []), order])
    }
  }

  function remove() {
    const before = orders
    setOrders(orders.filter((order) => order.id !== selectedId))
    setOpen(false)
    toast.success("Order deleted", { action: { label: "Undo", onClick: () => setOrders(before) } })
  }

  return (
    <>
      <AppNav brand="Studio" aria-label="Main" actions={<><Button variant="ghost" size="icon-sm" aria-label="Notifications"><BellIcon /></Button><Avatar name="Mara Vogt" size="sm" /></>}>
        <AppNavLink href="#" active icon={<CalendarDaysIcon />}>Orders</AppNavLink>
        <AppNavLink href="#" icon={<UsersIcon />}>Customers</AppNavLink>
        <AppNavLink href="#" icon={<DocumentTextIcon />}>Invoices</AppNavLink>
      </AppNav>
      <Page>
        <PageHeader
          title="Orders"
          actions={
            <>
              <Segment value={view} onValueChange={setView} aria-label="Period">
                <SegmentItem value="upcoming">Upcoming</SegmentItem>
                <SegmentItem value="past">Past</SegmentItem>
              </Segment>
              <NewOrder onCreate={(order) => { setOrders([...orders, order]); setView("upcoming") }} />
            </>
          }
        />
        {days.size === 0 ? (
          <EmptyState icon={<CalendarDaysOutline />} title={view === "past" ? "No past orders" : "No orders yet"} description={view === "past" ? "Finished orders show up here." : "Create the first one with “New” at the top."} />
        ) : (
          <Timeline>
            {[...days].map(([label, items]) => (
              <TimelineGroup key={label} title={label} subtitle={weekday.format(items[0].date)}>
                {items.map((order) => (
                  <Card key={order.id} interactive asChild>
                    <button type="button" onClick={() => { setSelectedId(order.id); setOpen(true) }}>
                      <span className="block text-subtle-foreground">{time.format(order.date)}</span>
                      <span className="mt-0.5 mb-1.5 block text-item">{order.title}</span>
                      <span className="flex items-center gap-2 text-sm text-muted-foreground"><MapPinIcon className="size-4" />{order.place}</span>
                      <span className="mt-3 flex items-center gap-2"><Status confirmed={order.confirmed} /><AvatarGroup people={order.people} /></span>
                    </button>
                  </Card>
                ))}
              </TimelineGroup>
            ))}
          </Timeline>
        )}
      </Page>

      <SidePanel open={open} onOpenChange={setOpen}>
        {selected ? (
          <SidePanelContent
            title={selected.title}
            meta={<><Status confirmed={selected.confirmed} />Order {selected.id}</>}
            actions={
              <>
                <Button size="sm" onClick={() => { void navigator.clipboard?.writeText(selected.id).then(() => toast.success("Number copied"), () => toast.error("Copying is blocked in this browser")) }}><Square2StackIcon />Copy number</Button>
                <Button size="sm"><ArrowUpRightIcon />Full page</Button>
                <Menu>
                  <MenuTrigger asChild><Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="More"><EllipsisHorizontalIcon /></Button></MenuTrigger>
                  <MenuContent align="end">
                    <MenuItem icon={<PencilIcon />} onSelect={() => setOrders(orders.map((order) => (order.id === selected.id ? { ...order, confirmed: !order.confirmed } : order)))}>{selected.confirmed ? "Mark as waiting" : "Confirm"}</MenuItem>
                    <MenuSeparator />
                    <MenuItem icon={<TrashIcon />} destructive onSelect={() => setRemoving(true)}>Delete</MenuItem>
                  </MenuContent>
                </Menu>
              </>
            }
          >
            <div className="mt-1 grid gap-4 sm:grid-cols-2">
              {[
                { icon: <CalendarDaysIcon />, title: `${weekday.format(selected.date)}, ${day.format(selected.date)}`, text: time.format(selected.date) },
                { icon: <MapPinIcon />, title: selected.place.split(", ")[0], text: selected.place.split(", ")[1] },
              ].map((fact) => (
                <div key={fact.title} className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-muted text-muted-foreground [&_svg]:size-4">{fact.icon}</span>
                  <span className="min-w-0"><span className="block font-strong">{fact.title}</span>{fact.text ? <span className="block text-sm text-muted-foreground">{fact.text}</span> : null}</span>
                </div>
              ))}
            </div>
            <SidePanelSection title="Notes"><p>{selected.notes || <span className="text-subtle-foreground">No notes yet.</span>}</p></SidePanelSection>
          </SidePanelContent>
        ) : null}
      </SidePanel>
      <Confirm
        open={removing}
        onOpenChange={setRemoving}
        icon={<TrashOutline />}
        title="Delete this order?"
        description={`“${selected?.title ?? "The order"}” will be removed for everyone on the team.`}
        confirmLabel="Delete order"
        cancelLabel="Keep"
        destructive
        onConfirm={remove}
      />
    </>
  )
}
