"use client"

import * as React from "react"
import { Dialog, Slot } from "radix-ui"
import { Bars3Icon } from "@heroicons/react/16/solid"
import { ChevronDoubleLeftIcon } from "@heroicons/react/24/outline"

import { Button } from "./button"
import { cn } from "./cn"
import { overlayStyles } from "./dialog"
import { Glide } from "./glide"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

type SidebarContextValue = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}
const SidebarContext = React.createContext<SidebarContextValue | null>(null)
function useSidebar() {
  const sidebar = React.useContext(SidebarContext)
  if (!sidebar) throw new Error("Sidebar parts belong inside SidebarProvider")
  return sidebar
}

const small = "(max-width: 767px)"
const watchSmall = (run: () => void) => { const query = matchMedia(small); query.addEventListener("change", run); return () => query.removeEventListener("change", run) }

type SidebarProviderProps = React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Keeps the state in this browser under the given name. */
  remember?: string
}

/** Holds Sidebar and SidebarInset side by side. ⌘B or Ctrl B folds the sidebar. */
function SidebarProvider({ defaultOpen = true, open: openProp, onOpenChange, remember, className, ...props }: SidebarProviderProps) {
  const isMobile = React.useSyncExternalStore(watchSmall, () => matchMedia(small).matches, () => false)
  const [openMobile, setOpenMobile] = React.useState(false)
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState

  React.useEffect(() => {
    if (!remember) return
    try { const saved = localStorage.getItem(remember); if (saved) setOpenState(saved === "open") } catch {}
  }, [remember])
  const setOpen = React.useCallback((next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
    if (remember) try { localStorage.setItem(remember, next ? "open" : "closed") } catch {}
  }, [onOpenChange, remember])
  const toggleSidebar = React.useCallback(() => { if (isMobile) setOpenMobile((now) => !now); else setOpen(!open) }, [isMobile, open, setOpen])

  React.useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return
      if ((event.target as HTMLElement).isContentEditable) return
      event.preventDefault()
      toggleSidebar()
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [toggleSidebar])

  const value = React.useMemo<SidebarContextValue>(
    () => ({ state: open ? "expanded" : "collapsed", open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }),
    [open, setOpen, openMobile, isMobile, toggleSidebar]
  )
  return (
    <SidebarContext.Provider value={value}>
      <div data-slot="sidebar-wrapper" className={cn("group/wrapper flex min-h-(--sidebar-height,100svh) w-full bg-background has-data-[variant=inset]:bg-[color-mix(in_oklab,var(--background),var(--foreground)_4%)]", className)} {...props} />
    </SidebarContext.Provider>
  )
}

const surface = "flex h-full w-full flex-col rounded-[26px] px-2.5 py-3 glass"

type SidebarProps = React.ComponentProps<"aside"> & {
  side?: "left" | "right"
  /** floating is a glass tile above the page. inset lies flat and lifts the page instead. */
  variant?: "floating" | "inset"
}

function Sidebar({ side = "left", variant = "floating", className, children, "aria-label": label = "Sidebar", ...props }: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()
  if (isMobile) {
    return (
      <Dialog.Root open={openMobile} onOpenChange={setOpenMobile}>
        <Dialog.Portal>
          <Dialog.Overlay className={overlayStyles} />
          <Dialog.Content
            aria-describedby={undefined}
            data-slot="sidebar"
            data-state-sidebar="expanded"
            className={cn("group/sidebar fixed inset-y-3 z-50 w-[min(272px,calc(100vw-48px))] outline-none data-[state=closed]:animate-leave data-[state=open]:animate-fade", side === "left" ? "left-3" : "right-3", className)}
          >
            <Dialog.Title className="sr-only">{label}</Dialog.Title>
            <div className={cn(surface, "bg-background!")}>{children}</div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    )
  }
  return (
    <aside
      data-slot="sidebar"
      data-state-sidebar={state}
      data-variant={variant}
      aria-label={label}
      className={cn(
        "group/sidebar sticky top-0 z-30 h-(--sidebar-height,100svh) w-[264px] shrink-0 py-3 transition-[width] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] data-[state-sidebar=collapsed]:w-[76px] motion-reduce:transition-none",
        side === "left" ? "pl-3" : "order-last pr-3",
        className
      )}
      {...props}
    >
      <div className={variant === "inset" ? "flex h-full w-full flex-col px-2.5" : surface}>{children}</div>
    </aside>
  )
}

const fades = "transition-opacity duration-150 group-data-[state-sidebar=collapsed]/sidebar:pointer-events-none group-data-[state-sidebar=collapsed]/sidebar:opacity-0"

/** Text that fades away when the sidebar folds, for example the name next to a logo. */
function SidebarLabel({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="sidebar-label" className={cn("min-w-0 truncate", fades, className)} {...props} />
}

/** Logo and name. Use a logo that is 32px wide. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex shrink-0 items-center gap-2.5 overflow-hidden pb-3 pl-1.5 text-base font-semibold tracking-[-0.01em] whitespace-nowrap", className)} {...props} />
}

/** Holds the groups. The current link sits on a bright tile that glides along. */
function SidebarContent({ className, children, "aria-label": label = "Main", ...props }: React.ComponentProps<"nav">) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={label}
      onClickCapture={(event) => { if (isMobile && (event.target as Element).closest("[data-slot=sidebar-menu-button]")) setOpenMobile(false) }}
      className={cn("-mx-2.5 min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-2.5 py-px [scrollbar-width:none]", className)}
      {...props}
    >
      <div className="relative flex flex-col">
        <Glide mark="left" />
        {children}
      </div>
    </nav>
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" className={cn("[&+&]:pt-4", className)} {...props} />
}
function SidebarGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group-label" className={cn("px-3 pb-1.5 text-caption whitespace-nowrap text-subtle-foreground", fades, className)} {...props} />
}
function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex flex-col gap-0.5", className)} {...props} />
}
function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("relative", className)} {...props} />
}

type SidebarMenuButtonProps = React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  /** Shows next to the icon while the sidebar is folded. Usually the same word as the label. */
  tooltip?: React.ReactNode
}

/** An outline icon and a label in a span. Use asChild for links. */
function SidebarMenuButton({ asChild, isActive, tooltip, className, ...props }: SidebarMenuButtonProps) {
  const { state, isMobile } = useSidebar()
  const Tag = asChild ? Slot.Root : "button"
  const button = (
    <Tag
      data-slot="sidebar-menu-button"
      aria-current={isActive ? "page" : undefined}
      {...(asChild ? {} : { type: "button" as const })}
      className={cn(
        "relative flex h-10 w-full items-center gap-[11px] overflow-hidden rounded-[12px] px-3 text-left text-[15px] leading-5 font-medium whitespace-nowrap text-muted-foreground outline-ring transition-colors [corner-shape:squircle]",
        "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-transparent aria-[current=page]:text-foreground disabled:pointer-events-none disabled:opacity-45",
        "[&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:transition-[scale] active:[&>svg]:scale-90",
        "[&>span]:min-w-0 [&>span]:truncate [&>span]:transition-opacity [&>span]:duration-150 group-data-[state-sidebar=collapsed]/sidebar:[&>span]:opacity-0",
        className
      )}
      {...props}
    />
  )
  if (!tooltip) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={14} hidden={state === "expanded" || isMobile}>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

/** A count. Put it after SidebarMenuButton. */
function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      className={cn(
        "pointer-events-none absolute top-1/2 right-3 grid h-[19px] min-w-[19px] -translate-y-1/2 place-items-center rounded-full bg-destructive px-[5px] text-[11px] leading-none font-semibold text-destructive-foreground",
        "group-data-[state-sidebar=collapsed]/sidebar:top-0.5 group-data-[state-sidebar=collapsed]/sidebar:right-0.5 group-data-[state-sidebar=collapsed]/sidebar:h-4 group-data-[state-sidebar=collapsed]/sidebar:min-w-4 group-data-[state-sidebar=collapsed]/sidebar:translate-y-0 group-data-[state-sidebar=collapsed]/sidebar:px-1",
        className
      )}
      {...props}
    />
  )
}

/** Sits at the bottom, for example with SidebarCollapse and the signed in person. */
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("flex shrink-0 flex-col gap-2 pt-2", className)} {...props} />
}

/** The signed in person: an Avatar and a SidebarLabel. */
function SidebarUser({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-user" className={cn("flex items-center gap-2.5 overflow-hidden border-t border-border pt-2.5 pl-1.5 text-sm leading-[18px] whitespace-nowrap", className)} {...props} />
}

/** Folds the sidebar to a slim bar with icons. */
function SidebarCollapse({ collapseLabel = "Collapse", expandLabel = "Expand", ...props }: Omit<SidebarMenuButtonProps, "children" | "tooltip" | "asChild" | "isActive"> & { collapseLabel?: string; expandLabel?: string }) {
  const { state, isMobile, toggleSidebar } = useSidebar()
  if (isMobile) return null
  const label = state === "expanded" ? collapseLabel : expandLabel
  return (
    <SidebarMenuButton aria-label={label} tooltip={expandLabel} onClick={toggleSidebar} {...props}>
      <ChevronDoubleLeftIcon className="transition-[rotate,scale] duration-300 group-data-[state-sidebar=collapsed]/sidebar:rotate-180" />
      <span>{collapseLabel}</span>
    </SidebarMenuButton>
  )
}

/** Opens the sidebar on phones. Place it left of the page title. */
function SidebarTrigger({ className, "aria-label": label = "Open menu", ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar()
  return <Button size="icon" aria-label={label} onClick={toggleSidebar} className={cn("md:hidden", className)} {...props}><Bars3Icon /></Button>
}

/** The page next to the sidebar. */
function SidebarInset({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-inset" className={cn("min-w-0 flex-1 group-has-data-[variant=inset]/wrapper:m-2 group-has-data-[variant=inset]/wrapper:rounded-[20px] group-has-data-[variant=inset]/wrapper:bg-background group-has-data-[variant=inset]/wrapper:shadow-[var(--elevation-raised),0_0_0_1px_var(--border)] group-has-data-[variant=inset]/wrapper:[corner-shape:squircle]", className)} {...props} />
}

export { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarUser, useSidebar }
