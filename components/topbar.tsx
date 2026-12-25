import * as React from "react"

import { cn } from "./cn"
import { Glide } from "./glide"

type TopbarProps = React.ComponentProps<"header"> & {
  /** Logo and name on the left. Wrap the name in TopbarLabel so it leaves on phones. */
  brand: React.ReactNode
  /** On the right: a CommandTrigger, one Avatar. */
  actions?: React.ReactNode
}

/** Floats above the content. The areas are in the middle, on narrow windows only their icons stay. */
function Topbar({ brand, actions, className, children, "aria-label": label = "Main", ...props }: TopbarProps) {
  return (
    <header data-slot="topbar" className={cn("sticky top-0 z-40 @container px-3 pt-3", className)} {...props}>
      <div className="group/topbar grid h-[60px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-[24px] px-3 glass @max-[560px]:grid-cols-[auto_auto_auto] @max-[560px]:justify-between @max-[560px]:gap-1.5 @max-[560px]:px-2.5">
        <div className="flex min-w-0 items-center gap-2.5 text-base font-semibold tracking-[-0.01em]">{brand}</div>
        <nav aria-label={label} className="relative flex gap-0.5">
          <Glide />
          {children}
        </nav>
        <div className="flex items-center justify-end gap-2.5 @max-[560px]:gap-1.5 @max-[900px]:[&_[data-slot=command-trigger]]:w-9 @max-[900px]:[&_[data-slot=command-trigger-label]]:sr-only @max-[900px]:[&_kbd]:hidden [&_[data-slot=command-trigger]]:w-[168px]">{actions}</div>
      </div>
    </header>
  )
}

function TopbarLabel({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("truncate @max-[560px]:hidden", className)} {...props} />
}

type TopbarLinkProps = React.ComponentProps<"a"> & {
  /** An outline icon. */
  icon: React.ReactNode
  active?: boolean
  /** A count. */
  badge?: React.ReactNode
  /** For router links: <TopbarLink asChild icon={…}><Link to="/orders">Orders</Link></TopbarLink> */
  asChild?: boolean
}

function TopbarLink({ icon, active, badge, asChild, className, children, ...props }: TopbarLinkProps) {
  const shared = {
    ...props,
    "data-slot": "topbar-link",
    "aria-current": active ? ("page" as const) : undefined,
    className: cn(
      "relative flex h-10 items-center gap-[11px] rounded-[12px] px-3 text-[15px] leading-5 font-medium whitespace-nowrap text-muted-foreground outline-ring transition-colors [corner-shape:squircle] @max-[560px]:px-[9px]",
      "hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-[current=page]:bg-transparent aria-[current=page]:text-foreground [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:transition-[scale] active:[&>svg]:scale-90",
      className
    ),
  }
  const content = (label: React.ReactNode) => (
    <>
      {icon}
      <span className="@max-[900px]:sr-only">{label}</span>
      {badge ? <span className="grid h-[19px] min-w-[19px] place-items-center rounded-full bg-destructive px-[5px] text-[11px] leading-none font-semibold text-destructive-foreground @max-[900px]:absolute @max-[900px]:top-[3px] @max-[900px]:right-px @max-[900px]:h-4 @max-[900px]:min-w-4 @max-[900px]:px-1">{badge}</span> : null}
    </>
  )
  if (asChild) {
    const link = React.Children.only(children) as React.ReactElement<{ children?: React.ReactNode }>
    return React.cloneElement(link, shared as object, content(link.props.children))
  }
  return <a {...shared}>{content(children)}</a>
}

export { Topbar, TopbarLabel, TopbarLink }
