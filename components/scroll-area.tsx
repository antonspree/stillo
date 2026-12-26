"use client"

import * as React from "react"
import { ScrollArea as Primitive } from "radix-ui"

import { cn } from "./cn"

type ScrollAreaProps = React.ComponentProps<typeof Primitive.Root> & {
  orientation?: "vertical" | "horizontal"
  /** Read out by screen readers, for example "Customers". */
  label?: string
  /** Fades the content where it goes on. */
  fade?: boolean
  viewportClassName?: string
}

const depth = 40

/** A part of the page that scrolls on its own. Give it a height, or a width when horizontal. */
function ScrollArea({ orientation = "vertical", label, fade = true, type = "auto", viewportClassName, className, children, ...props }: ScrollAreaProps) {
  const view = React.useRef<HTMLDivElement>(null)
  const tall = orientation === "vertical"

  const shade = React.useCallback(() => {
    const box = view.current
    if (!box) return
    const before = tall ? box.scrollTop : Math.abs(box.scrollLeft)
    const after = (tall ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth) - before
    box.style.setProperty("--before", `${Math.min(depth, Math.max(0, before))}px`)
    box.style.setProperty("--after", `${Math.min(depth, Math.max(0, after))}px`)
  }, [tall])
  React.useEffect(() => {
    const box = view.current!
    const watch = new ResizeObserver(shade)
    watch.observe(box)
    if (box.firstElementChild) watch.observe(box.firstElementChild)
    return () => watch.disconnect()
  }, [shade])

  return (
    <Primitive.Root data-slot="scroll-area" type={type} className={cn("relative flex min-h-0 min-w-0 overflow-hidden", className)} {...props}>
      <Primitive.Viewport
        ref={view}
        role={label ? "group" : undefined}
        aria-label={label}
        tabIndex={0}
        onScroll={shade}
        className={cn(
          "min-h-0 w-full flex-1 overscroll-contain rounded-[inherit] outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2",
          tall ? "[&>div]:block!" : "[&>div]:w-max!",
          fade && (tall ? "[mask-image:linear-gradient(to_bottom,transparent,black_var(--before,0px),black_calc(100%-var(--after,0px)),transparent)]" : "[mask-image:linear-gradient(to_right,transparent,black_var(--before,0px),black_calc(100%-var(--after,0px)),transparent)]"),
          viewportClassName
        )}
      >
        {children}
      </Primitive.Viewport>
      <Primitive.Scrollbar orientation={orientation} className={cn("group/bar flex touch-none p-[3px] transition-opacity select-none data-[state=hidden]:opacity-0", tall ? "w-3 py-1.5" : "h-3 flex-col px-1.5")}>
        <Primitive.Thumb className={cn("relative rounded-full bg-input transition-colors before:absolute before:-inset-1 group-hover/bar:bg-control active:bg-control", tall ? "ml-auto w-[5px]!" : "mt-auto h-[5px]!")} />
      </Primitive.Scrollbar>
    </Primitive.Root>
  )
}

export { ScrollArea }
