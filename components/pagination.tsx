"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** Starts at 1. */
  page: number
  pages: number
  onPageChange?: (page: number) => void
  /** Makes real links, for pages that a search engine should find. */
  href?: (page: number) => string
  /** Only back, forward and "Page 5 of 12". For phones and narrow places. */
  compact?: boolean
  labels?: { nav?: string; previous?: string; next?: string; page?: (page: number) => string; of?: (page: number, pages: number) => string }
}

/** Always the same number of places, so nothing moves under the pointer. 0 stands for a gap. */
function pageList(page: number, pages: number) {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1)
  if (page < 5) return [1, 2, 3, 4, 5, 0, pages]
  if (page > pages - 4) return [1, 0, pages - 4, pages - 3, pages - 2, pages - 1, pages]
  return [1, 0, page - 1, page, page + 1, 0, pages]
}

const cell = "grid h-9 min-w-9 place-items-center rounded-md px-1.5 text-[15px] leading-5 tabular-nums outline-ring transition-colors focus-visible:outline-2 [&_svg]:size-4"

/** Turns the pages of a long list. DataTable has its own. */
function Pagination({ page, pages, onPageChange, href, compact, labels, className, ...props }: PaginationProps) {
  const text = { nav: "Pages", previous: "Previous page", next: "Next page", page: (to: number) => `Page ${to}`, of: (at: number, all: number) => `Page ${at} of ${all}`, ...labels }
  const part = (to: number, content: React.ReactNode, name: string, key: React.Key, look?: string) => {
    const off = to < 1 || to > pages
    const shared = {
      "aria-label": name,
      "aria-current": to === page ? ("page" as const) : undefined,
      className: cn(cell, "text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:shadow-[var(--elevation-raised),0_0_0_1px_var(--border)] disabled:pointer-events-none disabled:opacity-45", look),
    }
    return href && !off ? (
      <a key={key} href={href(to)} {...shared} onClick={(event) => { if (!onPageChange || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onPageChange(to) }}>{content}</a>
    ) : (
      <button key={key} type="button" disabled={off} {...shared} onClick={() => { if (to !== page) onPageChange?.(to) }}>{content}</button>
    )
  }
  const arrow = compact ? "size-10 bg-secondary" : ""
  return (
    <nav data-slot="pagination" aria-label={text.nav} className={cn("flex items-center", compact ? "justify-between gap-4" : "gap-0.5", className)} {...props}>
      {part(page - 1, <ChevronLeftIcon />, text.previous, "previous", arrow)}
      {compact ? (
        <span aria-live="polite" className="text-muted-foreground tabular-nums">{text.of(page, pages)}</span>
      ) : (
        pageList(page, pages).map((to, index) => to ? part(to, to, text.page(to), index) : <span key={index} aria-hidden className={cn(cell, "text-subtle-foreground")}>…</span>)
      )}
      {part(page + 1, <ChevronRightIcon />, text.next, "next", arrow)}
    </nav>
  )
}

export { Pagination, type PaginationProps }
