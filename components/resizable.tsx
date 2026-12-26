"use client"

import * as React from "react"

import { cn } from "./cn"

type ResizableProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Exactly two. For three put another Resizable into one of them. */
  children: [React.ReactNode, React.ReactNode]
  orientation?: "horizontal" | "vertical"
  /** Share of the first part in percent. */
  size?: number
  defaultSize?: number
  onSizeChange?: (size: number) => void
  min?: number
  max?: number
  /** Keeps the size on this device under this name. */
  remember?: string
  handleLabel?: string
}

/** Two parts with a line between them that can be moved. A double click sets it back. */
function Resizable({ children, orientation = "horizontal", size, defaultSize = 50, onSizeChange, min = 20, max = 80, remember, handleLabel = "Resize", className, ...props }: ResizableProps) {
  const [inside, setInside] = React.useState(defaultSize)
  const [drag, setDrag] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const across = orientation === "horizontal"
  const now = size ?? inside
  const key = remember ? `stillo-size-${remember}` : null

  React.useEffect(() => {
    if (!key) return
    try { const kept = Number(localStorage.getItem(key)); if (kept) setInside(Math.min(max, Math.max(min, kept))) } catch {}
  }, [key, min, max])
  const set = (next: number) => {
    const kept = Math.min(max, Math.max(min, next))
    setInside(kept)
    onSizeChange?.(kept)
    if (key) try { localStorage.setItem(key, String(Math.round(kept * 10) / 10)) } catch {}
  }

  return (
    <div ref={box} data-slot="resizable" className={cn("flex min-h-0 min-w-0 overflow-hidden", !across && "flex-col", className)} {...props}>
      <div id={id} className="min-h-0 min-w-0 shrink-0 overflow-auto" style={{ flexBasis: `${now}%` }}>{children[0]}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={handleLabel}
        aria-controls={id}
        aria-orientation={across ? "vertical" : "horizontal"}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(now)}
        data-drag={drag || undefined}
        onDoubleClick={() => set(defaultSize)}
        onKeyDown={(event) => {
          const by = { [across ? "ArrowLeft" : "ArrowUp"]: -4, [across ? "ArrowRight" : "ArrowDown"]: 4 }[event.key]
          const to = event.key === "Home" ? min : event.key === "End" ? max : by ? now + by : undefined
          if (to === undefined) return
          event.preventDefault()
          set(to)
        }}
        onPointerDown={(event) => { if (event.button === 0) { event.currentTarget.setPointerCapture(event.pointerId); setDrag(true) } }}
        onPointerMove={(event) => {
          if (!drag) return
          const area = box.current!.getBoundingClientRect()
          set(across ? ((event.clientX - area.left) / area.width) * 100 : ((event.clientY - area.top) / area.height) * 100)
        }}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
        className={cn(
          "group/handle relative z-10 shrink-0 touch-none bg-border outline-none transition-colors select-none after:absolute hover:bg-brand focus-visible:bg-brand data-drag:bg-brand",
          across ? "w-px cursor-col-resize after:-inset-x-[7px] after:inset-y-0" : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-[7px]"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 left-1/2 z-10 -translate-1/2 rounded-full bg-card shadow-[0_0_0_1px_var(--input)] transition-[width,height,background-color] group-hover/handle:bg-brand group-hover/handle:shadow-none group-focus-visible/handle:bg-brand group-focus-visible/handle:shadow-none group-data-drag/handle:bg-brand group-data-drag/handle:shadow-none",
            across ? "h-7 w-[5px] group-hover/handle:h-10 group-focus-visible/handle:h-10 group-data-drag/handle:h-10" : "h-[5px] w-7 group-hover/handle:w-10 group-focus-visible/handle:w-10 group-data-drag/handle:w-10"
          )}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{children[1]}</div>
    </div>
  )
}

export { Resizable }
