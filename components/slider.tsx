"use client"

import * as React from "react"
import { Slider as Primitive } from "radix-ui"

import { cn } from "./cn"

type SliderProps = Omit<React.ComponentProps<typeof Primitive.Root>, "children"> & {
  /** Above the line on the left, the value is on the right. */
  label?: React.ReactNode
  /** Writes the value, for example (value) => `${value} %`. */
  format?: (value: number) => string
  /** One name per handle for screen readers, for example ["From", "To"]. */
  thumbLabels?: string[]
  /** A dot for every step. Up to about ten steps. */
  dots?: boolean
  /** Hides the value at the top right. It still shows at the handle. */
  hideValue?: boolean
}

const thumb = "group/thumb relative block size-[22px] cursor-grab rounded-full bg-white shadow-[0_1px_3px_rgba(23,25,29,0.12),0_0_0_1px_rgba(23,25,29,0.14)] outline-ring transition-[scale] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-110 active:cursor-grabbing"

/** Picks a rough value, or a range with two values. For exact numbers use Input. */
function Slider({ label, format = (value) => value.toLocaleString(), thumbLabels, dots, hideValue, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, className, ...props }: SliderProps) {
  const id = React.useId()
  const [inside, setInside] = React.useState(defaultValue ?? [min])
  const now = value ?? inside
  const count = Math.round((max - min) / step)
  const tall = props.orientation === "vertical"
  return (
    <div data-slot="slider" className={cn("grid gap-2.5", tall ? "h-48 grid-rows-[auto_1fr] justify-items-center" : "w-full", props.disabled && "opacity-45", className)}>
      {label ? (
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <span id={id} className="font-strong text-muted-foreground">{label}</span>
          {hideValue || tall ? null : <span className="text-subtle-foreground tabular-nums">{now.map(format).join(" – ")}</span>}
        </div>
      ) : null}
      <Primitive.Root
        min={min}
        max={max}
        step={step}
        value={now}
        onValueChange={(next) => { setInside(next); onValueChange?.(next) }}
        className="relative flex touch-none items-center select-none data-disabled:pointer-events-none data-[orientation=horizontal]:h-[22px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-0 data-[orientation=vertical]:w-[22px] data-[orientation=vertical]:flex-col"
        {...props}
      >
        <Primitive.Track className="relative grow cursor-pointer rounded-full bg-accent data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5">
          <Primitive.Range className="absolute rounded-full bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
          {dots && !tall && count <= 20 ? Array.from({ length: count + 1 }, (_, index) => {
            const at = min + index * step
            const inRange = at <= now[now.length - 1] && (now.length === 1 || at >= now[0])
            return <span key={index} aria-hidden className={cn("absolute top-1/2 size-[3px] -translate-1/2 rounded-full", inRange ? "bg-primary-foreground/60" : "bg-control")} style={{ left: `calc(${(index / count) * 100}% + ${11 - (index / count) * 22}px)` }} />
          }) : null}
        </Primitive.Track>
        {now.map((amount, index) => (
          <Primitive.Thumb
            key={index}
            aria-label={thumbLabels?.[index] ?? props["aria-label"]}
            aria-labelledby={label && !thumbLabels ? id : undefined}
            aria-valuetext={format(amount)}
            className={thumb}
          >
            <span aria-hidden className={cn("pointer-events-none absolute rounded-[8px] bg-primary px-[9px] py-[3px] text-caption font-strong whitespace-nowrap text-primary-foreground opacity-0 transition-[opacity,translate] duration-150 group-focus-visible/thumb:opacity-100 group-active/thumb:opacity-100 motion-reduce:transition-none", tall ? "top-1/2 left-7 -translate-y-1/2" : "bottom-7 left-1/2 -translate-x-1/2 translate-y-1 group-focus-visible/thumb:translate-y-0 group-active/thumb:translate-y-0")}>{format(amount)}</span>
          </Primitive.Thumb>
        ))}
      </Primitive.Root>
    </div>
  )
}

type SliderFieldProps = Omit<React.ComponentProps<typeof Primitive.Root>, "value" | "defaultValue" | "onValueChange" | "children" | "orientation"> & {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  format?: (value: number) => string
}

/** Label, value and slider in the size of an input, for tool panels with many values. */
function SliderField({ label, value, defaultValue, onValueChange, format = (amount) => amount.toLocaleString(), min = 0, max = 100, className, ...props }: SliderFieldProps) {
  const [inside, setInside] = React.useState(defaultValue ?? min)
  const now = value ?? inside
  return (
    <Primitive.Root
      data-slot="slider-field"
      min={min}
      max={max}
      value={[now]}
      onValueChange={([next]) => { setInside(next); onValueChange?.(next) }}
      className={cn("relative flex h-10 w-full cursor-ew-resize touch-none items-center overflow-hidden rounded-md bg-muted outline-ring select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 data-disabled:pointer-events-none data-disabled:opacity-45", className)}
      {...props}
    >
      <Primitive.Track className="absolute inset-0"><Primitive.Range className="absolute h-full bg-accent" /></Primitive.Track>
      <Primitive.Thumb aria-label={label} aria-valuetext={format(now)} className="block h-10 w-[1.5px] bg-control outline-none" />
      <span aria-hidden className="pointer-events-none absolute inset-x-3.5 flex justify-between gap-3"><span className="truncate text-muted-foreground">{label}</span><span className="font-strong tabular-nums">{format(now)}</span></span>
    </Primitive.Root>
  )
}

export { Slider, SliderField }
