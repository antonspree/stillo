"use client"

import * as React from "react"
import { ArrowPathIcon, XMarkIcon } from "@heroicons/react/16/solid"
import { ChatBubbleOvalLeftIcon } from "@heroicons/react/24/outline"

import { Button } from "./button"
import { Chat, ChatMessage, useChat, type ChatEntry, type ChatReply } from "./chat"
import { cn } from "./cn"
import { Prompt, PromptSuggestion, PromptSuggestions } from "./prompt"

type ChatWidgetProps = {
  name?: string
  /** What it can do, in one or two sentences. */
  greeting?: string
  /** First questions. They leave after the first message. */
  suggestions?: string[]
  reply?: ChatReply
  /** corner floats at the bottom right behind a round button, inline sits in the page. */
  place?: "corner" | "inline"
  className?: string
}

const pretend: ChatReply = async function* (entries, { signal }) {
  const answer = `You asked: “${entries.at(-1)!.text}”\n\nNo model is connected yet. Pass \`reply\` and the answer of your server shows up here.`
  for (const word of answer.split(/(?<=\s)/)) { await new Promise((resolve) => setTimeout(resolve, 35)); if (signal.aborted) return; yield word }
}

/** A small assistant for a page or an app. */
export function ChatWidget({ name = "Studio assistant", greeting = "Hi! I know your orders, customers and appointments. What are you looking for?", suggestions = ["Which offers are still open?", "What is planned for tomorrow?"], reply = pretend, place = "inline", className }: ChatWidgetProps) {
  const hello: ChatEntry = { id: "hello", from: "assistant", text: greeting }
  const chat = useChat({ reply })
  const [open, setOpen] = React.useState(place === "inline")
  const corner = place === "corner"
  const window = open ? (
    <section
      aria-label={name}
      onKeyDown={corner ? (event) => { if (event.key === "Escape") setOpen(false) } : undefined}
      className={cn("flex h-[560px] w-full flex-col overflow-hidden border border-border bg-background shadow-hover squircle-xl", corner ? "fixed right-5 bottom-24 z-40 h-[min(600px,calc(100dvh-120px))] w-[min(400px,calc(100vw-40px))] animate-rise shadow-dialog" : "mx-auto max-w-panel", className)}
    >
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-border bg-card pr-2.5 pl-4">
        <h2 className="min-w-0 flex-1 truncate font-semibold">{name}</h2>
        <Button variant="ghost" size="icon-sm" aria-label="Start again" disabled={!chat.entries.length} onClick={() => { chat.stop(); chat.setEntries([]) }}><ArrowPathIcon /></Button>
        {corner ? <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={() => setOpen(false)}><XMarkIcon /></Button> : null}
      </header>
      <Chat contentClassName="pt-5">
        <ChatMessage entry={{ ...hello, status: "writing" }} aria-busy={false} />
        {chat.entries.map((entry) => <ChatMessage key={entry.id} entry={entry} onRetry={() => chat.retry(entry.id)} />)}
      </Chat>
      <div className="grid gap-3 px-3 pb-3">
        {chat.entries.length ? null : <PromptSuggestions className="justify-start">{suggestions.map((text) => <PromptSuggestion key={text} onClick={() => chat.send(text)}>{text}</PromptSuggestion>)}</PromptSuggestions>}
        <Prompt layout="bar" autoFocus={corner} placeholder="Ask a question" busy={chat.busy} onStop={chat.stop} onSend={chat.send} />
      </div>
    </section>
  ) : null
  if (!corner) return window
  return (
    <>
      {window}
      <button type="button" aria-label={open ? "Close chat" : name} aria-expanded={open} onClick={() => setOpen(!open)} className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-popover outline-ring transition-[background-color,transform] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95">{open ? <XMarkIcon className="size-6" /> : <ChatBubbleOvalLeftIcon className="size-6" />}</button>
    </>
  )
}
