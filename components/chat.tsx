"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowPathIcon, CheckIcon, ChevronRightIcon, HandThumbDownIcon, HandThumbUpIcon, PaperClipIcon, PencilIcon, Square2StackIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { Callout } from "./callout"
import { cn } from "./cn"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible"
import { Separator } from "./separator"

type ChatEntry = {
  id: string
  from: "me" | "assistant"
  text: string
  /** Names of files that were sent along. */
  files?: string[]
  status?: "done" | "thinking" | "writing" | "error"
  /** What went through the model before it answered. */
  thinking?: string
  /** How long that took. */
  seconds?: number
}

type ChatReply = (entries: ChatEntry[], tools: { signal: AbortSignal; think: (text: string) => void }) => AsyncIterable<string> | Promise<string>
type Uses = { reply: ChatReply; initial?: ChatEntry[]; onChange?: (entries: ChatEntry[]) => void }

/** Holds a conversation. reply calls your server and returns the text, at once or in pieces. */
function useChat({ reply, initial = [], onChange }: Uses) {
  const [entries, setState] = React.useState(initial)
  const latest = React.useRef(entries)
  const running = React.useRef<AbortController | null>(null)
  const change = React.useRef(onChange)
  React.useEffect(() => { change.current = onChange })
  const setEntries = React.useCallback((next: ChatEntry[]) => { latest.current = next; setState(next); change.current?.(next) }, [])
  React.useEffect(() => () => running.current?.abort(), [])

  async function answer(before: ChatEntry[]) {
    running.current?.abort()
    const run = (running.current = new AbortController())
    const id = crypto.randomUUID()
    const start = Date.now()
    const patch = (part: Partial<ChatEntry>) => { if (running.current === run) setEntries(latest.current.map((entry) => entry.id === id ? { ...entry, ...part } : entry)) }
    setEntries([...before, { id, from: "assistant", text: "", status: "thinking" }])
    let text = "", thinking = "", seconds: number | undefined
    const began = () => { if (seconds === undefined) seconds = Math.max(1, Math.round((Date.now() - start) / 1000)) }
    try {
      const result = reply(before, { signal: run.signal, think: (part) => { thinking += part; patch({ thinking }) } })
      if (Symbol.asyncIterator in result) for await (const part of result) {
        if (run.signal.aborted) break
        began(); text += part
        patch({ text, seconds, status: "writing" })
      } else { text = await result; began() }
      patch({ text, seconds, status: "done" })
    } catch {
      began()
      patch({ seconds, status: run.signal.aborted ? "done" : "error" })
    }
    if (running.current === run) running.current = null
  }

  return {
    entries,
    setEntries,
    busy: entries.at(-1)?.status === "thinking" || entries.at(-1)?.status === "writing",
    send: (text: string, files: File[] = []) => answer([...latest.current, { id: crypto.randomUUID(), from: "me", text, files: files.length ? files.map((file) => file.name) : undefined }]),
    stop: () => {
      const run = running.current
      if (!run) return
      run.abort()
      running.current = null
      setEntries(latest.current.filter((entry) => entry.status !== "thinking").map((entry) => entry.status === "writing" ? { ...entry, status: "done" as const } : entry))
    },
    /** Answers the question before this entry again. */
    retry: (id: string) => answer(latest.current.slice(0, latest.current.findIndex((entry) => entry.id === id))),
    /** Changes a question and drops everything after it. */
    edit: (id: string, text: string) => {
      const at = latest.current.findIndex((entry) => entry.id === id)
      return answer([...latest.current.slice(0, at), { ...latest.current[at], text }])
    },
  }
}

/** Scrolls along with new text until someone scrolls up. */
function Chat({ latestLabel = "Jump to latest", className, contentClassName, children, ...props }: React.ComponentProps<"div"> & { latestLabel?: string; contentClassName?: string }) {
  const view = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const follow = React.useRef(true)
  const last = React.useRef(0)
  const [away, setAway] = React.useState(false)
  React.useEffect(() => {
    const box = view.current!
    const down = () => { if (follow.current) box.scrollTop = box.scrollHeight }
    const watch = new ResizeObserver(down)
    watch.observe(inner.current!)
    watch.observe(box)
    // A new message of one's own always comes into view.
    const added = new MutationObserver((changes) => {
      if (changes.some((change) => [...change.addedNodes].some((node) => node instanceof HTMLElement && node.dataset.from === "me"))) { follow.current = true; down() }
    })
    added.observe(inner.current!, { childList: true })
    return () => { watch.disconnect(); added.disconnect() }
  }, [])
  return (
    <div data-slot="chat" className={cn("relative min-h-0 flex-1", className)} {...props}>
      <div
        ref={view}
        role="log"
        tabIndex={0}
        aria-label="Conversation"
        onScroll={(event) => {
          const box = event.currentTarget
          const end = box.scrollHeight - box.scrollTop - box.clientHeight < 48
          // Only moving up stops following. Text that grows faster than it scrolls must not.
          if (end) follow.current = true
          else if (box.scrollTop < last.current - 1) follow.current = false
          last.current = box.scrollTop
          setAway(!follow.current)
        }}
        className="h-full overflow-y-auto overscroll-contain outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <div ref={inner} className={cn("mx-auto grid w-full max-w-[720px] grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-8 pb-6", contentClassName)}>{children}</div>
      </div>
      {away ? (
        <button type="button" onClick={() => { follow.current = true; view.current!.scrollTo({ top: view.current!.scrollHeight, behavior: "smooth" }) }} className="absolute bottom-3 left-1/2 flex h-8 -translate-x-1/2 animate-fade items-center gap-1.5 rounded-full border border-border bg-popover px-3 text-sm font-strong whitespace-nowrap text-muted-foreground shadow-popover outline-ring backdrop-blur-lg hover:text-foreground focus-visible:outline-2"><ArrowDownIcon className="size-4" />{latestLabel}</button>
      ) : null}
    </div>
  )
}

/** A line with the day between messages. */
function ChatDay({ children, ...props }: React.ComponentProps<"div">) {
  return <Separator {...props}>{children}</Separator>
}

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) =>
    part.startsWith("**") && part.length > 4 ? <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong> : part.startsWith("`") && part.length > 2 ? <code key={index} className="rounded-[5px] bg-muted px-1 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code> : part)
}

/** Paragraphs, lists, bold and code. For full Markdown pass your own renderer as children of ChatMessage. */
function ChatText({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("grid gap-3 leading-[1.6] [overflow-wrap:anywhere]", className)}>
      {children.split(/(```[\s\S]*?(?:```|$))/g).flatMap((part, outer) => {
        if (part.startsWith("```")) return [<pre key={outer} className="overflow-x-auto rounded-md bg-muted px-4 py-3 font-mono text-sm">{part.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, "")}</pre>]
        return part.split(/\n{2,}/).filter((block) => block.trim()).map((block, index) => {
          const lines = block.trim().split("\n")
          const bullet = lines.every((line) => /^\s*[-•]\s/.test(line)), number = lines.every((line) => /^\s*\d+[.)]\s/.test(line))
          const List = number ? "ol" : "ul"
          return bullet || number ? <List key={`${outer}-${index}`} className={cn("grid gap-1.5 pl-5 marker:text-subtle-foreground", number ? "list-decimal" : "list-disc")}>{lines.map((line, place) => <li key={place}>{inline(line.replace(/^\s*(?:[-•]|\d+[.)])\s/, ""))}</li>)}</List> : <p key={`${outer}-${index}`} className="whitespace-pre-wrap">{inline(block.trim())}</p>
        })
      })}
    </div>
  )
}

const small = "grid size-7 place-items-center rounded-[8px] text-subtle-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-pressed:text-foreground [&_svg]:size-4"

type ChatMessageProps = Omit<React.ComponentProps<"article">, "onChange"> & {
  entry: ChatEntry
  /** quiet shows own messages without a bubble. */
  bubble?: "bubble" | "quiet"
  onRetry?: () => void
  onEdit?: (text: string) => void
  onRate?: (rating: "good" | "bad" | null) => void
  /** More small buttons after the built in ones. */
  actions?: React.ReactNode
  /** Second button when an answer fails, for example "Retry with another model". */
  errorAction?: React.ReactNode
  labels?: Partial<typeof words>
  /** Replaces ChatText, for example with your Markdown component. */
  children?: React.ReactNode
}
const words = { copy: "Copy", edit: "Edit", good: "Good answer", bad: "Bad answer", retry: "Try again", cancel: "Cancel", send: "Send", thinking: "Thinking…", thought: (seconds: number) => `Thought for ${seconds} s`, errorTitle: "The answer was interrupted", errorText: "Your message is not lost. Try again in a moment.", me: "You", assistant: "Assistant" }

function ChatMessage({ entry, bubble = "bubble", onRetry, onEdit, onRate, actions, errorAction, labels, className, children, ...props }: ChatMessageProps) {
  const text = { ...words, ...labels }
  const [copied, setCopied] = React.useState(false)
  const [rating, setRating] = React.useState<"good" | "bad" | null>(null)
  const [draft, setDraft] = React.useState<string | null>(null)
  React.useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(timer) }, [copied])
  const copy = <button type="button" className={small} aria-label={text.copy} onClick={async () => { try { await navigator.clipboard.writeText(entry.text); setCopied(true) } catch {} }}>{copied ? <CheckIcon className="text-success" /> : <Square2StackIcon />}</button>
  const rate = (value: "good" | "bad") => () => { const next = rating === value ? null : value; setRating(next); onRate?.(next) }

  if (entry.from === "me") {
    const save = () => { if (draft?.trim()) { onEdit?.(draft.trim()); setDraft(null) } }
    return (
      <article data-slot="chat-message" data-from="me" aria-label={text.me} className={cn("group/message flex min-w-0 animate-rise flex-col items-end gap-1", className)} {...props}>
        {entry.files?.length ? <ul className="flex flex-wrap justify-end gap-1.5">{entry.files.map((name, index) => <li key={index} className="inline-flex h-8 max-w-60 items-center gap-1.5 rounded-[10px] border border-border bg-card px-2.5 text-sm text-muted-foreground"><PaperClipIcon className="size-4 shrink-0" /><span className="truncate">{name}</span></li>)}</ul> : null}
        {draft !== null ? (
          <div className="w-full max-w-[520px] bg-muted p-3 squircle-lg">
            <textarea autoFocus aria-label={text.edit} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setDraft(null); if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); save() } }} className="block max-h-60 min-h-12 w-full resize-none bg-transparent px-1.5 leading-[1.6] outline-none [field-sizing:content]" />
            <div className="mt-2 flex justify-end gap-1.5"><Button variant="ghost" size="sm" onClick={() => setDraft(null)}>{text.cancel}</Button><Button variant="primary" size="sm" disabled={!draft.trim()} onClick={save}>{text.send}</Button></div>
          </div>
        ) : (
          <>
            {entry.text ? <div className={cn("max-w-[min(520px,85%)]", bubble === "bubble" ? "bg-accent px-4 py-2.5 squircle-lg" : "text-right font-strong")}>{children ?? <ChatText>{entry.text}</ChatText>}</div> : null}
            <div className="-mb-7 flex gap-0.5 opacity-0 transition-opacity group-focus-within/message:opacity-100 group-hover/message:opacity-100 pointer-coarse:opacity-100">
              {onEdit ? <button type="button" className={small} aria-label={text.edit} onClick={() => setDraft(entry.text)}><PencilIcon /></button> : null}
              {copy}
            </div>
          </>
        )}
      </article>
    )
  }

  const waits = entry.status === "thinking"
  return (
    <article data-slot="chat-message" data-from="assistant" aria-label={text.assistant} aria-busy={waits || entry.status === "writing"} className={cn("grid min-w-0 gap-2.5", className)} {...props}>
      {entry.thinking ? (
        <Collapsible>
          <CollapsibleTrigger className="group/thought flex items-center gap-1.5 rounded-sm text-sm text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2">
            <ChevronRightIcon className="size-4 transition-transform group-data-[state=open]/thought:rotate-90" /><span className={cn(waits && "animate-pulse motion-reduce:animate-none")}>{waits || !entry.seconds ? text.thinking : text.thought(entry.seconds)}</span>
          </CollapsibleTrigger>
          <CollapsibleContent><p className="mt-2 ml-[7px] border-l-[1.5px] border-border pl-4 text-sm whitespace-pre-wrap text-muted-foreground">{entry.thinking}</p></CollapsibleContent>
        </Collapsible>
      ) : waits ? <p className="animate-pulse text-subtle-foreground motion-reduce:animate-none">{text.thinking}</p> : null}
      {entry.text ? children ?? <ChatText>{entry.text}</ChatText> : null}
      {entry.status === "error" ? (
        <Callout tone="destructive" title={text.errorTitle}>
          {text.errorText}
          <div className="mt-3 flex flex-wrap gap-2">{onRetry ? <Button size="sm" onClick={onRetry}><ArrowPathIcon />{text.retry}</Button> : null}{errorAction}</div>
        </Callout>
      ) : waits || entry.status === "writing" ? null : (
        <div className="-ml-1.5 flex animate-fade gap-0.5">
          {copy}
          {onRate ? <><button type="button" className={small} aria-label={text.good} aria-pressed={rating === "good"} onClick={rate("good")}><HandThumbUpIcon /></button><button type="button" className={small} aria-label={text.bad} aria-pressed={rating === "bad"} onClick={rate("bad")}><HandThumbDownIcon /></button></> : null}
          {onRetry ? <button type="button" className={small} aria-label={text.retry} onClick={onRetry}><ArrowPathIcon /></button> : null}
          {actions}
        </div>
      )}
    </article>
  )
}

export { Chat, ChatDay, ChatMessage, ChatText, useChat, type ChatEntry, type ChatReply }
