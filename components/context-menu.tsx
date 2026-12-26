"use client"

import * as React from "react"
import { ContextMenu as Primitive } from "radix-ui"
import { CheckIcon, ChevronRightIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { MenuItemText, menuItemStyles, menuLabelStyles, MenuShortcut, menuSurfaceStyles } from "./menu"

const ContextMenu = Primitive.Root
const ContextMenuTrigger = Primitive.Trigger
const ContextMenuGroup = Primitive.Group
const ContextMenuRadioGroup = Primitive.RadioGroup
const ContextMenuSub = Primitive.Sub

/** Opens where someone right clicks, or presses and holds on a phone. */
function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content collisionPadding={8} className={cn(menuSurfaceStyles, "max-h-(--radix-context-menu-content-available-height) min-w-56 overflow-y-auto", className)} {...props} />
    </Primitive.Portal>
  )
}

type ContextMenuItemProps = React.ComponentProps<typeof Primitive.Item> & {
  icon?: React.ReactNode
  /** Second line. Only use it when the label alone is unclear. */
  description?: React.ReactNode
  destructive?: boolean
  /** The keys that do the same, for example "⌘ D". Shown only, the item does not listen for them. */
  shortcut?: React.ReactNode
}

function ContextMenuItem({ className, icon, description, destructive, shortcut, children, ...props }: ContextMenuItemProps) {
  return (
    <Primitive.Item className={cn(menuItemStyles, destructive && "text-destructive data-[highlighted]:bg-destructive-subtle [&_svg]:text-destructive", className)} {...props}>
      {icon}
      <MenuItemText description={description}>{children}</MenuItemText>
      {shortcut ? <MenuShortcut>{shortcut}</MenuShortcut> : null}
    </Primitive.Item>
  )
}

/** Keeps the menu open so several options can be switched in one go. */
function ContextMenuCheckboxItem({ className, children, onSelect, ...props }: React.ComponentProps<typeof Primitive.CheckboxItem>) {
  return (
    <Primitive.CheckboxItem className={cn(menuItemStyles, className)} onSelect={(event) => { event.preventDefault(); onSelect?.(event) }} {...props}>
      <MenuItemText>{children}</MenuItemText>
      <Primitive.ItemIndicator><CheckIcon className="text-foreground!" /></Primitive.ItemIndicator>
    </Primitive.CheckboxItem>
  )
}

function ContextMenuRadioItem({ className, icon, children, ...props }: React.ComponentProps<typeof Primitive.RadioItem> & { icon?: React.ReactNode }) {
  return (
    <Primitive.RadioItem className={cn(menuItemStyles, className)} {...props}>
      {icon}
      <MenuItemText>{children}</MenuItemText>
      <Primitive.ItemIndicator><CheckIcon className="text-foreground!" /></Primitive.ItemIndicator>
    </Primitive.RadioItem>
  )
}

function ContextMenuSubTrigger({ className, icon, children, ...props }: React.ComponentProps<typeof Primitive.SubTrigger> & { icon?: React.ReactNode }) {
  return (
    <Primitive.SubTrigger className={cn(menuItemStyles, "data-[state=open]:bg-accent", className)} {...props}>
      {icon}
      <MenuItemText>{children}</MenuItemText>
      <ChevronRightIcon />
    </Primitive.SubTrigger>
  )
}

function ContextMenuSubContent({ className, ...props }: React.ComponentProps<typeof Primitive.SubContent>) {
  return (
    <Primitive.Portal>
      <Primitive.SubContent sideOffset={6} alignOffset={-5} collisionPadding={8} className={cn(menuSurfaceStyles, className)} {...props} />
    </Primitive.Portal>
  )
}

function ContextMenuLabel({ className, ...props }: React.ComponentProps<typeof Primitive.Label>) {
  return <Primitive.Label className={cn(menuLabelStyles, className)} {...props} />
}

function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof Primitive.Separator>) {
  return <Primitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
}
