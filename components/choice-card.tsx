"use client"

import * as React from "react"
import { RadioGroup } from "radix-ui"
import { CheckIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

/** Lays out ChoiceCards side by side, or below each other with stack. */
function ChoiceCards({ stack, min = 180, className, style, ...props }: React.ComponentProps<typeof RadioGroup.Root> & { stack?: boolean; min?: number }) {
  return (
    <RadioGroup.Root
      data-slot="choice-cards"
      className={cn("grid gap-3", !stack && "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--choice-min)),1fr))]", className)}
      style={{ "--choice-min": `${min}px`, ...style } as React.CSSProperties}
      {...props}
    />
  )
}

type ChoiceCardProps = Omit<React.ComponentProps<typeof RadioGroup.Item>, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  /** Next to the title, for example a Badge "Recommended". */
  badge?: React.ReactNode
  /** What the choice contains. Shown with check marks. */
  features?: React.ReactNode[]
  /** Set apart at the bottom, for example the price. */
  footer?: React.ReactNode
}

/** One of a few choices that need more than a word, for example a plan. */
function ChoiceCard({ title, description, icon, badge, features, footer, className, ...props }: ChoiceCardProps) {
  return (
    <RadioGroup.Item
      data-slot="choice-card"
      className={cn(
        "group/card flex min-w-0 flex-col border border-border bg-card text-left text-card-foreground outline-ring transition-[border-color,box-shadow] squircle-lg hover:border-control focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45",
        "data-[state=checked]:border-foreground data-[state=checked]:shadow-[inset_0_0_0_1px_var(--foreground)]",
        className
      )}
      {...props}
    >
      <span className="flex w-full flex-1 items-start gap-3 p-4">
        {icon ? <span className="mt-0.5 text-subtle-foreground [&_svg]:size-5">{icon}</span> : null}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-strong">{title}{badge}</span>
          {description ? <span className="mt-0.5 block text-sm text-subtle-foreground">{description}</span> : null}
          {features?.length ? <span className="mt-3 grid gap-1.5 text-sm text-muted-foreground">{features.map((feature, index) => <span key={index} className="flex gap-2"><CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-subtle-foreground" /><span>{feature}</span></span>)}</span> : null}
        </span>
        <span aria-hidden className="mt-0.5 size-[18px] shrink-0 rounded-full border-[1.5px] border-control bg-card transition-[border] group-data-[state=checked]/card:border-[5.5px] group-data-[state=checked]/card:border-primary" />
      </span>
      {footer ? <span className="w-full border-t border-border px-4 py-3 text-sm">{footer}</span> : null}
    </RadioGroup.Item>
  )
}

export { ChoiceCard, ChoiceCards, type ChoiceCardProps }
