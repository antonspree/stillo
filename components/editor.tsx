"use client"

import * as React from "react"
import { ArrowUturnLeftIcon, ArrowUturnRightIcon, BoldIcon, ChatBubbleBottomCenterTextIcon, CheckCircleIcon, CheckIcon, ChevronDownIcon, H2Icon, ItalicIcon, LinkIcon, ListBulletIcon, MinusIcon, NumberedListIcon, StrikethroughIcon, UnderlineIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"
import { Menu, MenuContent, MenuItem, menuSurfaceStyles, MenuTrigger } from "./menu"
import { toggleVariants } from "./toggle"

const ALLOWED = new Set(["P", "H1", "H2", "H3", "UL", "OL", "LI", "BLOCKQUOTE", "STRONG", "B", "EM", "I", "U", "S", "STRIKE", "DEL", "A", "BR", "HR", "CODE", "PRE"])
const DROP = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "TEMPLATE", "NOSCRIPT", "SVG", "MATH", "HEAD", "TITLE", "META", "LINK", "TEXTAREA", "SELECT"])
const safeLink = (href: string) => /^(https?:|mailto:|tel:|#|\/(?!\/))/i.test(href.trim())

/** Keeps headings, lists, quotes, links and simple formats. Everything else goes, so foreign text is safe to show. */
function cleanHtml(html: string) {
  const { body } = new DOMParser().parseFromString(html, "text/html")
  const walk = (node: Element) => {
    for (const child of [...node.children]) {
      if (DROP.has(child.tagName.toUpperCase())) { child.remove(); continue }
      walk(child)
      const tag = child.tagName.toUpperCase()
      if (!ALLOWED.has(tag)) { child.replaceWith(...(tag === "DIV" && !child.querySelector("p,h1,h2,h3,ul,ol,blockquote,pre,hr") ? [Object.assign(document.createElement("p"), { innerHTML: child.innerHTML })] : child.childNodes)); continue }
      const href = child.getAttribute("href"), list = child.hasAttribute("data-checklist"), done = child.hasAttribute("data-done")
      for (const { name } of [...child.attributes]) child.removeAttribute(name)
      if (tag === "A" && href && safeLink(href)) child.setAttribute("href", href)
      if (tag === "UL" && list) child.setAttribute("data-checklist", "")
      if (tag === "LI" && done) child.setAttribute("data-done", "")
    }
  }
  walk(body)
  return body.innerHTML
}

const english = { text: "Text", title: "Title", heading: "Heading", quote: "Quote", bold: "Bold", italic: "Italic", underline: "Underline", strike: "Strikethrough", list: "List", numbers: "Numbered list", tasks: "Tasks", line: "Line", link: "Link", undo: "Undo", redo: "Redo", address: "Address", save: "Set link", format: "Format", insert: "Insert", nothing: "Nothing like that here.", words: (count: number) => `${count} ${count === 1 ? "word" : "words"}`, headingHint: "Starts a new part", listHint: "One thing per line", tasksHint: "To tick off", quoteHint: "Someone said it", lineHint: "A break in the text" }
type EditorLabels = typeof english
type Command = "bold" | "italic" | "underline" | "strikeThrough" | "insertUnorderedList" | "insertOrderedList"
const commands: Command[] = ["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList"]

type EditorProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  /** HTML to start with. It is cleaned before it shows. */
  defaultValue?: string
  /** Runs after every change with clean HTML. */
  onValueChange?: (html: string) => void
  placeholder?: string
  /** Names the field for screen readers. */
  label?: string
  /** Shown at the bottom left, for example “Saved”. */
  status?: React.ReactNode
  /** The row with formats at the top. */
  toolbar?: boolean
  labels?: Partial<EditorLabels>
}

/** Text with headings, lists, tasks, quotes and links. Type / for the menu, select text for the formats. */
function Editor({ defaultValue = "", onValueChange, placeholder = "Write something, or type / for more", label = "Text", status, toolbar = true, labels, className, ...props }: EditorProps) {
  const text = { ...english, ...labels }
  const box = React.useRef<HTMLDivElement>(null), field = React.useRef<HTMLDivElement>(null)
  const kept = React.useRef<Range | null>(null), start = React.useRef(defaultValue)
  const [on, setOn] = React.useState<Partial<Record<Command | "link", boolean>>>({})
  const [block, setBlock] = React.useState("p")
  const [bubble, setBubble] = React.useState<{ left: number; top: number } | null>(null)
  const [slash, setSlash] = React.useState<{ query: string; left: number; top: number } | null>(null)
  const [at, setAt] = React.useState(0)
  const [address, setAddress] = React.useState<string | null>(null)
  const [words, setWords] = React.useState(0)
  const [empty, setEmpty] = React.useState(!defaultValue)

  /** The line the cursor is in. */
  const line = () => {
    let node = getSelection()?.anchorNode ?? null
    if (!node || node === field.current || !field.current?.contains(node)) return null
    while (node.parentNode && node.parentNode !== field.current) node = node.parentNode
    return node as HTMLElement
  }
  const anchor = () => { const node = getSelection()?.anchorNode; return (node instanceof Element ? node : node?.parentElement)?.closest("a") ?? null }
  const count = React.useCallback(() => {
    const node = field.current
    if (!node) return
    setWords(node.innerText.match(/[\p{L}\p{N}][\p{L}\p{N}.,'’-]*/gu)?.length ?? 0)
    setEmpty(!node.textContent?.trim() && !node.querySelector("li,hr,h1,h2,blockquote"))
  }, [])
  /** Browsers put a new list inside the paragraph it came from. */
  const tidy = () => {
    const selection = getSelection(), { anchorNode, anchorOffset, focusNode, focusOffset } = selection ?? {}
    const nested = field.current?.querySelectorAll("p > ul, p > ol, p > blockquote, p > h1, p > h2, p > hr, p > p") ?? []
    for (const node of nested) {
      const outer = node.parentElement
      if (outer?.nodeName !== "P") continue
      const parts: Node[] = []
      for (const child of [...outer.childNodes]) {
        const last = parts[parts.length - 1]
        if (/^(UL|OL|BLOCKQUOTE|H1|H2|HR|P)$/.test(child.nodeName)) parts.push(child)
        else if (last instanceof HTMLParagraphElement && !outer.contains(last)) last.append(child)
        else { const line = document.createElement("p"); line.append(child); parts.push(line) }
      }
      outer.replaceWith(...parts)
    }
    if (nested.length && anchorNode && focusNode) selection?.setBaseAndExtent(anchorNode, anchorOffset!, focusNode, focusOffset!)
  }
  const changed = () => { tidy(); count(); if (field.current) onValueChange?.(cleanHtml(field.current.innerHTML)) }

  React.useEffect(() => {
    if (field.current) field.current.innerHTML = cleanHtml(start.current) || "<p><br></p>"
    try { document.execCommand("defaultParagraphSeparator", false, "p") } catch {}
    count()
  }, [count])

  const look = React.useCallback(() => {
    const selection = getSelection(), node = field.current, frame = box.current
    if (!selection?.rangeCount || !node || !frame || !node.contains(selection.anchorNode)) return
    const range = selection.getRangeAt(0)
    kept.current = range.cloneRange()
    const next: typeof on = {}
    for (const name of commands) try { next[name] = document.queryCommandState(name) } catch {}
    next.link = !!anchor()
    setOn(next)
    const tag = line()?.nodeName.toLowerCase()
    setBlock(tag === "h1" || tag === "h2" || tag === "blockquote" ? tag : "p")
    const area = range.getBoundingClientRect(), outer = frame.getBoundingClientRect()
    setBubble(selection.isCollapsed || !area.width ? null : { left: Math.max(116, Math.min(area.left - outer.left + area.width / 2, outer.width - 116)), top: area.top - outer.top - 8 })
  }, [])
  React.useEffect(() => { document.addEventListener("selectionchange", look); return () => document.removeEventListener("selectionchange", look) }, [look])

  const back = () => {
    field.current?.focus()
    const selection = getSelection()
    if (kept.current && selection) { selection.removeAllRanges(); selection.addRange(kept.current) }
  }
  const run = (command: string, value?: string) => { back(); document.execCommand(command, false, value); look(); changed() }

  const inserts = [
    { icon: <H2Icon />, name: text.heading, hint: text.headingHint, run: () => document.execCommand("formatBlock", false, "h2") },
    { icon: <ListBulletIcon />, name: text.list, hint: text.listHint, run: () => document.execCommand("insertUnorderedList") },
    { icon: <CheckCircleIcon />, name: text.tasks, hint: text.tasksHint, run: () => document.execCommand("insertHTML", false, '<ul data-checklist=""><li><br></li></ul>') },
    { icon: <ChatBubbleBottomCenterTextIcon />, name: text.quote, hint: text.quoteHint, run: () => document.execCommand("formatBlock", false, "blockquote") },
    { icon: <MinusIcon />, name: text.line, hint: text.lineHint, run: () => document.execCommand("insertHTML", false, "<hr><p><br></p>") },
  ]
  const found = slash ? inserts.filter(({ name }) => name.toLowerCase().includes(slash.query)) : []
  /** Empties the line, then does what was picked. */
  const replaceLine = (action: () => void) => {
    const node = line(), selection = getSelection()
    if (node && selection) { const range = document.createRange(); range.selectNodeContents(node); selection.removeAllRanges(); selection.addRange(range); document.execCommand("delete") }
    action()
    setSlash(null)
    look()
    changed()
  }
  const typed = () => {
    const node = line(), query = node?.nodeName !== "UL" && node?.nodeName !== "OL" ? node?.textContent?.match(/^\/(\p{L}*)$/u)?.[1] : undefined
    if (query === undefined || !node || !box.current) setSlash(null)
    else {
      const area = node.getBoundingClientRect(), outer = box.current.getBoundingClientRect()
      setSlash({ query: query.toLowerCase(), left: Math.max(8, Math.min(area.left - outer.left, outer.width - 308)), top: area.bottom - outer.top + 6 })
    }
    setAt(0)
    changed()
  }
  const setLink = (event: React.FormEvent) => {
    event.preventDefault()
    const value = address?.trim() ?? "", href = !value || safeLink(value) ? value : value.includes("@") && !value.includes("/") ? `mailto:${value}` : `https://${value.replace(/^\w+:\/*/, "")}`
    setAddress(null)
    run(href ? "createLink" : "unlink", href || undefined)
  }
  const press = (event: React.KeyboardEvent) => {
    if (slash && found.length && ["ArrowDown", "ArrowUp", "Enter", "Tab"].includes(event.key)) {
      event.preventDefault()
      if (event.key === "Enter" || event.key === "Tab") replaceLine(found[at].run)
      else setAt((at + (event.key === "ArrowDown" ? 1 : found.length - 1)) % found.length)
      return
    }
    if (event.key === "Escape") { setSlash(null); setBubble(null); return }
    const node = line(), entry = (getSelection()?.anchorNode?.parentElement?.closest("li") ?? (getSelection()?.anchorNode as Element | null)?.closest?.("li")) as HTMLElement | null
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && entry?.parentElement?.hasAttribute("data-checklist")) { event.preventDefault(); entry.toggleAttribute("data-done"); changed(); return }
    // A quote and a heading end with the line.
    if (event.key === "Enter" && !event.shiftKey && node?.nodeName === "BLOCKQUOTE") setTimeout(() => { document.execCommand("formatBlock", false, "p"); changed() })
    if (event.key === "Enter" && !event.shiftKey && entry?.hasAttribute("data-done")) setTimeout(() => { (getSelection()?.anchorNode as Element | null)?.parentElement?.closest("li")?.removeAttribute("data-done"); (getSelection()?.anchorNode as Element | null)?.removeAttribute?.("data-done") })
    if (event.key === " " && node?.nodeName === "P") {
      const action = { "#": () => document.execCommand("formatBlock", false, "h1"), "##": () => document.execCommand("formatBlock", false, "h2"), "-": inserts[1].run, "1.": () => document.execCommand("insertOrderedList"), "[]": inserts[2].run, ">": inserts[3].run }[node.textContent ?? ""]
      if (action) { event.preventDefault(); replaceLine(action) }
    }
  }

  const button = (name: string, icon: React.ReactNode, pressed: boolean | undefined, action: () => void, disabled = false) => (
    <button type="button" aria-label={name} title={name} aria-pressed={pressed} data-state={pressed ? "on" : "off"} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={action} className={toggleVariants()}>{icon}</button>
  )
  const openLink = () => setAddress(anchor()?.getAttribute("href") ?? "")
  const formats = <>{button(text.bold, <BoldIcon />, !!on.bold, () => run("bold"))}{button(text.italic, <ItalicIcon />, !!on.italic, () => run("italic"))}{button(text.underline, <UnderlineIcon />, !!on.underline, () => run("underline"))}{button(text.strike, <StrikethroughIcon />, !!on.strikeThrough, () => run("strikeThrough"))}</>
  const gap = <span aria-hidden className="mx-1.5 h-[18px] w-px bg-border" />
  const names: Record<string, string> = { p: text.text, h1: text.title, h2: text.heading, blockquote: text.quote }

  return (
    <div data-slot="editor" className={cn("border border-border bg-card text-card-foreground squircle-xl", className)} {...props}>
      {toolbar ? (
        <div role="toolbar" aria-label={text.format} className="flex flex-wrap items-center gap-0.5 border-b border-border p-1.5">
          <Menu>
            <MenuTrigger asChild><Button variant="ghost" size="sm" className="min-w-28 justify-between">{names[block]}<ChevronDownIcon /></Button></MenuTrigger>
            <MenuContent onCloseAutoFocus={(event) => { event.preventDefault(); back() }}>{Object.entries(names).map(([tag, name]) => <MenuItem key={tag} onSelect={() => setTimeout(() => run("formatBlock", tag))}>{name}</MenuItem>)}</MenuContent>
          </Menu>
          {gap}{formats}{gap}
          {button(text.list, <ListBulletIcon />, !!on.insertUnorderedList, () => run("insertUnorderedList"))}
          {button(text.numbers, <NumberedListIcon />, !!on.insertOrderedList, () => run("insertOrderedList"))}
          {button(text.link, <LinkIcon />, !!on.link, openLink, !bubble && !on.link)}
          <span className="ml-auto flex">{button(text.undo, <ArrowUturnLeftIcon />, undefined, () => run("undo"))}{button(text.redo, <ArrowUturnRightIcon />, undefined, () => run("redo"))}</span>
        </div>
      ) : null}

      <div ref={box} className="relative" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setSlash(null); if (address === null) setBubble(null) } }}>
        {empty ? <p aria-hidden className="pointer-events-none absolute inset-x-0 top-0 px-14 pt-10 text-subtle-foreground max-sm:px-5 max-sm:pt-6">{placeholder}</p> : null}
        <div
          ref={field}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          onInput={typed}
          onKeyDown={press}
          onPaste={(event) => {
            const html = event.clipboardData.getData("text/html")
            if (!html) return
            event.preventDefault()
            document.execCommand("insertHTML", false, cleanHtml(html))
          }}
          onClick={(event) => {
            const entry = (event.target as Element).closest("li")
            if (entry?.parentElement?.hasAttribute("data-checklist") && event.clientX - entry.getBoundingClientRect().left < 26) { entry.toggleAttribute("data-done"); changed() }
            if ((event.target as Element).closest("a")) event.preventDefault()
            setSlash(null)
          }}
          className="min-h-72 px-14 pt-10 pb-12 outline-none max-sm:px-5 max-sm:pt-6 [&_a]:text-brand [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[3px] [&_blockquote]:my-4 [&_blockquote]:rounded-lg [&_blockquote]:bg-muted [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:text-muted-foreground [&_code]:rounded-[5px] [&_code]:bg-muted [&_code]:px-1 [&_code]:text-[0.9em] [&_h1]:mb-4 [&_h1]:text-title [&_h2]:mt-7 [&_h2]:mb-2 [&_h2]:text-heading [&_h3]:mt-5 [&_h3]:mb-1 [&_h3]:text-item [&_hr]:my-7 [&_hr]:border-border [&_li]:py-0.5 [&_ol]:mb-3.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3.5 [&_ul]:mb-3.5 [&_ul:not([data-checklist])]:list-disc [&_ul:not([data-checklist])]:pl-6 [&>*:first-child]:mt-0 [&_ul[data-checklist]>li]:relative [&_ul[data-checklist]>li]:pl-8 [&_ul[data-checklist]>li]:before:absolute [&_ul[data-checklist]>li]:before:top-[5px] [&_ul[data-checklist]>li]:before:left-0 [&_ul[data-checklist]>li]:before:size-[18px] [&_ul[data-checklist]>li]:before:cursor-pointer [&_ul[data-checklist]>li]:before:rounded-[6px] [&_ul[data-checklist]>li]:before:border-[1.5px] [&_ul[data-checklist]>li]:before:border-control [&_ul[data-checklist]>li]:before:content-[''] [&_li[data-done]]:text-subtle-foreground [&_li[data-done]]:line-through [&_li[data-done]]:before:border-primary! [&_li[data-done]]:before:bg-primary [&_li[data-done]]:after:absolute [&_li[data-done]]:after:top-[10px] [&_li[data-done]]:after:left-[5px] [&_li[data-done]]:after:h-[5px] [&_li[data-done]]:after:w-2 [&_li[data-done]]:after:-rotate-45 [&_li[data-done]]:after:border-b-2 [&_li[data-done]]:after:border-l-2 [&_li[data-done]]:after:border-primary-foreground [&_li[data-done]]:after:content-['']"
        />
        {bubble || address !== null ? (
          <div className={cn("absolute z-10 -translate-x-1/2 -translate-y-full", !bubble && "top-16 left-1/2")} style={bubble ?? undefined}>
            <div role="toolbar" aria-label={text.format} className={cn(menuSurfaceStyles, "flex min-w-0 animate-pop items-center gap-0.5")}>
              {address === null ? <>{formats}{button(text.link, <LinkIcon />, !!on.link, openLink)}</> : (
                <form onSubmit={setLink} className="flex items-center gap-1">
                  <input autoFocus aria-label={text.address} placeholder="https://" value={address} onChange={(event) => setAddress(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); setAddress(null); back() } }} className="h-8 w-52 bg-transparent px-2.5 text-base outline-none placeholder:text-subtle-foreground" />
                  <button type="submit" aria-label={text.save} className={toggleVariants()}><CheckIcon /></button>
                </form>
              )}
            </div>
          </div>
        ) : null}
        {slash ? (
          <div role="listbox" aria-label={text.insert} className={cn(menuSurfaceStyles, "absolute w-[300px] animate-pop rounded-lg p-1.5")} style={{ left: slash.left, top: slash.top }}>
            {found.map(({ icon, name, hint, run: action }, index) => (
              <button key={name} type="button" role="option" aria-selected={index === at} onMouseDown={(event) => event.preventDefault()} onPointerEnter={() => setAt(index)} onClick={() => replaceLine(action)} className="flex w-full items-center gap-3 rounded-md p-1.5 text-left aria-selected:bg-accent">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-sm bg-muted text-muted-foreground [&_svg]:size-4">{icon}</span>
                <span><span className="block text-base leading-5 font-strong">{name}</span><span className="block text-caption text-subtle-foreground">{hint}</span></span>
              </button>
            ))}
            {found.length ? null : <p className="px-2.5 py-2 text-muted-foreground">{text.nothing}</p>}
          </div>
        ) : null}
      </div>
      <footer className="flex justify-between gap-3 border-t border-border px-5 py-2.5 text-sm text-subtle-foreground tabular-nums"><span aria-live="polite">{status}</span><span>{text.words(words)}</span></footer>
    </div>
  )
}

export { cleanHtml, Editor }
export type { EditorLabels, EditorProps }
