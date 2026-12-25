"use client"

import * as React from "react"
import { ArrowRightStartOnRectangleIcon, ClipboardDocumentListIcon, Cog6ToothIcon, DocumentTextIcon, MoonIcon, PaperAirplaneIcon, PhotoIcon, PlusIcon, UserIcon } from "@heroicons/react/24/outline"

import { CommandDialog, CommandEmpty, CommandFilters, CommandFooter, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut, CommandText, CommandTrigger } from "./command"
import { Kbd, KbdGroup } from "./kbd"
import { toast } from "./toast"

type SearchResult = { id: string; kind: string; title: string; description: string; date?: string }
type SearchAction = { label: string; icon: React.ReactNode; group: string; keys?: string[]; words?: string[]; run?: () => void }

const kinds: Record<string, { label: string; icon: React.ReactNode }> = {
  order: { label: "Orders", icon: <ClipboardDocumentListIcon /> },
  customer: { label: "Customers", icon: <UserIcon /> },
  document: { label: "Documents", icon: <DocumentTextIcon /> },
  photo: { label: "Photos", icon: <PhotoIcon /> },
}
const results: SearchResult[] = [
  { id: "1", kind: "order", title: "Measuring at Café Linde", description: "Counter, shelf wall and bench on the ground floor", date: "29 Dec" },
  { id: "2", kind: "order", title: "Handover at Buchhandlung Ost", description: "Bring the care instructions for the shelves", date: "7 Jan" },
  { id: "3", kind: "customer", title: "Lena Kurz", description: "Café Linde, Leipzig" },
  { id: "4", kind: "customer", title: "Dr. Seidel", description: "Practice in Halle, reception desk" },
  { id: "5", kind: "document", title: "Offer 2026-114", description: "Café Linde, 3 pages", date: "22 Dec" },
  { id: "6", kind: "document", title: "Price list for oak", description: "Holz Brandt, valid until 31 December", date: "18 Dec" },
  { id: "7", kind: "photo", title: "cafe-linde-window.jpg", description: "The window seat from the inside", date: "20 Dec" },
]
const actions: SearchAction[] = [
  { group: "Create", label: "New order", icon: <PlusIcon />, keys: ["⌥", "N"], words: ["add", "create"] },
  { group: "Create", label: "Send an offer", icon: <PaperAirplaneIcon />, keys: ["⌥", "O"], words: ["quote"] },
  { group: "General", label: "Settings", icon: <Cog6ToothIcon />, words: ["preferences", "account"] },
  { group: "General", label: "Change appearance", icon: <MoonIcon />, words: ["dark", "light", "theme"] },
  { group: "General", label: "Sign out", icon: <ArrowRightStartOnRectangleIcon />, words: ["log out"] },
]

/** Finds everything: first actions and recent things, then results by kind. */
export function Search({ items = results, commands = actions, onOpen, trigger = true }: { items?: SearchResult[]; commands?: SearchAction[]; onOpen?: (item: SearchResult) => void; trigger?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [kind, setKind] = React.useState("all")
  const word = query.trim().toLowerCase()
  const hits = items.filter((item) => (kind === "all" || item.kind === kind) && (!word || `${item.title} ${item.description}`.toLowerCase().includes(word)))
  const jobs = kind === "all" ? commands.filter((action) => !word || [action.label, ...(action.words ?? [])].join(" ").toLowerCase().includes(word)) : []
  // The first result is always the one Enter opens.
  const [picked, setPicked] = React.useState("")
  const top = (!word && kind === "all" ? items[0]?.id : hits[0]?.id) ?? jobs[0]?.label ?? ""
  React.useEffect(() => setPicked(top), [top, word, kind, open])
  const close = () => { setOpen(false); setQuery(""); setKind("all") }
  const present = Object.keys(kinds).filter((id) => items.some((item) => item.kind === id))
  const row = (item: SearchResult) => (
    <CommandItem key={item.id} value={item.id} onSelect={() => { close(); if (onOpen) onOpen(item); else toast(`Opened “${item.title}”`) }}>
      {kinds[item.kind]?.icon}<CommandText query={query} description={item.description}>{item.title}</CommandText>{item.date ? <span className="text-sm whitespace-nowrap text-subtle-foreground">{item.date}</span> : null}
    </CommandItem>
  )
  const job = (action: SearchAction) => <CommandItem key={action.label} value={action.label} onSelect={() => { close(); if (action.run) action.run(); else toast(action.label) }}>{action.icon}<CommandText query={query}>{action.label}</CommandText>{action.keys ? <CommandShortcut><KbdGroup keys={action.keys} /></CommandShortcut> : null}</CommandItem>
  return (
    <>
      {trigger ? <CommandTrigger className="w-60" onClick={() => setOpen(true)} /> : null}
      <CommandDialog open={open} onOpenChange={(next) => next ? setOpen(true) : close()} shouldFilter={false} loop value={picked} onValueChange={setPicked} className="max-w-panel">
        <CommandInput value={query} onValueChange={setQuery} placeholder="Search orders, people and documents" end={<Kbd>Esc</Kbd>} />
        <CommandFilters value={kind} onValueChange={setKind} options={[{ value: "all", label: "All" }, ...present.map((id) => ({ value: id, label: kinds[id].label }))]} />
        <CommandList className="h-[min(380px,52vh)]">
          <CommandEmpty>Nothing found for “{query}”. Try a name or a number.</CommandEmpty>
          {!word && kind === "all" ? <CommandGroup heading="Last opened">{items.slice(0, 3).map(row)}</CommandGroup> : hits.length ? <CommandGroup heading={kind === "all" ? "Results" : kinds[kind].label}>{hits.map(row)}</CommandGroup> : null}
          {[...new Set(jobs.map((action) => action.group))].map((group) => <CommandGroup key={group} heading={group}>{jobs.filter((action) => action.group === group).map(job)}</CommandGroup>)}
        </CommandList>
        <CommandFooter className="max-sm:hidden"><span><KbdGroup keys={["↑", "↓"]} />Move</span><span><Kbd>↵</Kbd>Open</span></CommandFooter>
      </CommandDialog>
    </>
  )
}
