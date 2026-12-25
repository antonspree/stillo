"use client"

import * as React from "react"
import { Command as Primitive } from "cmdk"
import { Dialog } from "radix-ui"
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { MagnifyingGlassIcon as MagnifyingGlassSmall } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { overlayStyles } from "./dialog"

function Command({ className, ...props }: React.ComponentProps<typeof Primitive>) {
  return <Primitive data-slot="command" className={cn("flex size-full flex-col overflow-hidden", className)} {...props} />
}

type CommandDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Read out when the search opens. */
  title?: string
  /** Opens with ⌘K or Ctrl K. */
  shortcut?: boolean
  className?: string
  children: React.ReactNode
} & Pick<React.ComponentProps<typeof Primitive>, "shouldFilter" | "filter" | "loop" | "value" | "onValueChange">

function CommandDialog({ open, onOpenChange, title = "Search", shortcut = true, className, children, ...command }: CommandDialogProps) {
  React.useEffect(() => {
    if (!shortcut) return
    const press = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return
      event.preventDefault()
      onOpenChange(!open)
    }
    document.addEventListener("keydown", press)
    return () => document.removeEventListener("keydown", press)
  }, [shortcut, open, onOpenChange])
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlayStyles} />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed top-[12vh] left-1/2 z-50 w-[calc(100%-32px)] max-w-dialog -translate-x-1/2 overflow-hidden rounded-[20px] bg-popover shadow-[var(--elevation-dialog),0_0_0_1px_var(--border)] outline-none backdrop-blur-lg [corner-shape:squircle] data-[state=closed]:animate-leave data-[state=open]:animate-rise",
            className
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Command label={title} {...command}>{children}</Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** end sits on the right, for example a Kbd with "Esc" or a button. */
function CommandInput({ className, end, ...props }: React.ComponentProps<typeof Primitive.Input> & { end?: React.ReactNode }) {
  return (
    <label className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-[18px] text-subtle-foreground">
      <MagnifyingGlassIcon className="size-5 shrink-0" />
      <Primitive.Input data-slot="command-input" className={cn("min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-subtle-foreground", className)} {...props} />
      {end}
    </label>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof Primitive.List>) {
  return <Primitive.List data-slot="command-list" className={cn("max-h-[min(360px,60vh)] scroll-py-1.5 overflow-y-auto p-1.5 outline-none", className)} {...props} />
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof Primitive.Empty>) {
  return <Primitive.Empty data-slot="command-empty" className={cn("px-3 py-5 text-sm text-muted-foreground", className)} {...props} />
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof Primitive.Group>) {
  return <Primitive.Group data-slot="command-group" className={cn("[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:text-subtle-foreground", className)} {...props} />
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      data-slot="command-item"
      className={cn("flex min-h-10 cursor-pointer items-center gap-3 rounded-[8px] px-3 text-[15px] outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-45 data-[selected=true]:bg-accent [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-subtle-foreground data-[selected=true]:[&_svg]:text-foreground", className)}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof Primitive.Separator>) {
  return <Primitive.Separator data-slot="command-separator" className={cn("mx-3 my-1.5 h-px bg-border", className)} {...props} />
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="command-shortcut" className={cn("ml-auto font-sans text-xs font-medium text-subtle-foreground", className)} {...props} />
}

/** Title and second line of a CommandItem. Marks what people searched for. */
function CommandText({ description, query, children }: { children: string; description?: string; query?: string }) {
  const mark = (text: string) => {
    const word = query?.trim()
    const at = word ? text.toLowerCase().indexOf(word.toLowerCase()) : -1
    return at < 0 || !word ? text : <>{text.slice(0, at)}<mark className="rounded-[3px] bg-brand-subtle text-brand">{text.slice(at, at + word.length)}</mark>{text.slice(at + word.length)}</>
  }
  return (
    <span className="min-w-0 flex-1 py-1.5">
      <span className="block truncate">{mark(children)}</span>
      {description ? <span className="block truncate text-sm text-subtle-foreground">{mark(description)}</span> : null}
    </span>
  )
}

/** Narrows the results to one kind. */
function CommandFilters({ options, value, onValueChange, label = "Show", className }: { options: { value: string; label: string }[]; value: string; onValueChange: (value: string) => void; label?: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex shrink-0 gap-1 overflow-x-auto border-b border-border px-3 py-2 [scrollbar-width:none]", className)}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onMouseDown={(event) => event.preventDefault()} onClick={() => onValueChange(option.value)} className="h-7 shrink-0 rounded-full px-2.5 text-sm font-strong text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-pressed:bg-accent aria-pressed:text-foreground">{option.label}</button>
      ))}
    </div>
  )
}

/** A quiet line below the results, for example with the keys that work here. */
function CommandFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="command-footer" className={cn("flex h-11 shrink-0 items-center gap-4 border-t border-border bg-muted px-4 text-caption text-subtle-foreground [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5", className)} {...props} />
}

const noStore = () => () => {}

/** The quiet search field for a Sidebar or a Topbar. It opens a CommandDialog. */
function CommandTrigger({ className, children = "Search", ...props }: React.ComponentProps<"button">) {
  const keys = React.useSyncExternalStore(noStore, () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"), () => "⌘K")
  return (
    <button
      type="button"
      data-slot="command-trigger"
      aria-label={typeof children === "string" ? children : undefined}
      className={cn("flex h-9 items-center gap-[9px] overflow-hidden rounded-[11px] bg-muted px-2.5 text-sm whitespace-nowrap text-subtle-foreground outline-ring transition-colors [corner-shape:squircle] hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 [&>kbd]:transition-opacity [&>span]:transition-opacity group-data-[state-sidebar=collapsed]/sidebar:[&>kbd]:opacity-0 group-data-[state-sidebar=collapsed]/sidebar:[&>span]:opacity-0", className)}
      {...props}
    >
      <MagnifyingGlassSmall className="size-4 shrink-0" />
      <span data-slot="command-trigger-label">{children}</span>
      <kbd className="ml-auto font-sans text-xs font-medium">{keys}</kbd>
    </button>
  )
}

export { Command, CommandDialog, CommandEmpty, CommandFilters, CommandFooter, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut, CommandText, CommandTrigger }
