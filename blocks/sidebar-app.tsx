"use client"

import * as React from "react"
import { ArrowRightStartOnRectangleIcon, Cog6ToothIcon as CogSmall, DocumentTextIcon, EllipsisHorizontalIcon, UserIcon } from "@heroicons/react/16/solid"
import { BanknotesIcon, CalendarIcon, ClipboardDocumentListIcon, HomeIcon, UsersIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { cn } from "./cn"
import { CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList, CommandTrigger } from "./command"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "./menu"
import { Notifications, type Notification } from "./notifications"
import { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarUser } from "./sidebar"
import { SidebarSection, SidebarSwitcher, SidebarTree, SidebarTreeItem } from "./sidebar-parts"
import { toast } from "./toast"

const spaces = [{ id: "leipzig", name: "Studio Leipzig", note: "Team plan" }, { id: "halle", name: "Studio Halle", note: "Solo plan" }]
const areas = [["Home", <HomeIcon />], ["Orders", <ClipboardDocumentListIcon />], ["Calendar", <CalendarIcon />]] as const
const trees = [["Customers", <UsersIcon />, ["All customers", "Requests", "Import"]], ["Finances", <BanknotesIcon />, ["Offers", "Invoices", "Payments"]]] as const
const favorites = [["Shop fitting", "bg-chart-1"], ["Furniture", "bg-chart-3"], ["Repairs", "bg-chart-2"]] as const

/** The frame of a larger app: workspaces, sub pages, favorites and an account menu. */
export function SidebarApp({ variant = "floating", children }: { variant?: "floating" | "inset"; children?: React.ReactNode }) {
  const [page, setPage] = React.useState("Orders")
  const [space, setSpace] = React.useState("leipzig")
  const [searching, setSearching] = React.useState(false)
  const [news, setNews] = React.useState<Notification[]>([{ id: "1", from: "Jonas Reil", title: "Jonas Reil assigned an order to you", time: "4 min ago", unread: true }, { id: "2", icon: <DocumentTextIcon />, title: "Offer 2026-113 was accepted", time: "Yesterday" }])
  const all = [...areas.map(([name, icon]) => ({ name, icon })), ...trees.flatMap(([, icon, pages]) => pages.map((name) => ({ name, icon })))]
  return (
    <SidebarProvider remember={`sidebar-app-${variant}`}>
      <Sidebar variant={variant}>
        <div className="mb-2 shrink-0"><SidebarSwitcher spaces={spaces} value={space} onValueChange={setSpace} onAdd={() => toast("This is a demo, nothing was added")} /></div>
        <CommandTrigger className="mb-2.5 shrink-0 pl-3.5" onClick={() => setSearching(true)} />
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {areas.map(([name, icon]) => <SidebarMenuItem key={name}><SidebarMenuButton isActive={page === name} tooltip={name} onClick={() => setPage(name)}>{icon}<span>{name}</span></SidebarMenuButton></SidebarMenuItem>)}
              {trees.map(([name, icon, pages]) => <SidebarTree key={name} label={name} icon={icon} defaultOpen={(pages as readonly string[]).includes(page)}>{pages.map((sub) => <SidebarTreeItem key={sub} asChild isActive={page === sub}><button type="button" onClick={() => setPage(sub)}>{sub}</button></SidebarTreeItem>)}</SidebarTree>)}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarSection label="Favorites">
            <SidebarMenu>{favorites.map(([name, color]) => <SidebarMenuItem key={name}><SidebarMenuButton isActive={page === name} tooltip={name} onClick={() => setPage(name)}><i aria-hidden className="grid size-5 shrink-0 place-items-center"><b className={cn("size-2.5 rounded-[4px]", color)} /></i><span>{name}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu>
          </SidebarSection>
        </SidebarContent>
        <SidebarFooter>
          <SidebarCollapse />
          <SidebarUser>
            <Menu>
              <MenuTrigger aria-label="Account of Mara Vogt" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] text-left outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"><Avatar name="Mara Vogt" size="sm" /><SidebarLabel className="flex-1">Mara Vogt</SidebarLabel><SidebarLabel className="flex-none"><EllipsisHorizontalIcon className="size-4 text-subtle-foreground" /></SidebarLabel></MenuTrigger>
              <MenuContent side="top"><MenuItem icon={<UserIcon />}>Profile</MenuItem><MenuItem icon={<CogSmall />}>Settings</MenuItem><MenuSeparator /><MenuItem icon={<ArrowRightStartOnRectangleIcon />}>Sign out</MenuItem></MenuContent>
            </Menu>
          </SidebarUser>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center gap-2 px-6 pt-5 max-sm:px-4"><SidebarTrigger /><h1 className="min-w-0 flex-1 truncate text-title">{page}</h1><Notifications items={news} onReadAll={() => setNews(news.map((item) => ({ ...item, unread: false })))} /></header>
        <main className="p-6 text-muted-foreground max-sm:px-4">{children ?? `Your page “${page}” goes here.`}</main>
      </SidebarInset>
      <CommandDialog open={searching} onOpenChange={setSearching}><CommandInput placeholder="Where to?" /><CommandList><CommandEmpty>Nothing here by that name.</CommandEmpty>{all.map(({ name, icon }) => <CommandItem key={name} onSelect={() => { setPage(name); setSearching(false) }}>{icon}{name}</CommandItem>)}</CommandList></CommandDialog>
    </SidebarProvider>
  )
}
