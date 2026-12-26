"use client"

import * as React from "react"
import { Dialog as Primitive } from "radix-ui"

import { cn } from "./cn"
import { overlayStyles } from "./dialog"

const Drawer = Primitive.Root
const DrawerTrigger = Primitive.Trigger
const DrawerClose = Primitive.Close

type DrawerContentProps = Omit<React.ComponentProps<typeof Primitive.Content>, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  closeLabel?: string
}

/** Comes up from the bottom and closes with a pull. Made for phones. */
function DrawerContent({ title, description, closeLabel = "Close", className, children, ...props }: DrawerContentProps) {
  const sheet = React.useRef<HTMLDivElement>(null)
  const veil = React.useRef<HTMLDivElement>(null)
  const grip = React.useRef<HTMLButtonElement>(null)
  const pull = React.useRef<{ from: number; y: number; at: number; speed: number; moved: boolean } | null>(null)
  const dragged = React.useRef(false)

  const place = (y: number, live: boolean) => {
    const box = sheet.current, dim = veil.current
    if (!box || !dim) return
    box.style.transition = live ? "none" : "transform 340ms cubic-bezier(0.2, 0.9, 0.25, 1)"
    box.style.transform = y ? `translateY(${y}px)` : ""
    dim.style.opacity = y > 0 ? String(Math.max(0, 1 - y / box.offsetHeight)) : ""
  }
  const handle = {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      dragged.current = false
      if (event.button === 0) pull.current = { from: event.clientY, y: 0, at: event.timeStamp, speed: 0, moved: false }
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const now = pull.current
      if (!now) return
      const way = event.clientY - now.from
      if (!now.moved) {
        if (Math.abs(way) < 4) return
        now.moved = dragged.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      // Upwards it gives way only a little.
      const y = way < 0 ? way / 6 : way
      now.speed = (y - now.y) / Math.max(1, event.timeStamp - now.at)
      now.y = y
      now.at = event.timeStamp
      place(y, true)
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
      const now = pull.current
      pull.current = null
      if (!now?.moved) return
      const flung = now.speed > 0.5 && event.timeStamp - now.at < 80
      if (now.y > sheet.current!.offsetHeight / 3 || (flung && now.y > 24)) {
        dragged.current = false
        grip.current?.click()
      } else place(0, false)
    },
    onPointerCancel: () => { pull.current = null; place(0, false) },
  }

  return (
    <Primitive.Portal>
      <Primitive.Overlay ref={veil} className={overlayStyles} />
      <Primitive.Content
        ref={sheet}
        data-slot="drawer-content"
        onOpenAutoFocus={(event) => { event.preventDefault(); sheet.current?.focus() }}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] w-full max-w-dialog flex-col border border-b-0 border-border bg-card text-card-foreground shadow-dialog outline-none squircle-xl rounded-b-none! data-[state=open]:animate-lift data-[state=closed]:animate-lower",
          // Covers the page below when it is pulled up.
          "after:absolute after:inset-x-0 after:top-full after:h-32 after:bg-card",
          className
        )}
        {...(description ? {} : { "aria-describedby": undefined })}
        {...props}
      >
        <header className="shrink-0 cursor-grab touch-none px-5 pb-3 select-none active:cursor-grabbing" {...handle}>
          <Primitive.Close ref={grip} aria-label={closeLabel} onClick={(event) => { if (dragged.current) event.preventDefault() }} className="group/grip mx-auto grid h-[26px] w-24 cursor-[inherit] place-items-center rounded-sm outline-ring focus-visible:outline-2 focus-visible:-outline-offset-4">
            <span aria-hidden className="h-1 w-9 rounded-full bg-input transition-[width,background-color] group-hover/grip:w-11 group-hover/grip:bg-control" />
          </Primitive.Close>
          <Primitive.Title className="text-item">{title}</Primitive.Title>
          {description ? <Primitive.Description className="text-subtle-foreground">{description}</Primitive.Description> : null}
        </header>
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  )
}

function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid min-h-0 content-start gap-4 overflow-y-auto overscroll-contain px-5 pb-5", className)} {...props} />
}

/** Buttons below each other, the main one on top. */
function DrawerFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return <footer className={cn("grid shrink-0 gap-2 px-5 pb-[max(20px,env(safe-area-inset-bottom))]", className)} {...props} />
}

export { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerTrigger }
