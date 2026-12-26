"use client"

import * as React from "react"
import { Dialog } from "radix-ui"
import { ChevronLeftIcon, ChevronRightIcon, MinusIcon, PlusIcon, XMarkIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"

type LightboxImage = {
  src: string
  /** Says what the picture shows. */
  alt: string
  title?: string
  description?: string
  /** A smaller file for the row at the bottom. */
  thumb?: string
}
const english = { close: "Close", previous: "Previous picture", next: "Next picture", smaller: "Smaller", larger: "Larger", reset: "Original size", viewer: "Pictures", of: (index: number, count: number) => `${index} of ${count}`, open: (title: string) => `Open ${title}` }

type LightboxProps = {
  images: LightboxImage[]
  /** Which picture shows. null closes the viewer. */
  index: number | null
  onIndexChange: (index: number | null) => void
  labels?: Partial<typeof english>
}

/** Pictures over the whole window. Wheel, double click or two fingers zoom, a swipe or the arrow keys turn the page. */
function Lightbox({ images, index, onIndexChange, labels }: LightboxProps) {
  const text = { ...english, ...labels }
  const [view, setView] = React.useState({ zoom: 1, x: 0, y: 0 })
  const [held, setHeld] = React.useState(false)
  const fingers = React.useRef(new Map<number, { x: number; y: number }>()), from = React.useRef({ x: 0, y: 0, zoom: 1, far: 0, at: { x: 0, y: 0 } })
  const opener = React.useRef<HTMLElement | null>(null), row = React.useRef<HTMLDivElement>(null)
  const open = index !== null && !!images[index], image = open ? images[index] : undefined
  const go = (next: number) => { setView({ zoom: 1, x: 0, y: 0 }); onIndexChange((next + images.length) % images.length) }
  const zoomTo = (zoom: number) => setView((old) => { const next = Math.min(4, Math.max(1, zoom)); return next === 1 ? { zoom: 1, x: 0, y: 0 } : { zoom: next, x: (old.x * next) / old.zoom, y: (old.y * next) / old.zoom } })

  React.useEffect(() => { row.current?.querySelector("[aria-current=true]")?.scrollIntoView({ block: "nearest", inline: "center" }) }, [index])
  // The wheel must not scroll the page behind, so this cannot be a React handler.
  const stage = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const wheel = (event: WheelEvent) => { event.preventDefault(); setView((old) => { const zoom = Math.min(4, Math.max(1, old.zoom * Math.exp(-event.deltaY / 400))); return zoom < 1.02 ? { zoom: 1, x: 0, y: 0 } : { zoom, x: (old.x * zoom) / old.zoom, y: (old.y * zoom) / old.zoom } }) }
    node.addEventListener("wheel", wheel, { passive: false })
    return () => node.removeEventListener("wheel", wheel)
  }, [])

  const spread = () => { const [a, b] = [...fingers.current.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0 }
  const restart = () => { const [a] = [...fingers.current.values()]; from.current = { x: view.x, y: view.y, zoom: view.zoom, far: spread(), at: a ?? { x: 0, y: 0 } } }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) { setView({ zoom: 1, x: 0, y: 0 }); onIndexChange(null) } }}>
      <Dialog.Portal>
        <Dialog.Content
          data-slot="lightbox"
          aria-describedby={undefined}
          onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement | null }}
          onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus() }}
          onKeyDown={(event) => {
            const action = { ArrowLeft: () => go(index! - 1), ArrowRight: () => go(index! + 1), "+": () => zoomTo(view.zoom + 0.5), "-": () => zoomTo(view.zoom - 0.5), "0": () => zoomTo(1) }[event.key]
            if (action) { event.preventDefault(); action() }
          }}
          className="fixed inset-0 z-50 grid grid-rows-[auto_minmax(0,1fr)_auto] bg-background/96 text-foreground backdrop-blur-xl outline-none data-[state=closed]:animate-leave data-[state=open]:animate-fade"
        >
          <header className="flex items-center gap-1 py-3.5 pr-4 pl-6 max-sm:pl-4">
            <div aria-live="polite" className="min-w-0 flex-1">
              <Dialog.Title className="truncate font-semibold">{image?.title ?? image?.alt ?? text.viewer}</Dialog.Title>
              {image?.description ? <p className="truncate text-sm text-muted-foreground">{image.description}</p> : null}
            </div>
            {images.length > 1 ? <span className="px-2 text-sm whitespace-nowrap text-subtle-foreground tabular-nums">{text.of((index ?? 0) + 1, images.length)}</span> : null}
            <span className="flex max-sm:hidden">
              <Button variant="ghost" size="icon" aria-label={text.smaller} disabled={view.zoom <= 1} onClick={() => zoomTo(view.zoom - 0.5)}><MinusIcon /></Button>
              <Button variant="ghost" className="w-[72px] px-0 tabular-nums" aria-label={text.reset} onClick={() => zoomTo(1)}>{Math.round(view.zoom * 100)}%</Button>
              <Button variant="ghost" size="icon" aria-label={text.larger} disabled={view.zoom >= 4} onClick={() => zoomTo(view.zoom + 0.5)}><PlusIcon /></Button>
            </span>
            <Dialog.Close asChild><Button size="icon" className="ml-2" aria-label={text.close}><XMarkIcon /></Button></Dialog.Close>
          </header>

          <div
            ref={stage}
            className={cn("relative min-h-0 touch-none overflow-hidden", held ? "cursor-grabbing" : "cursor-grab")}
            onDoubleClick={(event) => { if (!(event.target as Element).closest("button")) zoomTo(view.zoom > 1 ? 1 : 2.5) }}
            onPointerDown={(event) => {
              if (event.button || (event.target as Element).closest("button")) return
              event.currentTarget.setPointerCapture(event.pointerId)
              fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
              restart()
              setHeld(true)
            }}
            onPointerMove={(event) => {
              if (!fingers.current.has(event.pointerId)) return
              fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
              const { x, y, zoom, far, at } = from.current, [one] = [...fingers.current.values()]
              if (fingers.current.size > 1 && far) return setView({ x, y, zoom: Math.min(4, Math.max(1, (zoom * spread()) / far)) })
              setView({ zoom: view.zoom, x: x + one.x - at.x, y: view.zoom > 1 ? y + one.y - at.y : 0 })
            }}
            onPointerUp={(event) => {
              if (!fingers.current.delete(event.pointerId)) return
              if (fingers.current.size) return restart()
              setHeld(false)
              if (view.zoom > 1) return
              if (Math.abs(view.x) > 90 && images.length > 1) go(index! + (view.x < 0 ? 1 : -1))
              else setView({ zoom: 1, x: 0, y: 0 })
            }}
            onPointerCancel={(event) => { fingers.current.delete(event.pointerId); setHeld(false); setView({ zoom: 1, x: 0, y: 0 }) }}
          >
            {image ? (
              <div key={image.src} className="grid size-full animate-pop place-items-center px-20 max-sm:px-0">
                <img src={image.src} alt={image.alt} draggable={false} className={cn("max-h-full max-w-full min-h-0 shadow-raised select-none squircle-xl", !held && "transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none")} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }} />
              </div>
            ) : null}
            {images.length > 1 ? (
              <>
                <Button size="icon" aria-label={text.previous} onClick={() => go(index! - 1)} className="absolute top-1/2 left-5 size-12 -translate-y-1/2 rounded-full border border-border bg-popover shadow-popover [corner-shape:round] max-sm:top-auto max-sm:bottom-3 max-sm:left-4 max-sm:translate-y-0"><ChevronLeftIcon className="size-5!" /></Button>
                <Button size="icon" aria-label={text.next} onClick={() => go(index! + 1)} className="absolute top-1/2 right-5 size-12 -translate-y-1/2 rounded-full border border-border bg-popover shadow-popover [corner-shape:round] max-sm:top-auto max-sm:right-4 max-sm:bottom-3 max-sm:translate-y-0"><ChevronRightIcon className="size-5!" /></Button>
              </>
            ) : null}
          </div>

          {images.length > 1 ? (
            <div ref={row} className="flex justify-center-safe gap-2.5 overflow-x-auto px-6 py-5 [scrollbar-width:none]">
              {images.map((entry, position) => <button key={position} type="button" aria-label={entry.title ?? entry.alt} aria-current={position === index} onClick={() => go(position)} className="h-14 w-[76px] shrink-0 overflow-hidden rounded-md opacity-55 outline-ring transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=true]:opacity-100 aria-[current=true]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--foreground)]"><img src={entry.thumb ?? entry.src} alt="" draggable={false} className="size-full object-cover" /></button>)}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type GalleryProps = Omit<React.ComponentProps<"ul">, "children"> & { images: LightboxImage[]; labels?: LightboxProps["labels"]; /** Names below the pictures. */ captions?: boolean }

/** A grid of pictures that open in Lightbox. */
function Gallery({ images, labels, captions = true, className, ...props }: GalleryProps) {
  const text = { ...english, ...labels }
  const [index, setIndex] = React.useState<number | null>(null)
  return (
    <>
      <ul data-slot="gallery" className={cn("grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-x-6 gap-y-8", className)} {...props}>
        {images.map((image, position) => (
          <li key={position}>
            <button type="button" aria-label={text.open(image.title ?? image.alt)} onClick={() => setIndex(position)} className="group/picture block aspect-4/3 w-full overflow-hidden bg-muted outline-ring squircle-xl focus-visible:outline-2 focus-visible:outline-offset-2"><img src={image.thumb ?? image.src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-600 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/picture:scale-103 motion-reduce:transition-none" /></button>
            {captions && image.title ? <div className="px-1 pt-3"><p className="font-strong">{image.title}</p>{image.description ? <p className="text-sm text-muted-foreground">{image.description}</p> : null}</div> : null}
          </li>
        ))}
      </ul>
      <Lightbox images={images} index={index} onIndexChange={setIndex} labels={labels} />
    </>
  )
}

export { Gallery, Lightbox }
export type { GalleryProps, LightboxImage, LightboxProps }
