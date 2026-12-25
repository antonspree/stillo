"use client"

import * as React from "react"
import { ChevronRightIcon, ChevronUpDownIcon, PlusIcon, XMarkIcon } from "@heroicons/react/16/solid"
import { ArrowLeftIcon } from "@heroicons/react/24/outline"
import { Slot } from "radix-ui"

import { Button } from "./button"
import { cn } from "./cn"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "./menu"
import { SidebarMenuItem, SidebarMenuButton, useSidebar } from "./sidebar"

const folds = "group-data-[state-sidebar=collapsed]/sidebar:hidden"
const chevron = "size-4 shrink-0 text-subtle-foreground transition-transform"

/** A SidebarGroup whose label folds the links below it. */
function SidebarSection({ label, defaultOpen = true, className, children }: { label: React.ReactNode; defaultOpen?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <Collapsible defaultOpen={defaultOpen} data-slot="sidebar-group" className={cn("group/section [[data-slot=sidebar-group]+&]:pt-3", className)}>
      <CollapsibleTrigger className={cn("mb-0.5 flex h-8 w-full items-center justify-between rounded-[10px] px-3 text-caption whitespace-nowrap text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2", folds)}>
        {label}<ChevronRightIcon className={cn(chevron, "group-data-[state=open]/section:rotate-90")} />
      </CollapsibleTrigger>
      <CollapsibleContent className="-mx-2.5 px-2.5 py-px">{children}</CollapsibleContent>
    </Collapsible>
  )
}

/** A link with sub pages. In a folded sidebar the first click unfolds the sidebar. */
function SidebarTree({ icon, label, defaultOpen, children }: { icon: React.ReactNode; label: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const { state, isMobile, setOpen: unfold } = useSidebar()
  const [open, setOpen] = React.useState(Boolean(defaultOpen))
  const folded = state === "collapsed" && !isMobile
  return (
    <SidebarMenuItem>
      <Collapsible open={open && !folded} onOpenChange={(next) => { if (folded) { unfold(true); setOpen(true) } else setOpen(next) }} className="group/tree">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton data-slot="sidebar-tree" tooltip={label}>{icon}<span className="flex-1">{label}</span><ChevronRightIcon className={cn(chevron, "size-4! group-data-[state=open]/tree:rotate-90", folds)} /></SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent className="-mx-2.5 px-2.5"><ul className="my-0.5 ml-[21px] grid gap-0.5 border-l-[1.5px] border-border pl-2.5">{children}</ul></CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  )
}

/** One sub page inside SidebarTree. Text only, no icon. */
function SidebarTreeItem({ asChild, isActive, className, ...props }: React.ComponentProps<"a"> & { asChild?: boolean; isActive?: boolean }) {
  const Tag = asChild ? Slot.Root : "a"
  return (
    <li>
      <Tag
        data-slot="sidebar-menu-button"
        aria-current={isActive ? "page" : undefined}
        className={cn("relative flex h-9 w-full items-center truncate rounded-[10px] px-3 text-left text-[15px] font-medium text-muted-foreground outline-ring transition-colors [corner-shape:squircle] hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-transparent aria-[current=page]:text-foreground", className)}
        {...props}
      />
    </li>
  )
}

type SidebarSpace = { id: string; name: string; note?: string; /** 32px wide. */ mark?: React.ReactNode }

/** Switches between teams or workspaces. Takes the place of the logo. */
function SidebarSwitcher({ spaces, value, onValueChange, onAdd, addLabel = "Add workspace", label = "Workspace", className }: { spaces: SidebarSpace[]; value: string; onValueChange: (id: string) => void; onAdd?: () => void; addLabel?: string; label?: string; className?: string }) {
  const current = spaces.find((space) => space.id === value) ?? spaces[0]
  const mark = (space: SidebarSpace) => space.mark ?? <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-[15px] font-semibold text-primary-foreground [corner-shape:squircle]">{space.name[0]}</span>
  return (
    <Menu>
      <MenuTrigger data-slot="sidebar-switcher" aria-label={`${label}: ${current.name}`} className={cn("flex w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-[14px] p-1.5 text-left whitespace-nowrap outline-ring transition-colors [corner-shape:squircle] hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-expanded:bg-accent", className)}>
        {mark(current)}
        <span className={cn("min-w-0 flex-1", folds)}><span className="block truncate text-[15px] leading-5 font-semibold tracking-[-0.01em]">{current.name}</span>{current.note ? <span className="block truncate text-[12px] leading-4 text-subtle-foreground">{current.note}</span> : null}</span>
        <ChevronUpDownIcon className={cn("mr-1 size-4 shrink-0 text-subtle-foreground", folds)} />
      </MenuTrigger>
      <MenuContent className="w-60">
        <MenuRadioGroup value={current.id} onValueChange={onValueChange}>
          {spaces.map((space) => <MenuRadioItem key={space.id} value={space.id} description={space.note}>{space.name}</MenuRadioItem>)}
        </MenuRadioGroup>
        {onAdd ? <><MenuSeparator /><MenuItem icon={<PlusIcon />} onSelect={onAdd}>{addLabel}</MenuItem></> : null}
      </MenuContent>
    </Menu>
  )
}

/** Takes the place of SidebarContent while someone is inside one area. */
function SidebarPage({ title, onBack, backLabel = "Back", className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { title: string; onBack: () => void; backLabel?: string }) {
  return (
    <div data-slot="sidebar-page" className={cn("flex min-h-0 flex-1 animate-slide flex-col", className)} {...props}>
      <button type="button" aria-label={`${backLabel}: ${title}`} onClick={onBack} className="mb-1 flex h-10 shrink-0 items-center gap-[11px] rounded-[12px] px-3 text-[15px] font-semibold whitespace-nowrap outline-ring transition-colors [corner-shape:squircle] hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"><ArrowLeftIcon className="size-5 shrink-0 text-subtle-foreground" /><span className={folds}>{title}</span></button>
      {children}
    </div>
  )
}

/** A second column next to the sidebar: the pages of an area or a list to pick from. */
function SidebarPanel({ title, actions, onClose, closeLabel = "Close", header, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title: string; actions?: React.ReactNode; onClose?: () => void; closeLabel?: string; /** Below the title, for example a search field. */ header?: React.ReactNode }) {
  return (
    <section data-slot="sidebar-panel" aria-label={title} className={cn("sticky top-0 flex h-(--sidebar-height,100svh) w-80 shrink-0 animate-fade flex-col border-r border-border max-md:w-full max-md:border-r-0 md:ml-3", className)} {...props}>
      <header className="grid shrink-0 gap-3 px-4 pt-5 pb-3">
        <div className="flex min-h-8 items-center gap-2"><h2 className="min-w-0 flex-1 truncate text-heading">{title}</h2>{actions}{onClose ? <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={onClose}><XMarkIcon /></Button> : null}</div>
        {header}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">{children}</div>
    </section>
  )
}

export { SidebarPage, SidebarPanel, SidebarSection, SidebarSwitcher, SidebarTree, SidebarTreeItem, type SidebarSpace }
