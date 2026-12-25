"use client"

import * as React from "react"
import { ChevronRightIcon } from "@heroicons/react/16/solid"
import { ArchiveBoxIcon, BanknotesIcon, ChartBarSquareIcon, ClipboardDocumentListIcon, Cog6ToothIcon, UsersIcon } from "@heroicons/react/24/outline"

import { cn } from "./cn"
import { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "./sidebar"
import { SidebarPage, SidebarPanel } from "./sidebar-parts"

type Area = { name: string; icon: React.ReactNode; count?: number; pages?: { name: string; about: string }[] }

const sample: Area[] = [
  { name: "Overview", icon: <ChartBarSquareIcon /> },
  { name: "Orders", icon: <ClipboardDocumentListIcon />, count: 12, pages: [{ name: "Open", about: "Everything that still needs work" }, { name: "Waiting for approval", about: "Offers without an answer" }, { name: "Finished", about: "Handed over and paid" }] },
  { name: "Customers", icon: <UsersIcon />, count: 3, pages: [{ name: "All customers", about: "People and companies" }, { name: "Requests", about: "New since yesterday" }] },
  { name: "Finances", icon: <BanknotesIcon />, pages: [{ name: "Invoices", about: "Sent, paid and overdue" }, { name: "Expenses", about: "Material and travel" }, { name: "Taxes", about: "Reports for each quarter" }] },
  { name: "Material", icon: <ArchiveBoxIcon />, pages: [{ name: "Stock", about: "What is in the workshop" }, { name: "Suppliers", about: "Prices and delivery times" }] },
  { name: "Settings", icon: <Cog6ToothIcon /> },
]

function Areas({ areas, mode, page, onPage }: { areas: Area[]; mode: "beside" | "replace"; page: [string, string?]; onPage: (area: string, page?: string) => void }) {
  const { isMobile } = useSidebar()
  const [openName, setOpenName] = React.useState<string | undefined>(page[1] ? page[0] : undefined)
  const open = areas.find((area) => area.name === openName)
  const inside = open && (mode === "replace" || isMobile)
  return (
    <>
      <Sidebar>
        <SidebarHeader><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-[15px] text-primary-foreground [corner-shape:squircle]">S</span><SidebarLabel>Studio</SidebarLabel></SidebarHeader>
        {inside ? (
          <SidebarPage key={open.name} title={open.name} onBack={() => setOpenName(undefined)}>
            <SidebarContent><SidebarMenu>{open.pages!.map((sub) => <SidebarMenuItem key={sub.name}><SidebarMenuButton isActive={page[0] === open.name && page[1] === sub.name} tooltip={sub.name} onClick={() => onPage(open.name, sub.name)}>{open.icon}<span>{sub.name}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarContent>
          </SidebarPage>
        ) : (
          <SidebarContent key="areas">
            <SidebarGroup>
              <SidebarMenu>
                {areas.map((area) => (
                  <SidebarMenuItem key={area.name}>
                    {/* A new data-slot keeps the sidebar open on phones while people look for a page. */}
                    <SidebarMenuButton data-slot={area.pages ? "sidebar-area" : "sidebar-menu-button"} isActive={openName ? openName === area.name : page[0] === area.name} aria-expanded={area.pages ? openName === area.name : undefined} tooltip={area.name} onClick={() => { if (area.pages) setOpenName(openName === area.name ? undefined : area.name); else { setOpenName(undefined); onPage(area.name) } }}>
                      {area.icon}<span className="flex-1">{area.name}</span>
                      {area.count ? <span className="text-sm text-subtle-foreground tabular-nums">{area.count}</span> : null}
                      {area.pages ? <ChevronRightIcon className="size-4! text-subtle-foreground group-data-[state-sidebar=collapsed]/sidebar:hidden" /> : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        )}
        <SidebarFooter><SidebarCollapse /></SidebarFooter>
      </Sidebar>
      {open && !inside ? (
        <SidebarPanel key={open.name} title={open.name} onClose={() => setOpenName(undefined)} className="w-72">
          <ul className="grid gap-0.5">{open.pages!.map((sub) => <li key={sub.name}><button type="button" aria-current={page[0] === open.name && page[1] === sub.name ? "page" : undefined} onClick={() => onPage(open.name, sub.name)} className={cn("block w-full rounded-[12px] px-3 py-2 text-left outline-ring transition-colors [corner-shape:squircle] hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-card aria-[current=page]:shadow-[var(--elevation-raised),0_0_0_1px_var(--border)]")}><span className="block font-strong">{sub.name}</span><span className="block text-sm text-subtle-foreground">{sub.about}</span></button></li>)}</ul>
        </SidebarPanel>
      ) : null}
    </>
  )
}

/** For apps with many pages. beside opens them in a second column, replace swaps the sidebar. */
export function SidebarAreas({ areas = sample, mode = "beside", children }: { areas?: Area[]; mode?: "beside" | "replace"; children?: React.ReactNode }) {
  const [page, setPage] = React.useState<[string, string?]>(["Orders", "Open"])
  return (
    <SidebarProvider>
      <Areas areas={areas} mode={mode} page={page} onPage={(area, sub) => setPage([area, sub])} />
      <SidebarInset>
        <header className="flex items-center gap-2 px-6 pt-5 max-sm:px-4"><SidebarTrigger /><div><p className="text-sm text-subtle-foreground">{page[1] ? page[0] : null}</p><h1 className="text-title">{page[1] ?? page[0]}</h1></div></header>
        <main className="p-6 text-muted-foreground max-sm:px-4">{children ?? "Your page goes here."}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
