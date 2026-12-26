"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { ChevronRightIcon, EllipsisHorizontalIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { Menu, MenuContent, MenuTrigger } from "./menu"

/** Where a page sits. Puts the arrows between its children by itself. */
function Breadcrumb({ className, children, "aria-label": label = "Breadcrumb", ...props }: React.ComponentProps<"nav">) {
  return (
    <nav data-slot="breadcrumb" aria-label={label} className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-1 text-[15px] leading-5 text-subtle-foreground">
        {React.Children.toArray(children).map((child, index) => (
          <li key={index} className="flex min-w-0 items-center gap-1">
            {index ? <ChevronRightIcon aria-hidden className="size-4 shrink-0 opacity-70" /> : null}
            {child}
          </li>
        ))}
      </ol>
    </nav>
  )
}

const partStyles = "inline-flex h-7 min-w-0 items-center rounded-sm px-[7px] outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2"

function BreadcrumbLink({ asChild, className, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return <Comp className={cn(partStyles, "whitespace-nowrap", className)} {...props} />
}

/** The current page. Not a link. */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return <span aria-current="page" className={cn("truncate px-[7px] font-strong text-foreground", className)} {...props} />
}

/** Holds the levels in between as MenuItems when there are more than four. */
function BreadcrumbMore({ label = "More levels", children, className, ...props }: React.ComponentProps<typeof MenuContent> & { label?: string }) {
  return (
    <Menu>
      <MenuTrigger aria-label={label} className={cn(partStyles, "aria-expanded:bg-accent aria-expanded:text-foreground")}><EllipsisHorizontalIcon className="size-4" /></MenuTrigger>
      <MenuContent sideOffset={6} className={className} {...props}>{children}</MenuContent>
    </Menu>
  )
}

export { Breadcrumb, BreadcrumbLink, BreadcrumbMore, BreadcrumbPage }
