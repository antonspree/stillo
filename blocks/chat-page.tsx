"use client"

import * as React from "react"
import { BookmarkIcon, EllipsisHorizontalIcon, PencilIcon, PlusIcon, TrashIcon } from "@heroicons/react/16/solid"
import { ChatBubbleLeftIcon, PencilSquareIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { Chat, ChatMessage, useChat, type ChatEntry, type ChatReply } from "./chat"
import { ChatStart } from "./chat-start"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandTrigger } from "./command"
import { DialogShare } from "./dialog-share"
import { Input } from "./input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "./menu"
import { Prompt, PromptAdd } from "./prompt"
import { Sidebar, SidebarCollapse, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarUser } from "./sidebar"
import { toast } from "./toast"

type Thread = { id: string; title: string; group: "Today" | "Yesterday" | "Earlier"; pinned?: boolean; entries: ChatEntry[] }

const wait = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => { const timer = setTimeout(resolve, ms); signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason) }, { once: true }) })

/** Stands in for your server. Replace it with a fetch that yields the text in pieces. */
const pretend: ChatReply = async function* (entries, { signal, think }) {
  const question = entries.at(-1)!.text
  for (const part of ["Looking at the question", " and at what we talked about before.", " A short list with the numbers will help most."]) { await wait(350, signal); think(part) }
  if (/fail/i.test(question)) throw new Error("fail")
  const answer = `This is a sample answer, no model is connected yet.\n\nWith your own server it could look like this:\n\n- **Material** oak, 40 mm, 6 m²\n- **Time** two people, three days\n- **Next step** measure on site on 29 December\n\nPass \`reply\` to \`ChatPage\` and the text arrives here piece by piece.`
  for (const word of answer.split(/(?<=\s)/)) { await wait(28, signal); yield word }
}

const sample: Thread[] = [
  { id: "oak", title: "Oak or ash for the counter", group: "Today", pinned: true, entries: [
    { id: "a", from: "me", text: "Would you take oak or ash for a café counter?" },
    { id: "b", from: "assistant", seconds: 6, thinking: "A counter gets water, coffee and a lot of cleaning. Both woods are hard enough. Tannin in oak matters when it touches iron and water.", text: "Oak, if the counter gets wet every day. Its pores close better under oil and it takes stains more kindly.\n\nAsh is lighter and a little harder. It suits a counter that stays mostly dry, for example in a shop.", status: "done" },
    { id: "c", from: "me", text: "What should I watch out for with oak?" },
    { id: "d", from: "assistant", seconds: 4, thinking: "Main risks: blue-black marks from iron, movement across the grain, care by the customer.", text: "Three things:\n\n1. **Iron and water** leave black marks. Use stainless steel screws.\n2. **Movement.** A top of 70 cm width moves up to 5 mm over the year. Fix it with slots.\n3. **Care.** Give the customer a small bottle of oil and a date in six months.", status: "done" },
  ] },
  { id: "seidel", title: "Offer for Dr. Seidel", group: "Today", entries: [{ id: "a", from: "me", text: "Shorten the offer for Dr. Seidel to one page." }, { id: "b", from: "assistant", text: "I kept the scope, the price and the date, and moved the material list to the appendix.", status: "done" }] },
  { id: "week", title: "Plan for the first week of January", group: "Yesterday", entries: [{ id: "a", from: "me", text: "What is planned for the first week of January?" }, { id: "b", from: "assistant", text: "One handover on 7 January at Buchhandlung Ost. The rest of the week is still free.", status: "done" }] },
  { id: "hours", title: "Hours in November", group: "Earlier", entries: [{ id: "a", from: "me", text: "How many hours did we work in November?" }, { id: "b", from: "assistant", text: "312 hours on 14 orders. That is 8 percent more than in October.", status: "done" }] },
]

function Conversation({ thread, reply, onChange, first }: { thread: Thread; reply: ChatReply; onChange: (entries: ChatEntry[]) => void; first?: { text: string; files: File[] } }) {
  const chat = useChat({ reply, initial: thread.entries, onChange })
  const started = React.useRef(false)
  React.useEffect(() => { if (first && !started.current) { started.current = true; void chat.send(first.text, first.files) } })
  return (
    <>
      <Chat>
        {chat.entries.map((entry) => <ChatMessage key={entry.id} entry={entry} onEdit={(text) => chat.edit(entry.id, text)} onRetry={() => chat.retry(entry.id)} onRate={(rating) => { if (rating) toast.success("Thank you") }} />)}
      </Chat>
      <div className="mx-auto w-full max-w-[720px] px-4 pb-4">
        <Prompt files voice busy={chat.busy} onStop={chat.stop} onSend={chat.send} tools={<PromptAdd />} />
        <p className="mt-2.5 text-center text-caption text-subtle-foreground">Answers can be wrong. Check what matters.</p>
      </div>
    </>
  )
}

/** A complete chat: threads, search, sharing and answers that arrive in pieces. */
export function ChatPage({ reply = pretend, initial = sample }: { reply?: ChatReply; initial?: Thread[] }) {
  const [threads, setThreads] = React.useState(initial)
  const [openId, setOpenId] = React.useState<string | undefined>(initial[0]?.id)
  const [first, setFirst] = React.useState<{ id: string; text: string; files: File[] }>()
  const [searching, setSearching] = React.useState(false)
  const [naming, setNaming] = React.useState<string>()
  const thread = threads.find((item) => item.id === openId)
  const patch = (id: string, part: Partial<Thread>) => setThreads((now) => now.map((item) => item.id === id ? { ...item, ...part } : item))
  const start = (text: string, files: File[]) => {
    const id = crypto.randomUUID()
    setThreads([{ id, title: text.slice(0, 48) || files[0]?.name || "New chat", group: "Today", entries: [] }, ...threads])
    setFirst({ id, text, files })
    setOpenId(id)
  }
  const remove = (item: Thread) => {
    const before = threads
    setThreads(threads.filter((other) => other.id !== item.id))
    if (openId === item.id) setOpenId(undefined)
    toast.success("Chat deleted", { action: { label: "Undo", onClick: () => setThreads(before) } })
  }
  const groups = ([["Pinned", threads.filter((item) => item.pinned)], ...(["Today", "Yesterday", "Earlier"] as const).map((name) => [name, threads.filter((item) => !item.pinned && item.group === name)])] as [string, Thread[]][]).filter(([, items]) => items.length)

  return (
    <SidebarProvider remember="chat">
      <Sidebar>
        <SidebarHeader><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-[15px] text-primary-foreground [corner-shape:squircle]">S</span><SidebarLabel>Studio</SidebarLabel></SidebarHeader>
        <CommandTrigger className="mb-1.5 shrink-0 pl-3.5" onClick={() => setSearching(true)}>Search chats</CommandTrigger>
        <SidebarMenu className="mb-3"><SidebarMenuItem><SidebarMenuButton tooltip="New chat" onClick={() => setOpenId(undefined)}><PencilSquareIcon /><span>New chat</span></SidebarMenuButton></SidebarMenuItem></SidebarMenu>
        <SidebarContent className="group-data-[state-sidebar=collapsed]/sidebar:invisible">
          {groups.map(([name, items]) => (
            <SidebarGroup key={name}>
              <SidebarGroupLabel>{name}</SidebarGroupLabel>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.id} className="group/thread">
                    {naming === item.id ? <Input autoFocus aria-label="Name of the chat" defaultValue={item.title} className="h-10" onBlur={(event) => { patch(item.id, { title: event.target.value.trim() || item.title }); setNaming(undefined) }} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); if (event.key === "Escape") { event.currentTarget.value = item.title; event.currentTarget.blur() } }} /> : (
                      <>
                        <SidebarMenuButton isActive={openId === item.id} onClick={() => setOpenId(item.id)} className="pr-10"><span>{item.title}</span></SidebarMenuButton>
                        <Menu>
                          <MenuTrigger aria-label={`More for “${item.title}”`} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-[8px] text-subtle-foreground opacity-0 outline-ring transition-opacity group-hover/thread:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 aria-expanded:opacity-100 pointer-coarse:opacity-100"><EllipsisHorizontalIcon className="size-4" /></MenuTrigger>
                          <MenuContent onCloseAutoFocus={(event) => event.preventDefault()}>
                            <MenuItem icon={<BookmarkIcon />} onSelect={() => patch(item.id, { pinned: !item.pinned })}>{item.pinned ? "Unpin" : "Pin"}</MenuItem>
                            <MenuItem icon={<PencilIcon />} onSelect={() => setNaming(item.id)}>Rename</MenuItem>
                            <MenuSeparator />
                            <MenuItem icon={<TrashIcon />} destructive onSelect={() => remove(item)}>Delete</MenuItem>
                          </MenuContent>
                        </Menu>
                      </>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter><SidebarCollapse /><SidebarUser><Avatar name="Mara Vogt" size="sm" /><SidebarLabel>Mara Vogt</SidebarLabel></SidebarUser></SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex h-(--sidebar-height,100svh) flex-col">
        <header className="flex h-[60px] shrink-0 items-center gap-2 px-4">
          <SidebarTrigger />
          <h1 className="min-w-0 flex-1 truncate font-strong">{thread?.title}</h1>
          {thread ? <DialogShare title="Share this chat" url={`https://studio.app/chat/${thread.id}`} defaultValue={{ active: false, comments: false }} /> : null}
          <Button size="icon" aria-label="New chat" className="md:hidden" onClick={() => setOpenId(undefined)}><PlusIcon /></Button>
        </header>
        {thread ? <Conversation key={thread.id} thread={thread} reply={reply} first={first?.id === thread.id && !thread.entries.length ? first : undefined} onChange={(entries) => patch(thread.id, { entries })} /> : <div className="m-auto w-full pb-16"><ChatStart onSend={(text, { files }) => start(text, files)} /></div>}
      </SidebarInset>
      <CommandDialog open={searching} onOpenChange={setSearching} title="Search chats">
        <CommandInput placeholder="Search chats" />
        <CommandList>
          <CommandEmpty>No chat with these words.</CommandEmpty>
          <CommandGroup>{threads.map((item) => <CommandItem key={item.id} value={`${item.title} ${item.id}`} keywords={item.entries.map((entry) => entry.text)} onSelect={() => { setOpenId(item.id); setSearching(false) }}><ChatBubbleLeftIcon /><span className="truncate">{item.title}</span></CommandItem>)}</CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  )
}
