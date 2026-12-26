"use client"

import * as React from "react"
import { Tabs as Primitive } from "radix-ui"

import { cn } from "./cn"

type RulerProps = Omit<React.ComponentProps<typeof Primitive.Root>, "onValueChange"> & { onValueChange?: (value: string) => void }

const Moving = React.createContext<{ value: string; go: (value: string) => void }>({ value: "", go: () => {} })

/** Stations along a scale, for something that happens one after the other. Pull the mark or click a station. */
function Ruler({ value, defaultValue = "", onValueChange, ...props }: RulerProps) {
  const [inside, setInside] = React.useState(defaultValue)
  const now = value ?? inside
  const go = (next: string) => { if (next === now) return; setInside(next); onValueChange?.(next) }
  return <Moving value={{ value: now, go }}><Primitive.Root data-slot="ruler" value={now} onValueChange={go} {...props} /></Moving>
}

/** Holds three to six RulerTriggers in the order they happen. */
function RulerList({ className, children, onPointerDown, ...props }: React.ComponentProps<typeof Primitive.List>) {
  const { value, go } = React.useContext(Moving)
  const list = React.useRef<HTMLDivElement>(null)
  const values = React.Children.toArray(children).filter(React.isValidElement).map((child) => (child.props as { value: string }).value)
  const count = values.length || 1, at = Math.max(0, values.indexOf(value))
  const follow = (x: number) => {
    const box = list.current!.getBoundingClientRect()
    go(values[Math.min(count - 1, Math.max(0, Math.floor(((x - box.left) / box.width) * count)))])
  }
  const scale = (step: number) => `repeating-linear-gradient(90deg, var(--control) 0 1px, transparent 1px ${step}%)`
  return (
    <Primitive.List
      ref={list}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.button !== 0) return
        const id = event.pointerId, from = event.clientX
        const move = (to: PointerEvent) => { if (to.pointerId === id && Math.abs(to.clientX - from) > 4) follow(to.clientX) }
        const stop = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop) }
        // The scale below the names is not a button, but people click it.
        if (!(event.target as Element).closest("[role=tab]")) follow(event.clientX)
        addEventListener("pointermove", move)
        addEventListener("pointerup", stop)
        addEventListener("pointercancel", stop)
      }}
      className={cn("relative grid h-[84px] cursor-ew-resize touch-pan-y border-b border-border select-none", className)}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      {...props}
    >
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-2.5 opacity-50" style={{ backgroundImage: scale(10 / count) }} />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[18px] opacity-80" style={{ backgroundImage: scale(50 / count) }} />
      <span aria-hidden className="absolute -bottom-px h-[34px] w-0.5 -translate-x-1/2 rounded-full bg-brand transition-[left] duration-450 ease-[cubic-bezier(0.2,0.9,0.25,1)] motion-reduce:transition-none" style={{ left: `${((at + 0.5) / count) * 100}%` }} />
      {children}
    </Primitive.List>
  )
}

function RulerTrigger({ className, ...props }: React.ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger className={cn("relative h-[50px] min-w-0 truncate px-1 text-base font-strong text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 data-[state=active]:text-foreground max-sm:text-[12.5px]", className)} {...props} />
}

function RulerContent({ className, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content className={cn("animate-rise outline-ring focus-visible:outline-2 focus-visible:-outline-offset-4", className)} {...props} />
}

export { Ruler, RulerContent, RulerList, RulerTrigger }
