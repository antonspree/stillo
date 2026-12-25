"use client"

import * as React from "react"
import { Command } from "cmdk"
import { Popover } from "radix-ui"
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { controlStyles } from "./input"
import { menuItemStyles, menuSurfaceStyles } from "./menu"

type ComboboxOption = { value: string; label: string; description?: string; disabled?: boolean }

type ComboboxProps = Omit<React.ComponentProps<"button">, "value" | "onChange"> & {
  options: ComboboxOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
}

/** A select with search. Use it from about ten options. */
function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select",
  searchPlaceholder = "Search",
  emptyText = "No match",
  className,
  ...props
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const current = options.find((option) => option.value === value)
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className={cn(
          controlStyles,
          "flex h-10 items-center justify-between gap-2 px-[13px] text-left aria-expanded:border-foreground",
          !current && "text-subtle-foreground",
          className
        )}
        {...props}
      >
        <span className="truncate">{current?.label ?? placeholder}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-subtle-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn(menuSurfaceStyles, "w-(--radix-popover-trigger-width) overflow-hidden p-0")}
        >
          <Command defaultValue={current?.label} label={searchPlaceholder}>
            <Command.Input
              placeholder={searchPlaceholder}
              className="w-full border-b border-border bg-muted px-[13px] py-2.5 text-sm outline-none placeholder:text-subtle-foreground max-sm:text-base"
            />
            <Command.List className="max-h-72 overflow-y-auto p-1">
              <Command.Empty className="px-[9px] py-[7px] text-subtle-foreground">{emptyText}</Command.Empty>
              {options.map((option) => (
                <Command.Item
                  key={option.value}
                  value={option.label}
                  keywords={option.description ? [option.description] : undefined}
                  disabled={option.disabled}
                  onSelect={() => {
                    onValueChange?.(option.value)
                    setOpen(false)
                  }}
                  className={cn(menuItemStyles, "data-[disabled=false]:pointer-events-auto data-[disabled=false]:opacity-100 data-[selected=true]:bg-accent")}
                >
                  <span className="min-w-0 flex-1">
                    {option.label}
                    {option.description ? (
                      <span className="block text-caption font-normal text-subtle-foreground">{option.description}</span>
                    ) : null}
                  </span>
                  {option.value === value ? <CheckIcon className="text-foreground!" /> : null}
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export { Combobox, type ComboboxOption, type ComboboxProps }
