"use client"

import * as React from "react"

import { cn } from "./cn"

type InputOTPProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "maxLength" | "type"> & {
  length?: number
  value?: string
  onValueChange?: (value: string) => void
  /** Runs once every place is filled. Check the code here, nobody needs a button for it. */
  onComplete?: (value: string) => void
  /** A gap after this many places. false shows none. */
  split?: number | false
  /** Also takes letters, for example for recovery codes. */
  letters?: boolean
  /** The code was right. For a wrong one put error on Field. */
  success?: boolean
}

/** A code from a mail, a text message or an app. Paste and autofill work. */
function InputOTP({ length = 6, value: outside, onValueChange, onComplete, split = length > 4 ? length / 2 : false, letters, success, className, disabled, onFocus, onBlur, ...props }: InputOTPProps) {
  const [inside, setInside] = React.useState("")
  const [focus, setFocus] = React.useState(false)
  const [all, setAll] = React.useState(false)
  const value = outside ?? inside
  const wrong = props["aria-invalid"] === true || props["aria-invalid"] === "true"

  // Typing always goes on at the end, only selecting everything is kept.
  const settle = (field: HTMLInputElement) => {
    const end = field.value.length
    const whole = end > 0 && field.selectionStart === 0 && field.selectionEnd === end
    setAll(whole)
    if (!whole && field.selectionStart !== end) field.setSelectionRange(end, end)
  }

  return (
    <span data-slot="input-otp" className={cn("relative flex w-fit max-w-full gap-1.5", disabled && "opacity-45", className)}>
      <input
        aria-label={props.id ? undefined : "Code"}
        {...props}
        type="text"
        inputMode={letters ? "text" : "numeric"}
        autoComplete="one-time-code"
        autoCapitalize={letters ? "characters" : undefined}
        spellCheck={false}
        maxLength={length + 8}
        disabled={disabled}
        value={value}
        onFocus={(event) => { setFocus(true); settle(event.currentTarget); onFocus?.(event) }}
        onBlur={(event) => { setFocus(false); onBlur?.(event) }}
        onSelect={(event) => settle(event.currentTarget)}
        onChange={(event) => {
          const next = event.target.value.replace(letters ? /[^\p{L}\d]/gu : /\D/g, "").toUpperCase().slice(0, length)
          setInside(next)
          onValueChange?.(next)
          if (next.length === length && next !== value) onComplete?.(next)
        }}
        className="absolute inset-0 z-10 w-full cursor-text bg-transparent text-transparent opacity-0 disabled:cursor-not-allowed"
      />
      {Array.from({ length }, (_, index) => {
        const current = focus && !all && index === Math.min(value.length, length - 1)
        return (
          <span
            key={index}
            aria-hidden
            className={cn(
              "relative grid h-[54px] w-[46px] min-w-0 shrink place-items-center rounded-md bg-card text-[22px] leading-none font-semibold tabular-nums shadow-[inset_0_0_0_1px_var(--input)] transition-shadow",
              split && index > 0 && index % split === 0 && "ml-2",
              all && focus && value[index] && "bg-brand-subtle",
              current && "shadow-[inset_0_0_0_1.5px_var(--foreground)]",
              success && "shadow-[inset_0_0_0_1px_var(--success)]",
              wrong && "shadow-[inset_0_0_0_1px_var(--destructive)]",
              wrong && current && "shadow-[inset_0_0_0_1.5px_var(--destructive)]"
            )}
          >
            {value[index]}
            {current && !value[index] ? <span className="absolute h-[22px] w-[1.5px] animate-caret bg-foreground" /> : null}
          </span>
        )
      })}
    </span>
  )
}

export { InputOTP, type InputOTPProps }
