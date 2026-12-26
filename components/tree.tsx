"use client"

import * as React from "react"
import { ChevronRightIcon, DocumentTextIcon, FolderIcon, FolderOpenIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type TreeItem = {
  id: string
  name: string
  /** The id of the folder it lies in. Empty for the top. */
  parent?: string | null
  folder?: boolean
  /** A 16px icon for files. */
  icon?: React.ReactNode
}
type TreeProps = Omit<React.ComponentProps<"div">, "onSelect" | "children"> & {
  items: TreeItem[]
  selected?: string | null
  onSelect?: (item: TreeItem) => void
  /** Ids of open folders. Leave it out and Tree keeps track itself. */
  open?: string[]
  defaultOpen?: string[]
  onOpenChange?: (open: string[]) => void
  /** Runs after something was dropped on a folder. Leave it out and nothing can be dragged. */
  onMove?: (id: string, parent: string | null) => void
  /** Runs after a double click or F2. Leave it out and names stay fixed. */
  onRename?: (id: string, name: string) => void
  /** Puts this one into its name field, for example a folder that was just made. */
  editing?: string | null
  onEditingChange?: (id: string | null) => void
  language?: string
  nameLabel?: string
}

/** All folders above an item, the outermost first. */
function treePath(items: TreeItem[], id?: string | null): TreeItem[] {
  const item = items.find((other) => other.id === id)
  return item ? [...treePath(items, item.parent), item] : []
}
/** What lies in a folder: folders first, then by name. */
function treeChildren(items: TreeItem[], parent: string | null = null, language?: string) {
  return items.filter((item) => (item.parent ?? null) === parent).sort((a, b) => Number(!!b.folder) - Number(!!a.folder) || a.name.localeCompare(b.name, language, { numeric: true }))
}

/** Folders inside folders. Drag to move, F2 to rename, arrow keys to walk. */
function Tree({ items, selected, onSelect, open, defaultOpen = [], onOpenChange, onMove, onRename, editing, onEditingChange, language, nameLabel = "Name", className, ...props }: TreeProps) {
  const [insideOpen, setInsideOpen] = React.useState(defaultOpen)
  const [insideEdit, setInsideEdit] = React.useState<string | null>(null)
  const [insidePick, setInsidePick] = React.useState<string | null>(null)
  const [drag, setDrag] = React.useState<{ name: string; x: number; y: number; to: string | null | undefined } | null>(null)
  const root = React.useRef<HTMLDivElement>(null), moved = React.useRef(false), stopDrag = React.useRef<() => void>(undefined)
  const now = open ?? insideOpen, edit = editing === undefined ? insideEdit : editing, pick = selected === undefined ? insidePick : selected
  const setOpen = (next: string[]) => { setInsideOpen(next); onOpenChange?.(next) }
  const setEdit = (id: string | null) => { setInsideEdit(id); onEditingChange?.(id) }
  const choose = (item: TreeItem) => { setInsidePick(item.id); onSelect?.(item) }
  const toggle = (id: string, on = !now.includes(id)) => setOpen(on ? [...new Set([...now, id])] : now.filter((other) => other !== id))
  const focus = (id: string) => setTimeout(() => root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus())
  React.useEffect(() => () => stopDrag.current?.(), [])

  const rows: (TreeItem & { level: number })[] = []
  const walk = (parent: string | null, level: number) => { for (const item of treeChildren(items, parent, language)) { rows.push({ ...item, level }); if (item.folder && now.includes(item.id)) walk(item.id, level + 1) } }
  walk(null, 0)
  const current = rows.some((row) => row.id === pick) ? pick : rows[0]?.id

  const rename = (id: string, name: string) => { setEdit(null); if (name.trim() && name.trim() !== items.find((item) => item.id === id)?.name) onRename?.(id, name.trim()); focus(id) }
  function grab(event: React.PointerEvent, item: TreeItem) {
    moved.current = false
    if (event.button || !onMove || edit) return
    const { clientX: x, clientY: y, pointerId, pointerType } = event
    if (pointerType === "touch") return // A finger scrolls. Moving works with a menu there.
    let to: string | null | undefined
    const move = (next: PointerEvent) => {
      if (next.pointerId !== pointerId || (!moved.current && Math.hypot(next.clientX - x, next.clientY - y) < 6)) return
      moved.current = true
      const area = root.current!.getBoundingClientRect(), row = document.elementsFromPoint(next.clientX, next.clientY).map((node) => node.closest<HTMLElement>("[data-id]")).find((node) => node && root.current!.contains(node))
      const target = row ? items.find((other) => other.id === row.dataset.id) : undefined
      to = target ? (target.folder ? target.id : target.parent ?? null) : next.clientX > area.left && next.clientX < area.right && next.clientY > area.top && next.clientY < area.bottom ? null : undefined
      if (to === (item.parent ?? null) || (to && treePath(items, to).some((other) => other.id === item.id))) to = undefined
      setDrag({ name: item.name, x: next.clientX, y: next.clientY, to })
    }
    const stop = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", drop); removeEventListener("pointercancel", stop); setDrag(null) }
    const drop = () => { stop(); if (moved.current && to !== undefined) { onMove(item.id, to); if (to) toggle(to, true) } }
    stopDrag.current = stop
    addEventListener("pointermove", move)
    addEventListener("pointerup", drop)
    addEventListener("pointercancel", stop)
  }
  function press(event: React.KeyboardEvent) {
    if (edit) return
    const index = rows.findIndex((row) => row.id === current), row = rows[index]
    if (!row) return
    let next: TreeItem | undefined
    if (event.key === "ArrowDown") next = rows[index + 1]
    else if (event.key === "ArrowUp") next = rows[index - 1]
    else if (event.key === "Home") next = rows[0]
    else if (event.key === "End") next = rows[rows.length - 1]
    else if (event.key === "ArrowRight") { if (row.folder && !now.includes(row.id)) toggle(row.id, true); else next = row.folder ? treeChildren(items, row.id, language)[0] : undefined }
    else if (event.key === "ArrowLeft") { if (row.folder && now.includes(row.id)) toggle(row.id, false); else next = items.find((item) => item.id === row.parent) }
    else if (event.key === "F2" && onRename) setEdit(row.id)
    else return
    event.preventDefault()
    if (next) { choose(next); focus(next.id) }
  }

  return (
    <div ref={root} data-slot="tree" role="tree" onKeyDown={press} className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-px", drag?.to === null && "rounded-md bg-brand-subtle", className)} {...props}>
      {rows.map((row) => {
        const isOpen = now.includes(row.id), style = { paddingLeft: 6 + row.level * 22 }
        const lines = Array.from({ length: row.level }, (_, index) => <span key={index} aria-hidden className="absolute inset-y-[-1px] w-px bg-border" style={{ left: 14 + index * 22 }} />)
        const icon = <><span aria-hidden className="grid size-4 shrink-0 place-items-center text-subtle-foreground">{row.folder ? <ChevronRightIcon className={cn("size-4 transition-transform", isOpen && "rotate-90")} /> : null}</span><span aria-hidden className={cn("shrink-0 [&_svg]:size-4", row.folder ? "text-brand" : "text-subtle-foreground")}>{row.folder ? isOpen ? <FolderOpenIcon /> : <FolderIcon /> : row.icon ?? <DocumentTextIcon />}</span></>
        const frame = "relative flex h-9 w-full items-center gap-2 pr-2.5 text-left text-base"
        if (edit === row.id) return (
          <div key={row.id} role="treeitem" aria-level={row.level + 1} aria-selected className={frame} style={style}>{lines}{icon}
            <input autoFocus aria-label={nameLabel} defaultValue={row.name} onFocus={(event) => { const dot = row.folder ? -1 : row.name.lastIndexOf("."); event.currentTarget.setSelectionRange(0, dot > 0 ? dot : row.name.length) }} onBlur={(event) => rename(row.id, event.currentTarget.value)}
              onKeyDown={(event) => { event.stopPropagation(); if (event.key === "Enter") event.currentTarget.blur(); if (event.key === "Escape") { event.currentTarget.value = row.name; event.currentTarget.blur() } }}
              className="h-7 min-w-0 flex-1 rounded-[8px] bg-card px-1.5 shadow-[0_0_0_1.5px_var(--ring)] outline-none" />
          </div>
        )
        return (
          <button key={row.id} type="button" role="treeitem" data-id={row.id} aria-level={row.level + 1} aria-expanded={row.folder ? isOpen : undefined} aria-selected={pick === row.id} tabIndex={current === row.id ? 0 : -1}
            onPointerDown={(event) => grab(event, row)}
            onClick={() => { if (moved.current) { moved.current = false; return } if (row.folder) toggle(row.id, pick === row.id ? undefined : true); choose(row) }}
            onDoubleClick={() => onRename && setEdit(row.id)}
            className={cn(frame, "rounded-md outline-ring transition-colors select-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 aria-selected:bg-accent aria-selected:font-strong", drag?.to === row.id && "bg-brand-subtle! shadow-[inset_0_0_0_1.5px_var(--ring)]")} style={style}>
            {lines}{icon}<span className="min-w-0 flex-1 truncate">{row.name}</span>
            {row.folder ? <span className="text-caption font-normal text-subtle-foreground tabular-nums">{treeChildren(items, row.id).length || ""}</span> : null}
          </button>
        )
      })}
      {drag ? <span aria-hidden className="pointer-events-none fixed z-50 rounded-md border border-border bg-popover px-3 py-1.5 font-strong shadow-popover" style={{ left: drag.x + 14, top: drag.y + 10 }}>{drag.name}</span> : null}
    </div>
  )
}

export { Tree, treeChildren, treePath }
export type { TreeItem, TreeProps }
