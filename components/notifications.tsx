"use client"

import * as React from "react"
import { BellIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { cn } from "./cn"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"

type Notification = {
  id: string
  title: React.ReactNode
  time: React.ReactNode
  /** Name of the person behind it, for the picture. */
  from?: string
  image?: string
  /** An icon instead of a person. */
  icon?: React.ReactNode
  unread?: boolean
}

type NotificationsProps = {
  items: Notification[]
  onOpen?: (item: Notification) => void
  onReadAll?: () => void
  /** A link to all of them. */
  footer?: React.ReactNode
  labels?: { title?: string; readAll?: string; empty?: string; unread?: string }
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  className?: string
}

/** A bell with a dot. Opens the latest messages. */
function Notifications({ items, onOpen, onReadAll, footer, labels, side = "bottom", align = "end", className }: NotificationsProps) {
  const text = { title: "Notifications", readAll: "Mark all as read", empty: "Nothing new. You are up to date.", unread: "unread", ...labels }
  const count = items.filter((item) => item.unread).length
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={count ? `${text.title}, ${count} ${text.unread}` : text.title} className={cn("relative [&_svg]:size-5", className)}>
          <BellIcon />
          {count ? <span aria-hidden className="absolute top-2 right-2 size-2.5 rounded-full bg-destructive ring-2 ring-background" /> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={side} align={align} className="w-[360px] p-0">
        <div className="flex h-12 items-center justify-between gap-3 border-b border-border pr-2 pl-4">
          <h2 className="text-base font-semibold">{text.title}</h2>
          {count && onReadAll ? <Button variant="ghost" size="sm" onClick={onReadAll}>{text.readAll}</Button> : null}
        </div>
        {items.length ? (
          <ul className="p-1.5">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onOpen?.(item)} className="flex w-full items-start gap-3 rounded-md p-2.5 text-left outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2">
                  {item.from ? <Avatar name={item.from} src={item.image} /> : <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-4">{item.icon}</span>}
                  <span className="min-w-0 flex-1 text-sm"><span className="block">{item.title}</span><span className="text-caption text-subtle-foreground">{item.time}</span></span>
                  {item.unread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand"><span className="sr-only">{text.unread}</span></span> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="px-4 py-8 text-center text-muted-foreground">{text.empty}</p>}
        {footer ? <div className="border-t border-border px-4 py-3 text-sm">{footer}</div> : null}
      </PopoverContent>
    </Popover>
  )
}

export { Notifications, type Notification, type NotificationsProps }
