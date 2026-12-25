"use client"

import * as React from "react"

import { cn } from "./cn"

/**
 * The bright tile behind the current link. Put it first inside a relative container:
 * it finds the element with aria-current="page" and glides there, also with a router.
 */
function Glide({ mark = "bottom", className }: { mark?: "bottom" | "left"; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    const tile = ref.current!
    const box = tile.parentElement!
    let placed = false
    const settle = () => {
      const target = box.querySelector<HTMLElement>("[aria-current=page]")
      tile.style.opacity = target ? "1" : "0"
      if (!target) { placed = false; return }
      const from = box.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      const zoom = from.width / box.offsetWidth || 1
      if (!placed) tile.style.transitionDuration = "0s"
      tile.style.width = `${to.width / zoom}px`
      tile.style.height = `${to.height / zoom}px`
      tile.style.transform = `translate(${(to.left - from.left) / zoom + box.scrollLeft}px, ${(to.top - from.top) / zoom + box.scrollTop}px)`
      if (!placed) { placed = true; void tile.offsetWidth; tile.style.transitionDuration = "" }
    }
    settle()
    const changes = new MutationObserver(settle)
    changes.observe(box, { subtree: true, childList: true, attributeFilter: ["aria-current"] })
    const sizes = new ResizeObserver(() => { tile.style.transitionDuration = "0s"; settle(); void tile.offsetWidth; tile.style.transitionDuration = "" })
    sizes.observe(box)
    return () => { changes.disconnect(); sizes.disconnect() }
  }, [])
  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="glide"
      className={cn(
        "pointer-events-none absolute top-0 left-0 rounded-[12px] bg-card opacity-0 shadow-[var(--elevation-raised),0_0_0_1px_var(--border)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1.02)] [corner-shape:squircle] motion-reduce:transition-none",
        "after:absolute after:rounded-full after:bg-brand",
        mark === "left" ? "after:top-1/2 after:-left-1.5 after:-mt-[7px] after:h-3.5 after:w-[3px]" : "after:-bottom-[7px] after:left-1/2 after:-ml-[7px] after:h-[3px] after:w-3.5",
        className
      )}
    />
  )
}

export { Glide }
