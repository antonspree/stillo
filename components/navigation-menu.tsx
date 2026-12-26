"use client"

import * as React from "react"
import { NavigationMenu as Primitive } from "radix-ui"
import { ChevronDownIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type NavigationMenuProps = React.ComponentProps<typeof Primitive.Root> & {
  /** Where the panel sits below the links. */
  align?: "start" | "center" | "end"
}

/** Links with a panel each, for the top of a website. Inside an app use Topbar or Sidebar. */
function NavigationMenu({ align = "center", className, children, ...props }: NavigationMenuProps) {
  return (
    <Primitive.Root data-slot="navigation-menu" className={cn("relative z-10 flex w-fit max-w-full", className)} {...props}>
      <Primitive.List className="relative flex gap-0.5">
        {children}
        <Primitive.Indicator className="top-0 h-full bg-accent transition-[width,transform] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] squircle-md data-[state=hidden]:animate-leave data-[state=visible]:animate-fade motion-reduce:transition-none" />
      </Primitive.List>
      <div className={cn("absolute top-full flex pt-2.5", align === "center" ? "left-1/2 -translate-x-1/2" : align === "end" ? "right-0" : "left-0")}>
        <Primitive.Viewport className="relative h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) max-w-[calc(100vw-32px)] overflow-hidden bg-popover text-popover-foreground shadow-[var(--elevation-popover),0_0_0_1px_var(--border)] backdrop-blur-lg transition-[width,height] duration-300 ease-[cubic-bezier(0.2,0.9,0.25,1)] squircle-xl data-[state=closed]:animate-leave data-[state=open]:animate-pop motion-reduce:transition-none" />
      </div>
    </Primitive.Root>
  )
}

const NavigationMenuItem = Primitive.Item

const linkStyles = "relative z-10 inline-flex h-9 items-center gap-[5px] rounded-md px-[13px] text-[15px] leading-5 font-medium whitespace-nowrap text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 data-[state=open]:text-foreground data-active:text-foreground"

function NavigationMenuTrigger({ className, children, ...props }: React.ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger className={cn("group/nav", linkStyles, className)} {...props}>
      {children}
      <ChevronDownIcon aria-hidden className="size-4 text-subtle-foreground transition-transform group-data-[state=open]/nav:rotate-180" />
    </Primitive.Trigger>
  )
}

/** The panel. columns lays the links out side by side from 640px up. */
function NavigationMenuContent({ columns = 1, className, children, ...props }: React.ComponentProps<typeof Primitive.Content> & { columns?: 1 | 2 | 3 }) {
  return (
    <Primitive.Content className="absolute top-0 left-0 data-[motion^=from]:animate-fade data-[motion^=to]:animate-leave" {...props}>
      <ul className={cn("grid w-[330px] max-w-[calc(100vw-32px)] gap-0.5 p-2", columns === 2 && "sm:w-[580px] sm:grid-cols-2", columns === 3 && "sm:w-[620px] sm:grid-cols-3 md:w-[760px]", className)}>{children}</ul>
    </Primitive.Content>
  )
}

/** A link next to the triggers that has no panel. active marks the current page. */
function NavigationMenuLink({ className, ...props }: React.ComponentProps<typeof Primitive.Link>) {
  return <Primitive.Link className={cn(linkStyles, className)} {...props} />
}

type NavigationMenuEntryProps = Omit<React.ComponentProps<typeof Primitive.Link>, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** A solid 16px icon. */
  icon?: React.ReactNode
}

/** One link inside a panel. For a router: <NavigationMenuEntry asChild title="Orders"><Link to="/orders" /></NavigationMenuEntry> */
function NavigationMenuEntry({ title, description, icon, asChild, className, children, ...props }: NavigationMenuEntryProps) {
  const content = (
    <>
      {icon ? <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
      <span className="min-w-0">
        <span className="block font-strong">{title}</span>
        {description ? <span className="block text-sm text-subtle-foreground">{description}</span> : null}
      </span>
    </>
  )
  return (
    <li>
      <Primitive.Link asChild={asChild} className={cn("flex gap-[13px] p-3 outline-ring transition-colors squircle-lg hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2", className)} {...props}>
        {asChild ? React.cloneElement(children as React.ReactElement, undefined, content) : content}
      </Primitive.Link>
    </li>
  )
}

export { NavigationMenu, NavigationMenuContent, NavigationMenuEntry, NavigationMenuItem, NavigationMenuLink, NavigationMenuTrigger }
