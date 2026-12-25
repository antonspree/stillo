"use client"

import * as React from "react"
import { ArchiveBoxIcon as ArchiveSmall, ArrowLeftIcon, ArrowUturnLeftIcon, MagnifyingGlassIcon, StarIcon as StarSolid } from "@heroicons/react/16/solid"
import { ArchiveBoxIcon, EnvelopeOpenIcon, InboxIcon, PaperAirplaneIcon, StarIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { cn } from "./cn"
import { EmptyState } from "./empty-state"
import { IconInput, Textarea } from "./input"
import { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarUser } from "./sidebar"
import { SidebarPanel } from "./sidebar-parts"
import { toast } from "./toast"

type Mail = { id: string; from: string; email: string; subject: string; text: string; time: string; label: string; box: "inbox" | "sent" | "archive"; unread?: boolean; starred?: boolean }

const sample: Mail[] = [
  { id: "1", from: "Lena Kurz", email: "lena@cafe-linde.de", subject: "Measuring on Tuesday", text: "Hi Mara,\n\nTuesday at half past nine works well. The café opens at eleven, so you will have the room to yourselves. The key is with the bakery next door.\n\nCould you also have a look at the window seat? We are thinking about storage below it.\n\nBest\nLena", time: "09:15", label: "Customers", box: "inbox", unread: true, starred: true },
  { id: "2", from: "Jonas Reil", email: "jonas@studio.app", subject: "Oak for the counter", text: "The supplier has 40 mm oak again, but only until Friday. I would take 6 square metres, that also covers the bench.\n\nShall I order?", time: "08:42", label: "Team", box: "inbox", unread: true },
  { id: "3", from: "Buchhandlung Ost", email: "kontakt@buchhandlung-ost.de", subject: "Thank you for the shelves", text: "Everyone who comes in touches the wood first and the books second. We are very happy.\n\nPlease send the final invoice to the same address as before.", time: "Yesterday", label: "Customers", box: "inbox" },
  { id: "4", from: "Tuana Sari", email: "tuana@studio.app", subject: "Photos from Halle", text: "I put 12 photos into the order. The third one shows the crack in the old floor, we should mention it in the offer.", time: "Yesterday", label: "Team", box: "inbox" },
  { id: "5", from: "Holz Brandt", email: "service@holz-brandt.de", subject: "New prices from January", text: "From 1 January the prices for beech and ash go up by 4 percent. Orders that reach us before the end of the year keep the old price.", time: "Monday", label: "Suppliers", box: "inbox" },
  { id: "6", from: "Dr. Seidel", email: "praxis@dr-seidel.de", subject: "Re: Samples for the reception desk", text: "The linoleum in olive is the one. Please go ahead with the offer.", time: "Monday", label: "Customers", box: "archive" },
]
const boxes = [["inbox", "Inbox", InboxIcon], ["starred", "Starred", StarIcon], ["sent", "Sent", PaperAirplaneIcon], ["archive", "Archive", ArchiveBoxIcon]] as const
const labels = [["Customers", "bg-chart-1"], ["Team", "bg-chart-3"], ["Suppliers", "bg-chart-2"]] as const

export function Inbox() {
  const [mails, setMails] = React.useState(sample)
  const [place, setPlace] = React.useState("inbox")
  const [openId, setOpenId] = React.useState<string>()
  const [query, setQuery] = React.useState("")
  const [reply, setReply] = React.useState("")
  const mail = mails.find((item) => item.id === openId)
  const patch = (id: string, part: Partial<Mail>) => setMails((now) => now.map((item) => item.id === id ? { ...item, ...part } : item))
  const word = query.trim().toLowerCase()
  const shown = mails.filter((item) => (place === "starred" ? item.starred : place.startsWith("label:") ? item.label === place.slice(6) : item.box === place) && (!word || `${item.from} ${item.subject} ${item.text}`.toLowerCase().includes(word)))
  const unread = mails.filter((item) => item.unread && item.box === "inbox").length
  const title = boxes.find(([id]) => id === place)?.[1] ?? place.slice(6)
  const go = (id: string) => { setPlace(id); setOpenId(undefined) }
  const open = (item: Mail) => { setOpenId(item.id); setReply(""); patch(item.id, { unread: false }) }
  const archive = (item: Mail) => { patch(item.id, { box: "archive", unread: false }); setOpenId(undefined); toast.success("Archived", { action: { label: "Undo", onClick: () => patch(item.id, { box: item.box }) } }) }

  return (
    <SidebarProvider remember="inbox">
      <Sidebar>
        <SidebarHeader><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-[15px] text-primary-foreground [corner-shape:squircle]">S</span><SidebarLabel>Studio</SidebarLabel></SidebarHeader>
        <SidebarContent>
          <SidebarGroup><SidebarMenu>{boxes.map(([id, name, Icon]) => <SidebarMenuItem key={id}><SidebarMenuButton isActive={place === id} tooltip={name} onClick={() => go(id)}><Icon /><span>{name}</span></SidebarMenuButton>{id === "inbox" && unread ? <SidebarMenuBadge>{unread}</SidebarMenuBadge> : null}</SidebarMenuItem>)}</SidebarMenu></SidebarGroup>
          <SidebarGroup><SidebarGroupLabel>Labels</SidebarGroupLabel><SidebarMenu>{labels.map(([name, color]) => <SidebarMenuItem key={name}><SidebarMenuButton isActive={place === `label:${name}`} tooltip={name} onClick={() => go(`label:${name}`)}><i aria-hidden className="grid size-5 shrink-0 place-items-center"><b className={cn("size-2.5 rounded-[4px]", color)} /></i><span>{name}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarGroup>
        </SidebarContent>
        <SidebarFooter><SidebarCollapse /><SidebarUser><Avatar name="Mara Vogt" size="sm" /><SidebarLabel>Mara Vogt</SidebarLabel></SidebarUser></SidebarFooter>
      </Sidebar>
      <SidebarPanel title={title} actions={<SidebarTrigger />} className={cn("lg:w-[360px]", mail && "max-lg:hidden", !mail && "md:max-lg:w-full md:max-lg:border-r-0")} header={<IconInput icon={<MagnifyingGlassIcon />} type="search" aria-label="Search mail" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} />}>
        {shown.length ? (
          <ul className="grid gap-0.5">
            {shown.map((item) => (
              <li key={item.id}>
                <button type="button" aria-current={item.id === openId || undefined} onClick={() => open(item)} className="block w-full rounded-[14px] p-3 text-left outline-ring transition-colors [corner-shape:squircle] hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-current:bg-card aria-current:shadow-[var(--elevation-raised),0_0_0_1px_var(--border)]">
                  <span className="flex items-center gap-2">{item.unread ? <span className="size-2 shrink-0 rounded-full bg-brand"><span className="sr-only">Unread</span></span> : null}<span className={cn("min-w-0 flex-1 truncate", item.unread ? "font-semibold" : "font-strong")}>{item.from}</span>{item.starred ? <StarSolid aria-label="Starred" className="size-3.5 text-warning" /> : null}<span className="text-caption text-subtle-foreground">{item.time}</span></span>
                  <span className="mt-0.5 block truncate text-sm">{item.subject}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm text-subtle-foreground">{item.text}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="px-3 py-8 text-center text-muted-foreground">{word ? `Nothing found for “${query}”.` : "Nothing here."}</p>}
      </SidebarPanel>
      <SidebarInset className={cn("flex h-(--sidebar-height,100svh) flex-col", !mail && "max-lg:hidden")}>
        {mail ? (
          <>
            <header className="flex shrink-0 items-center gap-1 border-b border-border px-4 py-3">
              <Button variant="ghost" size="icon-sm" aria-label="Back to the list" className="lg:hidden" onClick={() => setOpenId(undefined)}><ArrowLeftIcon /></Button>
              <span className="flex-1" />
              <Button variant="ghost" size="icon-sm" aria-label={mail.starred ? "Remove star" : "Add star"} aria-pressed={Boolean(mail.starred)} onClick={() => patch(mail.id, { starred: !mail.starred })}><StarSolid className={mail.starred ? "text-warning" : undefined} /></Button>
              {mail.box !== "archive" ? <Button size="sm" onClick={() => archive(mail)}><ArchiveSmall />Archive</Button> : null}
            </header>
            <article key={mail.id} className="min-h-0 flex-1 animate-fade overflow-y-auto px-6 py-7 max-sm:px-4">
              <div className="mx-auto max-w-[640px]">
                <h1 className="text-title">{mail.subject}</h1>
                <div className="mt-4 mb-6 flex items-center gap-3"><Avatar name={mail.from} /><div className="min-w-0 flex-1"><p className="truncate font-strong">{mail.from}</p><p className="truncate text-sm text-subtle-foreground">{mail.email}</p></div><span className="text-sm text-subtle-foreground">{mail.time}</span></div>
                <p className="leading-[1.65] whitespace-pre-wrap">{mail.text}</p>
                <form className="mt-8 grid gap-2" onSubmit={(event) => { event.preventDefault(); if (!reply.trim()) return; setMails([{ id: crypto.randomUUID(), from: "Mara Vogt", email: "mara@studio.app", subject: `Re: ${mail.subject}`, text: reply.trim(), time: "Now", label: mail.label, box: "sent" }, ...mails]); setReply(""); toast.success("Reply sent") }}>
                  <Textarea aria-label="Reply" className="min-h-28" placeholder={`Reply to ${mail.from}`} value={reply} onChange={(event) => setReply(event.target.value)} />
                  <div className="flex justify-end"><Button type="submit" variant="primary" disabled={!reply.trim()}><ArrowUturnLeftIcon />Send reply</Button></div>
                </form>
              </div>
            </article>
          </>
        ) : <EmptyState className="m-auto" icon={<EnvelopeOpenIcon />} title="Pick a message" description="It opens here next to the list." />}
      </SidebarInset>
    </SidebarProvider>
  )
}
