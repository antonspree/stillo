import * as React from "react"
import { Slot } from "radix-ui"
import { ArrowUpRightIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

/** Lays out Tiles. min is the smallest width of one. */
function TileGrid({ min = 220, joined, className, style, ...props }: React.ComponentProps<"ul"> & { min?: number; joined?: boolean }) {
  return (
    <ul
      data-slot="tile-grid"
      data-joined={joined || undefined}
      className={cn("group/tiles grid grid-cols-[repeat(auto-fill,minmax(min(100%,var(--tile-min)),1fr))] gap-3 data-joined:gap-px data-joined:overflow-hidden data-joined:border data-joined:border-border data-joined:bg-card data-joined:squircle-lg", className)}
      style={{ "--tile-min": `${min}px`, ...style } as React.CSSProperties}
      {...props}
    />
  )
}

type TileProps = Omit<React.ComponentProps<"li">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** An outline icon or up to two letters on a tinted ground. */
  icon?: React.ReactNode
  /** Instead of icon: an Avatar or a picture, shown as it is. */
  media?: React.ReactNode
  /** Color behind the icon. */
  tone?: "neutral" | "brand" | "success" | "warning" | "destructive"
  /** Makes the whole tile a link. */
  href?: string
  /** Makes the whole tile open something of a router: link={<Link to="/team" />} */
  link?: React.ReactElement
  /** On the right, for example a Menu. It stays clickable next to the link. */
  action?: React.ReactNode
  /** row puts media on the left, stack puts it on top. */
  layout?: "row" | "stack"
}

const tones = { neutral: "bg-muted text-muted-foreground", brand: "bg-brand-subtle text-brand", success: "bg-success-subtle text-success", warning: "bg-warning-subtle text-warning", destructive: "bg-destructive-subtle text-destructive" }

/** One entry point in a grid: a person, a collection, a help topic. */
function Tile({ title, description, icon, media, tone = "neutral", href, link, action, layout = "row", className, ...props }: TileProps) {
  const goes = href !== undefined || link
  const cover = "outline-none after:absolute after:inset-0 after:outline-ring focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 after:rounded-[inherit]"
  return (
    <li
      data-slot="tile"
      className={cn(
        "group/tile relative flex min-w-0 gap-3 border border-border bg-card p-4 text-card-foreground transition-[border-color,box-shadow,background-color] squircle-lg group-data-joined/tiles:rounded-none group-data-joined/tiles:border-0 group-data-joined/tiles:shadow-[1px_0_0_var(--border),0_1px_0_var(--border)]",
        layout === "row" ? "items-center" : "flex-col p-5",
        goes && "hover:border-control hover:shadow-hover group-data-joined/tiles:hover:bg-[linear-gradient(var(--muted),var(--muted))] group-data-joined/tiles:hover:shadow-[1px_0_0_var(--border),0_1px_0_var(--border)]",
        className
      )}
      {...props}
    >
      {media ?? (icon ? <span className={cn("grid size-10 shrink-0 place-items-center text-sm font-strong squircle-md [&_svg]:size-5", tones[tone])}>{icon}</span> : null)}
      <div className="min-w-0 flex-1">
        <h3 className={cn("font-strong", layout === "row" && "truncate")}>
          {link ? <Slot.Root className={cover}>{React.cloneElement(link, undefined, title)}</Slot.Root> : href !== undefined ? <a href={href} className={cover}>{title}</a> : title}
        </h3>
        {description ? <p className={cn("text-sm text-subtle-foreground", layout === "row" ? "truncate" : "mt-1")}>{description}</p> : null}
      </div>
      {action ? <div className={cn("relative z-10 -mr-1.5", layout === "stack" && "absolute top-4 right-5")}>{action}</div> : goes && layout === "stack" ? <ArrowUpRightIcon aria-hidden className="absolute top-5 right-5 size-4 text-subtle-foreground transition-transform group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" /> : null}
    </li>
  )
}

export { Tile, TileGrid, type TileProps }
