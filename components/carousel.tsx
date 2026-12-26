"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"

type CarouselProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Read out by screen readers. Taken from title when that is a text. */
  label?: string
  /** On the left of the arrows. */
  title?: React.ReactNode
  arrows?: boolean
  dots?: boolean
  /** Lets the items run this many pixels past both sides, up to the edge of the page. */
  bleed?: number
  labels?: { previous?: string; next?: string; page?: (page: number) => string }
}

const calm = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth")

/** Things side by side that nobody has to see all of. Swipe, arrow keys, buttons and dots move it. */
function Carousel({ label, title, arrows = true, dots = true, bleed = 0, labels, className, children, ...props }: CarouselProps) {
  const text = { previous: "Previous", next: "Next", page: (page: number) => `Page ${page}`, ...labels }
  const track = React.useRef<HTMLUListElement>(null)
  const [state, setState] = React.useState({ at: 0, pages: 1, start: true, end: true })

  const measure = React.useCallback(() => {
    const box = track.current
    if (!box) return
    const room = box.scrollWidth - box.clientWidth
    const pages = room < 8 ? 1 : Math.max(2, Math.ceil(box.scrollWidth / box.clientWidth - 0.1))
    const next = { pages, at: room < 8 ? 0 : Math.round((box.scrollLeft / room) * (pages - 1)), start: box.scrollLeft < 8, end: box.scrollLeft > room - 8 }
    setState((now) => (now.at === next.at && now.pages === next.pages && now.start === next.start && now.end === next.end ? now : next))
  }, [])
  React.useEffect(() => {
    const watch = new ResizeObserver(measure)
    watch.observe(track.current!)
    for (const item of track.current!.children) watch.observe(item)
    return () => watch.disconnect()
  }, [measure, children])

  const slide = (by: 1 | -1) => {
    const box = track.current!, first = box.children[0] as HTMLElement | undefined, second = box.children[1] as HTMLElement | undefined
    box.scrollBy({ left: by * (first && second ? second.offsetLeft - first.offsetLeft : box.clientWidth), behavior: calm() })
  }
  const go = (page: number) => {
    const box = track.current!
    box.scrollTo({ left: ((box.scrollWidth - box.clientWidth) * page) / Math.max(1, state.pages - 1), behavior: calm() })
  }

  return (
    <section data-slot="carousel" aria-roledescription="carousel" aria-label={label ?? (typeof title === "string" ? title : undefined)} className={cn("min-w-0", className)} {...props}>
      {title || (arrows && state.pages > 1) ? (
        <div className="mb-3 flex min-h-8 items-center justify-between gap-4">
          <div className="min-w-0 text-heading">{title}</div>
          {arrows && state.pages > 1 ? (
            <div className="flex shrink-0 gap-1">
              <Button size="icon-sm" aria-label={text.previous} disabled={state.start} onClick={() => slide(-1)}><ChevronLeftIcon /></Button>
              <Button size="icon-sm" aria-label={text.next} disabled={state.end} onClick={() => slide(1)}><ChevronRightIcon /></Button>
            </div>
          ) : null}
        </div>
      ) : null}
      <ul
        ref={track}
        tabIndex={0}
        onScroll={measure}
        className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto overscroll-x-contain py-1 outline-ring [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 [&::-webkit-scrollbar]:hidden"
        style={{ marginInline: -bleed, paddingInline: bleed, scrollPaddingInline: bleed }}
      >
        {children}
      </ul>
      {dots && state.pages > 1 ? (
        <div className="mt-3 flex justify-center gap-1.5">
          {Array.from({ length: state.pages }, (_, page) => (
            <button key={page} type="button" aria-label={text.page(page + 1)} aria-current={page === state.at ? "true" : undefined} onClick={() => go(page)} className="relative h-2 w-2 rounded-full bg-input outline-ring transition-[width,background-color] duration-300 after:absolute after:-inset-x-[3px] after:-inset-y-2.5 hover:bg-control focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=true]:w-6 aria-[current=true]:bg-primary motion-reduce:transition-none" />
          ))}
        </div>
      ) : null}
    </section>
  )
}

/** One place. Set its width with a class, for example w-64 or w-full. */
function CarouselItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="carousel-item" className={cn("w-[272px] max-w-full shrink-0 snap-start *:h-full", className)} {...props} />
}

export { Carousel, CarouselItem }
