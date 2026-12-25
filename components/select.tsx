"use client"

import * as React from "react"
import { Select as Primitive } from "radix-ui"
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { controlStyles } from "./input"
import { menuItemStyles, menuLabelStyles, menuSurfaceStyles } from "./menu"

const Select = Primitive.Root
const SelectValue = Primitive.Value
const SelectGroup = Primitive.Group

function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger
      className={cn(
        controlStyles,
        "flex h-10 items-center justify-between gap-2 px-[13px] text-left data-[placeholder]:text-subtle-foreground data-[state=open]:border-foreground [&>span]:truncate",
        className
      )}
      {...props}
    >
      {children}
      <Primitive.Icon asChild>
        <ChevronDownIcon className="size-4 shrink-0 text-subtle-foreground" />
      </Primitive.Icon>
    </Primitive.Trigger>
  )
}

function SelectContent({ className, children, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        position="popper"
        sideOffset={4}
        className={cn(
          menuSurfaceStyles,
          "max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden",
          className
        )}
        {...props}
      >
        <Primitive.Viewport>{children}</Primitive.Viewport>
      </Primitive.Content>
    </Primitive.Portal>
  )
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item className={cn(menuItemStyles, "justify-between", className)} {...props}>
      <Primitive.ItemText>{children}</Primitive.ItemText>
      <Primitive.ItemIndicator>
        <CheckIcon className="text-foreground!" />
      </Primitive.ItemIndicator>
    </Primitive.Item>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof Primitive.Label>) {
  return <Primitive.Label className={cn(menuLabelStyles, className)} {...props} />
}

export { Select, SelectValue, SelectGroup, SelectTrigger, SelectContent, SelectItem, SelectLabel }
