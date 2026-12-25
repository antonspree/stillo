"use client"

import * as React from "react"
import { ArrowUpIcon, ChevronDownIcon, MicrophoneIcon, PaperClipIcon, PhotoIcon, PlusIcon, StopIcon, XMarkIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "./menu"

const PromptContext = React.createContext<{ pick: (accept?: string) => void } | null>(null)

type PromptProps = Omit<React.ComponentProps<"form">, "onSubmit" | "children"> & {
  value?: string
  onValueChange?: (value: string) => void
  onSend: (text: string, files: File[]) => void
  placeholder?: string
  /** stack has tools below the text, bar is one line that grows. */
  layout?: "stack" | "bar"
  /** Left: PromptAdd, PromptToggle, PromptMenu. */
  tools?: React.ReactNode
  /** Right, before the send button. */
  end?: React.ReactNode
  /** An answer is being written. The button then stops it. */
  busy?: boolean
  onStop?: () => void
  /** Files can be dropped, pasted and picked with PromptAdd. */
  files?: boolean
  maxFiles?: number
  /** Adds dictation in browsers that support it. true or a language tag. Some browsers send the sound to their maker. */
  voice?: boolean | string
  disabled?: boolean
  autoFocus?: boolean
  labels?: { field?: string; send?: string; stop?: string; voice?: string; stopVoice?: string; listening?: string; remove?: string }
}

type Speech = { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onend: (() => void) | null; onerror: (() => void) | null; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null }
const speech = () => (typeof window === "undefined" ? undefined : ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition)) as (new () => Speech) | undefined
const noStore = () => () => {}

function Thumb({ file }: { file: File }) {
  const [url, setUrl] = React.useState<string>()
  React.useEffect(() => {
    if (!file.type.startsWith("image/")) return
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-[7px] bg-card text-muted-foreground [&_svg]:size-4">{url ? <img src={url} alt="" className="size-full object-cover" /> : <PaperClipIcon />}</span>
}

/** Where people write to an assistant. Enter sends, Shift Enter starts a new line. */
function Prompt({ value: outside, onValueChange, onSend, placeholder = "Ask anything", layout = "stack", tools, end, busy, onStop, files: withFiles, maxFiles = 10, voice, disabled, autoFocus, labels, className, ...props }: PromptProps) {
  const text = { field: "Message", send: "Send", stop: "Stop", voice: "Dictate", stopVoice: "Stop dictating", listening: "Listening…", remove: "Remove", ...labels }
  const [inside, setInside] = React.useState("")
  const value = outside ?? inside
  const [files, setFiles] = React.useState<File[]>([])
  const [over, setOver] = React.useState(false)
  const [listening, setListening] = React.useState<Speech | null>(null)
  const canListen = React.useSyncExternalStore(noStore, () => Boolean(voice && speech()), () => false)
  const area = React.useRef<HTMLTextAreaElement>(null)
  const picker = React.useRef<HTMLInputElement>(null)
  const ready = (value.trim().length > 0 || files.length > 0) && !disabled

  const write = (next: string) => { setInside(next); onValueChange?.(next) }
  const attach = (list: Iterable<File>) => { if (withFiles) setFiles((now) => [...now, ...list].slice(0, maxFiles)) }
  const pick = (accept?: string) => { if (!picker.current) return; picker.current.accept = accept ?? ""; picker.current.click() }
  const send = () => {
    if (!ready || busy) return
    listening?.stop()
    onSend(value.trim(), files)
    write("")
    setFiles([])
  }
  const listen = () => {
    if (listening) return listening.stop()
    const Recognition = speech()
    if (!Recognition) return
    const session = new Recognition()
    const start = value ? `${value.trimEnd()} ` : ""
    session.lang = typeof voice === "string" ? voice : document.documentElement.lang || navigator.language
    session.continuous = true
    session.interimResults = true
    session.onresult = (event) => write(start + Array.from(event.results, (result) => result[0].transcript).join(""))
    session.onend = session.onerror = () => setListening(null)
    session.start()
    setListening(session)
  }
  React.useEffect(() => () => listening?.stop(), [listening])

  // Grows with the text where field-sizing is missing.
  React.useLayoutEffect(() => {
    const field = area.current
    if (!field || CSS.supports("field-sizing", "content")) return
    field.style.height = "auto"
    field.style.height = `${field.scrollHeight}px`
  }, [value])

  const bar = layout === "bar"
  const round = "rounded-full [corner-shape:round]"
  const buttons = (
    <div className="flex items-center gap-1.5">
      {end}
      {canListen ? <Button variant="ghost" size="icon-sm" aria-label={listening ? text.stopVoice : text.voice} aria-pressed={Boolean(listening)} onClick={listen} className={cn(round, listening && "bg-destructive-subtle text-destructive hover:bg-destructive-subtle hover:text-destructive")}>{listening ? <StopIcon className="animate-pulse motion-reduce:animate-none" /> : <MicrophoneIcon />}</Button> : null}
      {busy ? (
        <Button variant="primary" size="icon-sm" aria-label={text.stop} onClick={onStop} className={round}><StopIcon /></Button>
      ) : (
        <Button type="submit" variant={ready ? "primary" : "secondary"} size="icon-sm" aria-label={text.send} disabled={!ready} className={round}><ArrowUpIcon /></Button>
      )}
    </div>
  )

  return (
    <PromptContext.Provider value={{ pick }}>
      <form
        data-slot="prompt"
        onSubmit={(event) => { event.preventDefault(); send() }}
        onClick={(event) => { if (!(event.target as Element).closest("button,textarea,input,[role=menu]")) area.current?.focus() }}
        onDragOver={withFiles ? (event) => { event.preventDefault(); setOver(true) } : undefined}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(false) }}
        onDrop={withFiles ? (event) => { event.preventDefault(); setOver(false); attach(event.dataTransfer.files) } : undefined}
        className={cn(
          "w-full cursor-text border border-border bg-card text-card-foreground shadow-hover transition-[border-color,background-color] focus-within:border-control squircle-xl",
          bar ? "p-[9px]" : "p-2.5",
          over && "border-brand bg-brand-subtle",
          className
        )}
        {...props}
      >
        {files.length ? (
          <ul className="mb-2 flex flex-wrap gap-1.5">
            {files.map((file, index) => (
              <li key={index} className="flex h-10 max-w-56 animate-pop items-center gap-2 rounded-[12px] bg-muted pr-1 pl-1.5 text-sm">
                <Thumb file={file} />
                <span className="truncate">{file.name}</span>
                <button type="button" aria-label={`${text.remove}: ${file.name}`} onClick={() => setFiles(files.filter((_, place) => place !== index))} className="grid size-7 shrink-0 place-items-center rounded-[8px] text-subtle-foreground outline-ring hover:bg-accent hover:text-foreground focus-visible:outline-2"><XMarkIcon className="size-4" /></button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className={cn(bar && "flex items-end gap-1.5")}>
          {bar && tools ? <div className="flex items-center gap-1">{tools}</div> : null}
          <textarea
            ref={area}
            rows={1}
            value={value}
            disabled={disabled}
            autoFocus={autoFocus}
            aria-label={text.field}
            placeholder={listening ? text.listening : over ? "Drop to add" : placeholder}
            onChange={(event) => write(event.target.value)}
            onPaste={(event) => { if (withFiles && event.clipboardData.files.length) { event.preventDefault(); attach(event.clipboardData.files) } }}
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send() } }}
            className={cn("block max-h-52 w-full resize-none bg-transparent text-base leading-6 outline-none [field-sizing:content] placeholder:text-subtle-foreground", bar ? "min-w-0 flex-1 px-1.5 py-1" : "min-h-14 px-2 pt-1.5 pb-2")}
          />
          {bar ? buttons : <div className="flex items-end justify-between gap-2"><div className="flex min-w-0 flex-wrap items-center gap-1">{tools}</div>{buttons}</div>}
        </div>
        {withFiles ? <input ref={picker} type="file" multiple hidden onChange={(event) => { attach(event.target.files ?? []); event.target.value = "" }} /> : null}
      </form>
    </PromptContext.Provider>
  )
}

/** The plus button. Files and photos are built in, add more MenuItems as children. */
function PromptAdd({ filesLabel = "Add files", photosLabel = "Add photos", label = "Add", children }: { filesLabel?: string; photosLabel?: string; label?: string; children?: React.ReactNode }) {
  const prompt = React.useContext(PromptContext)
  return (
    <Menu>
      <MenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={label} className="rounded-full [corner-shape:round]"><PlusIcon /></Button></MenuTrigger>
      <MenuContent side="top" sideOffset={10}>
        <MenuItem icon={<PaperClipIcon />} onSelect={() => prompt?.pick()}>{filesLabel}</MenuItem>
        <MenuItem icon={<PhotoIcon />} onSelect={() => prompt?.pick("image/*")}>{photosLabel}</MenuItem>
        {children}
      </MenuContent>
    </Menu>
  )
}

/** Turns something on for the next message, for example a web search. */
function PromptToggle({ pressed, onPressedChange, className, ...props }: Omit<React.ComponentProps<"button">, "onChange"> & { pressed: boolean; onPressedChange: (pressed: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-sm font-strong text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-pressed:bg-brand-subtle aria-pressed:text-brand [&_svg]:size-4", className)}
      {...props}
    />
  )
}

type PromptOption = { value: string; label: string; description?: string; icon?: React.ReactNode }

/** Picks one of a few, for example the model. */
function PromptMenu({ options, value, onValueChange, label, className }: { options: PromptOption[]; value: string; onValueChange: (value: string) => void; label: string; className?: string }) {
  const current = options.find((option) => option.value === value)
  return (
    <Menu>
      <MenuTrigger aria-label={`${label}: ${current?.label ?? ""}`} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-sm font-strong whitespace-nowrap text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-expanded:bg-accent [&_svg]:size-4", className)}>
        {current?.icon}{current?.label}<ChevronDownIcon className="text-subtle-foreground" />
      </MenuTrigger>
      <MenuContent sideOffset={10} className="w-64">
        <MenuRadioGroup value={value} onValueChange={onValueChange}>
          {options.map((option) => <MenuRadioItem key={option.value} value={option.value} icon={option.icon} description={option.description}>{option.label}</MenuRadioItem>)}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}

function PromptSuggestions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="prompt-suggestions" className={cn("flex flex-wrap justify-center gap-2", className)} {...props} />
}

/** A first message people can start with. */
function PromptSuggestion({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={cn("inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm text-muted-foreground outline-ring transition-[color,border-color,box-shadow] hover:border-control hover:text-foreground hover:shadow-hover focus-visible:outline-2 focus-visible:outline-offset-2 [&_svg]:size-4 [&_svg]:text-subtle-foreground", className)} {...props} />
}

export { Prompt, PromptAdd, PromptMenu, PromptSuggestion, PromptSuggestions, PromptToggle, type PromptOption, type PromptProps }
