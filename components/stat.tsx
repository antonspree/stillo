import * as React from "react"
import { ArrowTrendingDownIcon, ArrowTrendingUpIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type StatGroupProps = React.ComponentProps<"dl"> & {
  /** cards puts each number in its own frame, joined puts all in one, plain has none. */
  frame?: "cards" | "joined" | "plain"
  /** Smallest width of one number. The rest wraps by itself. */
  min?: number
}

/** Two to four numbers people act on. */
function StatGroup({ frame = "cards", min = 184, className, style, ...props }: StatGroupProps) {
  return (
    <dl
      data-slot="stat-group"
      data-frame={frame}
      className={cn(
        "group/stats grid grid-cols-[repeat(auto-fit,minmax(min(100%,var(--stat-min)),1fr))]",
        frame === "cards" && "gap-3",
        frame === "joined" && "gap-px overflow-hidden border border-border bg-card squircle-lg",
        frame === "plain" && "gap-6",
        className
      )}
      style={{ "--stat-min": `${min}px`, ...style } as React.CSSProperties}
      {...props}
    />
  )
}

type StatChangeProps = React.ComponentProps<"span"> & {
  /** Less is better, for example late payments. */
  invert?: boolean
  badge?: boolean
  children: string
}

/** "+12%" turns green, "-3%" red, everything else stays quiet. */
function StatChange({ invert, badge, className, children, ...props }: StatChangeProps) {
  const way = /^\s*\+/.test(children) ? 1 : /^\s*[-−–]/.test(children) ? -1 : 0
  const good = way * (invert ? -1 : 1)
  const Icon = way > 0 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon
  return (
    <span
      data-slot="stat-change"
      className={cn(
        "inline-flex items-center gap-1 text-caption font-strong whitespace-nowrap tabular-nums [&_svg]:size-3.5",
        good > 0 ? "text-success" : good < 0 ? "text-destructive" : "text-subtle-foreground",
        badge && ["h-[22px] rounded-full px-2", good > 0 ? "bg-success-subtle" : good < 0 ? "bg-destructive-subtle" : "bg-muted"],
        className
      )}
      {...props}
    >
      {way ? <Icon aria-hidden /> : null}
      {children}
    </span>
  )
}

type StatProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: React.ReactNode
  /** Small text after the value: "of 10,000" or "from 115,769". */
  note?: React.ReactNode
  /** "+12.5%" or "-3%". */
  change?: string
  /** Less is better, for example late payments. */
  invert?: boolean
  /** Where the change stands: next to the label or next to the value. */
  changeAt?: "label" | "value"
  /** A tinted pill instead of plain colored text. */
  changeBadge?: boolean
  /** In front of the label and value: a ProgressRing or an icon. */
  icon?: React.ReactNode
  /** Right of the label, for example a Badge with a state. */
  status?: React.ReactNode
  /** Separated at the bottom: a link or a small Button. */
  footer?: React.ReactNode
  /** Below the value: Progress, ProgressParts or a Sparkline. */
  children?: React.ReactNode
}

function Stat({ label, value, note, change, invert, changeAt = "value", changeBadge, icon, status, footer, className, children, ...props }: StatProps) {
  const delta = change ? <StatChange invert={invert} badge={changeBadge}>{change}</StatChange> : null
  return (
    <div
      data-slot="stat"
      className={cn(
        "flex min-w-0 flex-col bg-card text-card-foreground group-data-[frame=joined]/stats:shadow-[1px_0_0_var(--border),0_1px_0_var(--border)] group-data-[frame=plain]/stats:bg-transparent",
        "group-data-[frame=cards]/stats:overflow-hidden group-data-[frame=cards]/stats:border group-data-[frame=cards]/stats:border-border group-data-[frame=cards]/stats:squircle-lg",
        className
      )}
      {...props}
    >
      <div className="flex flex-1 items-center gap-4 p-4 group-data-[frame=plain]/stats:p-0">
        {icon}
        <div className="min-w-0 flex-1 self-start">
          <dt className="flex min-h-[22px] items-center justify-between gap-2 text-sm text-subtle-foreground">
            <span className="truncate">{label}</span>
            {status ?? (changeAt === "label" ? delta : null)}
          </dt>
          <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[26px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">{value}</span>
            {note ? <span className="text-sm text-subtle-foreground tabular-nums">{note}</span> : null}
            {changeAt === "value" || status ? delta : null}
          </dd>
          {children ? <dd className="mt-3">{children}</dd> : null}
        </div>
      </div>
      {footer ? <dd className="border-t border-border px-4 py-2.5 text-sm group-data-[frame=plain]/stats:mt-3 group-data-[frame=plain]/stats:px-0">{footer}</dd> : null}
    </div>
  )
}

export { Stat, StatChange, StatGroup, type StatProps }
