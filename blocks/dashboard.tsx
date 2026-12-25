"use client"

import * as React from "react"
import { DocumentTextIcon, UserPlusIcon } from "@heroicons/react/16/solid"
import { CalendarIcon, ChartBarSquareIcon, ClipboardDocumentListIcon, Cog6ToothIcon, InboxIcon, UsersIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Card } from "./card"
import { Chart } from "./chart"
import { DataTable, type DataTableColumn } from "./data-table"
import { Notifications, type Notification } from "./notifications"
import { Segment, SegmentItem } from "./segment"
import { SidePanel, SidePanelContent, SidePanelSection } from "./side-panel"
import { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarUser } from "./sidebar"
import { Stat, StatChange, StatGroup } from "./stat"

type Customer = { id: string; name: string; email: string; since: string; plan: string; state: string; value: number }

const customers: Customer[] = [
  { id: "1", name: "Lena Kurz", email: "lena@cafe-linde.de", since: "2026-12-24", plan: "Team", state: "Active", value: 4820 },
  { id: "2", name: "Daniel Okafor", email: "daniel@okafor.design", since: "2026-12-23", plan: "Solo", state: "Waiting", value: 1260 },
  { id: "3", name: "Mei Lin Chen", email: "mei@lin-chen.com", since: "2026-12-22", plan: "Team", state: "Active", value: 3900 },
  { id: "4", name: "Tomás Herrera", email: "tomas@herrera.es", since: "2026-12-22", plan: "Company", state: "Active", value: 12400 },
  { id: "5", name: "Aisha Bello", email: "aisha@bello.studio", since: "2026-12-20", plan: "Solo", state: "Paused", value: 640 },
  { id: "6", name: "Lucas Moreau", email: "lucas@moreau.fr", since: "2026-12-19", plan: "Team", state: "Active", value: 2150 },
  { id: "7", name: "Hannah Weiss", email: "hannah@weiss-bau.de", since: "2026-12-18", plan: "Company", state: "Waiting", value: 9800 },
  { id: "8", name: "Kenji Sato", email: "kenji@sato.jp", since: "2026-12-16", plan: "Solo", state: "Active", value: 880 },
]
const columns: DataTableColumn<Customer>[] = [
  { id: "name", label: "Customer", type: "person", sub: (row) => row.email },
  { id: "since", label: "Since", type: "date" },
  { id: "plan", label: "Plan" },
  { id: "state", label: "State", type: "status", tones: { Active: "success", Waiting: "warning", Paused: "neutral" } },
  { id: "value", label: "Revenue", type: "currency" },
]

const periods: Record<string, { before: string; revenue: string; change: string; orders: string; orderChange: string; data: { day: string; now: number; before: number; orders: number }[]; stats: [string, string, string, boolean?][] }> = {
  week: {
    before: "Last week", revenue: "€18,420", change: "+16.8%", orders: "64", orderChange: "+9.2%",
    data: [["Mon", 2100, 1900, 8], ["Tue", 2900, 2200, 11], ["Wed", 2450, 2600, 9], ["Thu", 3300, 2400, 12], ["Fri", 3900, 3100, 14], ["Sat", 2300, 2050, 7], ["Sun", 1470, 1520, 3]].map(([day, now, before, orders]) => ({ day, now, before, orders }) as never),
    stats: [["New customers", "28", "+8.2%"], ["Offers accepted", "72%", "+3.4%"], ["Late payments", "4", "-20%", true], ["Time to answer", "2.4 h", "+12%", true]],
  },
  month: {
    before: "Last month", revenue: "€74,910", change: "+8.1%", orders: "251", orderChange: "-2.4%",
    data: [["1 Dec", 9100, 8800, 38], ["5 Dec", 11900, 10200, 44], ["9 Dec", 10450, 11600, 41], ["13 Dec", 13300, 12400, 46], ["17 Dec", 15900, 13100, 52], ["21 Dec", 14260, 13180, 30]].map(([day, now, before, orders]) => ({ day, now, before, orders }) as never),
    stats: [["New customers", "112", "+5.6%"], ["Offers accepted", "69%", "+1.1%"], ["Late payments", "11", "-8%", true], ["Time to answer", "2.9 h", "-4%", true]],
  },
}
const euro = (value: number) => `€${value.toLocaleString("en-GB")}`
const areas = [["Overview", ChartBarSquareIcon], ["Inbox", InboxIcon], ["Orders", ClipboardDocumentListIcon], ["Calendar", CalendarIcon], ["Customers", UsersIcon], ["Settings", Cog6ToothIcon]] as const

export function Dashboard() {
  const [area, setArea] = React.useState("Overview")
  const [period, setPeriod] = React.useState("week")
  const [customer, setCustomer] = React.useState<Customer>()
  const [open, setOpen] = React.useState(false)
  const [news, setNews] = React.useState<Notification[]>([
    { id: "1", from: "Jonas Reil", title: "Jonas Reil finished “Handover at Buchhandlung Ost”", time: "12 min ago", unread: true },
    { id: "2", icon: <DocumentTextIcon />, title: "Invoice 2026-112 is overdue", time: "2 hours ago", unread: true },
    { id: "3", icon: <UserPlusIcon />, title: "Hannah Weiss is a new customer", time: "Yesterday" },
  ])
  const now = periods[period]
  return (
    <SidebarProvider remember="dashboard">
      <Sidebar>
        <SidebarHeader><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-[15px] text-primary-foreground [corner-shape:squircle]">S</span><SidebarLabel>Studio</SidebarLabel></SidebarHeader>
        <SidebarContent>
          <SidebarGroup><SidebarMenu>{areas.map(([name, Icon]) => <SidebarMenuItem key={name}><SidebarMenuButton isActive={area === name} tooltip={name} onClick={() => setArea(name)}><Icon /><span>{name}</span></SidebarMenuButton>{name === "Inbox" ? <SidebarMenuBadge>3</SidebarMenuBadge> : null}</SidebarMenuItem>)}</SidebarMenu></SidebarGroup>
        </SidebarContent>
        <SidebarFooter><SidebarCollapse /><SidebarUser><Avatar name="Mara Vogt" size="sm" /><SidebarLabel>Mara Vogt</SidebarLabel></SidebarUser></SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <main className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-4 px-6 py-6 max-sm:px-4">
          <header className="mb-1 flex flex-wrap items-center gap-2">
            <SidebarTrigger />
            <h1 className="mr-auto text-title">{area}</h1>
            {area === "Overview" ? <Segment value={period} onValueChange={setPeriod} aria-label="Period" className="max-sm:order-last max-sm:w-full"><SegmentItem value="week">Week</SegmentItem><SegmentItem value="month">Month</SegmentItem></Segment> : null}
            <Notifications items={news} onReadAll={() => setNews(news.map((item) => ({ ...item, unread: false })))} onOpen={(item) => setNews(news.map((other) => other.id === item.id ? { ...other, unread: false } : other))} />
          </header>
          {area !== "Overview" ? <p className="text-muted-foreground">Your page “{area}” goes here.</p> : <>
          <div className="@container"><StatGroup frame="joined" min={150} className="@max-[640px]:grid-cols-2">{now.stats.map(([label, value, change, invert]) => <Stat key={label} label={label} value={value} change={change} invert={invert} />)}</StatGroup></div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="text-sm text-subtle-foreground">Revenue</h2>
              <p className="mt-0.5 mb-4 flex items-baseline gap-2"><span className="text-[26px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">{now.revenue}</span><StatChange>{now.change}</StatChange></p>
              <Chart label="Revenue" data={now.data} x="day" series={[{ key: "now", label: period === "week" ? "This week" : "This month", tone: "chart-1" }, { key: "before", label: now.before, tone: "neutral" }]} format={euro} formatAxis={(value) => value ? `€${value / 1000}k` : "€0"} />
            </Card>
            <Card className="p-5">
              <h2 className="text-sm text-subtle-foreground">Orders</h2>
              <p className="mt-0.5 mb-4 flex items-baseline gap-2"><span className="text-[26px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">{now.orders}</span><StatChange>{now.orderChange}</StatChange></p>
              <Chart type="bar" label="Orders" data={now.data} x="day" series={[{ key: "orders", label: "Orders", tone: "chart-1" }]} height={252} />
            </Card>
          </div>
          <DataTable title="New customers" data={customers} columns={columns} rowId="id" search="Search customers" filters exportName="customers" pageSize={6} locale="en-GB" currency="EUR" onRowClick={(row) => { setCustomer(row); setOpen(true) }} />
          </>}
        </main>
        <SidePanel open={open} onOpenChange={setOpen}>
          {customer ? <SidePanelContent title={customer.name} meta={<><Badge variant={customer.state === "Active" ? "success" : customer.state === "Waiting" ? "warning" : "neutral"}>{customer.state}</Badge>{customer.plan}</>}><SidePanelSection title="Contact"><a href={`mailto:${customer.email}`} className="w-fit rounded-sm text-brand outline-ring hover:underline focus-visible:outline-2">{customer.email}</a></SidePanelSection><SidePanelSection title="Revenue"><p>{euro(customer.value)}</p></SidePanelSection></SidePanelContent> : null}
        </SidePanel>
      </SidebarInset>
    </SidebarProvider>
  )
}
