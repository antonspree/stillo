"use client"

import * as React from "react"
import { DropdownMenu } from "radix-ui"
import { CheckIcon, ChevronRightIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

const menuSurfaceStyles =
  "z-50 min-w-48 rounded-md border border-border bg-popover p-1 text-sm text-popover-foreground shadow-popover backdrop-blur-lg outline-none data-[state=open]:animate-pop data-[state=closed]:animate-leave"

const menuItemStyles =
  "relative flex w-full cursor-pointer items-start gap-2.5 rounded-sm px-[9px] py-[7px] text-left text-sm select-none outline-none data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-subtle-foreground"

const menuLabelStyles = "px-[9px] pt-1.5 pb-1 text-caption text-subtle-foreground"

const Menu = DropdownMenu.Root
const MenuTrigger = DropdownMenu.Trigger
const MenuGroup = DropdownMenu.Group
const MenuRadioGroup = DropdownMenu.RadioGroup
const MenuSub = DropdownMenu.Sub

function MenuContent({ className, align = "start", ...props }: React.ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align={align}
        sideOffset={4}
        collisionPadding={8}
        className={cn(menuSurfaceStyles, "max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto", className)}
        {...props}
      />
    </DropdownMenu.Portal>
  )
}

/** The keys that do the same, at the end of an item. */
function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="menu-shortcut" className={cn("ml-auto pl-5 text-caption leading-5 whitespace-nowrap text-subtle-foreground", className)} {...props} />
}

type WithDescription = {
  /** Second line. Only use it when the label alone is unclear. */
  description?: React.ReactNode
}

function MenuItemText({ children, description }: React.PropsWithChildren<WithDescription>) {
  return (
    <span className="min-w-0 flex-1">
      {children}
      {description ? <span className="block text-caption font-normal text-subtle-foreground">{description}</span> : null}
    </span>
  )
}

type MenuItemProps = React.ComponentProps<typeof DropdownMenu.Item> &
  WithDescription & {
    icon?: React.ReactNode
    destructive?: boolean
    /** The keys that do the same, for example "⌘ D". Shown only, the item does not listen for them. */
    shortcut?: React.ReactNode
  }

function MenuItem({ className, icon, description, destructive, shortcut, children, ...props }: MenuItemProps) {
  return (
    <DropdownMenu.Item
      className={cn(
        menuItemStyles,
        destructive && "text-destructive data-[highlighted]:bg-destructive-subtle [&_svg]:text-destructive",
        className
      )}
      {...props}
    >
      {icon}
      <MenuItemText description={description}>{children}</MenuItemText>
      {shortcut ? <MenuShortcut>{shortcut}</MenuShortcut> : null}
    </DropdownMenu.Item>
  )
}

type MenuRadioItemProps = React.ComponentProps<typeof DropdownMenu.RadioItem> & WithDescription & { icon?: React.ReactNode }

function MenuRadioItem({ className, icon, description, children, ...props }: MenuRadioItemProps) {
  return (
    <DropdownMenu.RadioItem className={cn(menuItemStyles, className)} {...props}>
      {icon}
      <MenuItemText description={description}>{children}</MenuItemText>
      <DropdownMenu.ItemIndicator>
        <CheckIcon className="text-foreground!" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.RadioItem>
  )
}

/** Keeps the menu open so several options can be switched in one go. */
function MenuCheckboxItem({ className, children, onSelect, ...props }: React.ComponentProps<typeof DropdownMenu.CheckboxItem>) {
  return (
    <DropdownMenu.CheckboxItem
      className={cn(menuItemStyles, className)}
      onSelect={(event) => {
        event.preventDefault()
        onSelect?.(event)
      }}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <DropdownMenu.ItemIndicator>
        <CheckIcon className="text-foreground!" />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.CheckboxItem>
  )
}

/** Opens a second menu beside the first: <MenuSub><MenuSubTrigger>…</MenuSubTrigger><MenuSubContent>…</MenuSubContent></MenuSub> */
function MenuSubTrigger({ className, icon, children, ...props }: React.ComponentProps<typeof DropdownMenu.SubTrigger> & { icon?: React.ReactNode }) {
  return (
    <DropdownMenu.SubTrigger className={cn(menuItemStyles, "data-[state=open]:bg-accent", className)} {...props}>
      {icon}
      <MenuItemText>{children}</MenuItemText>
      <ChevronRightIcon />
    </DropdownMenu.SubTrigger>
  )
}

function MenuSubContent({ className, ...props }: React.ComponentProps<typeof DropdownMenu.SubContent>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.SubContent sideOffset={6} alignOffset={-5} collisionPadding={8} className={cn(menuSurfaceStyles, className)} {...props} />
    </DropdownMenu.Portal>
  )
}

function MenuLabel({ className, ...props }: React.ComponentProps<typeof DropdownMenu.Label>) {
  return <DropdownMenu.Label className={cn(menuLabelStyles, className)} {...props} />
}

function MenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenu.Separator>) {
  return <DropdownMenu.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

export {
  Menu,
  MenuTrigger,
  MenuGroup,
  MenuRadioGroup,
  MenuContent,
  MenuItem,
  MenuRadioItem,
  MenuCheckboxItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
  MenuItemText,
  menuSurfaceStyles,
  menuItemStyles,
  menuLabelStyles,
}
