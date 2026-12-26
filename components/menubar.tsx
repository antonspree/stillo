"use client"

import * as React from "react"
import { Menubar as Primitive } from "radix-ui"
import { CheckIcon, ChevronRightIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { MenuItemText, menuItemStyles, menuLabelStyles, MenuShortcut, menuSurfaceStyles } from "./menu"

const MenubarMenu = Primitive.Menu
const MenubarGroup = Primitive.Group
const MenubarRadioGroup = Primitive.RadioGroup
const MenubarSub = Primitive.Sub

/** The menus of an editor, side by side. With one open, pointing at the next one switches. */
function Menubar({ className, ...props }: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root data-slot="menubar" className={cn("flex items-center gap-0.5 overflow-x-auto p-1 [scrollbar-width:none]", className)} {...props} />
}

function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger
      className={cn("h-[30px] shrink-0 rounded-sm px-[11px] text-sm font-strong text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 data-[state=open]:bg-accent data-[state=open]:text-foreground", className)}
      {...props}
    />
  )
}

function MenubarContent({ className, align = "start", ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      {/* No closing animation: the old menu would take the focus from the next one. */}
      <Primitive.Content align={align} sideOffset={6} collisionPadding={8} className={cn(menuSurfaceStyles, "data-[state=closed]:animate-none max-h-(--radix-menubar-content-available-height) min-w-56 overflow-y-auto", className)} {...props} />
    </Primitive.Portal>
  )
}

type MenubarItemProps = React.ComponentProps<typeof Primitive.Item> & {
  icon?: React.ReactNode
  /** Second line. Only use it when the label alone is unclear. */
  description?: React.ReactNode
  destructive?: boolean
  /** The keys that do the same, for example "⌘ D". Shown only, the item does not listen for them. */
  shortcut?: React.ReactNode
}

function MenubarItem({ className, icon, description, destructive, shortcut, children, ...props }: MenubarItemProps) {
  return (
    <Primitive.Item className={cn(menuItemStyles, destructive && "text-destructive data-[highlighted]:bg-destructive-subtle [&_svg]:text-destructive", className)} {...props}>
      {icon}
      <MenuItemText description={description}>{children}</MenuItemText>
      {shortcut ? <MenuShortcut>{shortcut}</MenuShortcut> : null}
    </Primitive.Item>
  )
}

/** Keeps the menu open so several options can be switched in one go. */
function MenubarCheckboxItem({ className, children, onSelect, ...props }: React.ComponentProps<typeof Primitive.CheckboxItem>) {
  return (
    <Primitive.CheckboxItem className={cn(menuItemStyles, className)} onSelect={(event) => { event.preventDefault(); onSelect?.(event) }} {...props}>
      <MenuItemText>{children}</MenuItemText>
      <Primitive.ItemIndicator><CheckIcon className="text-foreground!" /></Primitive.ItemIndicator>
    </Primitive.CheckboxItem>
  )
}

function MenubarRadioItem({ className, icon, children, ...props }: React.ComponentProps<typeof Primitive.RadioItem> & { icon?: React.ReactNode }) {
  return (
    <Primitive.RadioItem className={cn(menuItemStyles, className)} {...props}>
      {icon}
      <MenuItemText>{children}</MenuItemText>
      <Primitive.ItemIndicator><CheckIcon className="text-foreground!" /></Primitive.ItemIndicator>
    </Primitive.RadioItem>
  )
}

function MenubarSubTrigger({ className, icon, children, ...props }: React.ComponentProps<typeof Primitive.SubTrigger> & { icon?: React.ReactNode }) {
  return (
    <Primitive.SubTrigger className={cn(menuItemStyles, "data-[state=open]:bg-accent", className)} {...props}>
      {icon}
      <MenuItemText>{children}</MenuItemText>
      <ChevronRightIcon />
    </Primitive.SubTrigger>
  )
}

function MenubarSubContent({ className, ...props }: React.ComponentProps<typeof Primitive.SubContent>) {
  return (
    <Primitive.Portal>
      <Primitive.SubContent sideOffset={6} alignOffset={-5} collisionPadding={8} className={cn(menuSurfaceStyles, className)} {...props} />
    </Primitive.Portal>
  )
}

function MenubarLabel({ className, ...props }: React.ComponentProps<typeof Primitive.Label>) {
  return <Primitive.Label className={cn(menuLabelStyles, className)} {...props} />
}

function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof Primitive.Separator>) {
  return <Primitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarLabel,
  MenubarSeparator,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
