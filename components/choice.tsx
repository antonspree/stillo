"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive, RadioGroup as RadioPrimitive, Switch as SwitchPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

const boxStyles =
  "size-[18px] shrink-0 border-[1.5px] border-control bg-card transition-colors outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 group-hover/choice:border-foreground disabled:opacity-45"

/** Makes the whole text clickable and adds an optional second line. */
function ChoiceLabel({
  children,
  description,
  control,
  className,
}: {
  control: React.ReactNode
  children: React.ReactNode
  description?: React.ReactNode
  className?: string
}) {
  return (
    <label className={cn("group/choice flex cursor-pointer items-start gap-2.5 [&>button]:my-[3px]", className)}>
      {control}
      <span>
        {children}
        {description ? <span className="block text-sm text-subtle-foreground">{description}</span> : null}
      </span>
    </label>
  )
}

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        boxStyles,
        "grid place-items-center rounded-[5px] data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground aria-invalid:border-destructive",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="group/mark">
        <CheckIcon className="size-3.5 group-data-[state=indeterminate]/mark:hidden" />
        <MinusIcon className="hidden size-3.5 group-data-[state=indeterminate]/mark:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioPrimitive.Root>) {
  return <RadioPrimitive.Root className={cn("grid gap-3", className)} {...props} />
}

function Radio({ className, ...props }: React.ComponentProps<typeof RadioPrimitive.Item>) {
  return (
    <RadioPrimitive.Item
      className={cn(boxStyles, "rounded-full data-[state=checked]:border-[5.5px] data-[state=checked]:border-primary", className)}
      {...props}
    />
  )
}

/** Takes effect immediately. In forms with a save button use Checkbox. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "h-6 w-10 shrink-0 rounded-full bg-control p-[3px] transition-colors outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-45 data-[state=checked]:bg-primary dark:data-[state=checked]:bg-success",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-[18px] rounded-full bg-white shadow-raised transition-transform data-[state=checked]:translate-x-4" />
    </SwitchPrimitive.Root>
  )
}

export { Checkbox, RadioGroup, Radio, Switch, ChoiceLabel }
