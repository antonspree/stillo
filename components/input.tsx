"use client"

import * as React from "react"
import { CheckIcon, EyeIcon, EyeSlashIcon, Square2StackIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

const controlStyles =
  "w-full min-w-0 rounded-md border border-input bg-card text-base text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-subtle-foreground hover:border-control focus:border-foreground focus:shadow-[inset_0_0_0_1px_var(--foreground)] disabled:cursor-not-allowed disabled:border-input disabled:bg-muted disabled:text-subtle-foreground aria-invalid:border-destructive aria-invalid:focus:shadow-[inset_0_0_0_1px_var(--destructive)]"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(controlStyles, "h-10 px-[13px]", className)} {...props} />
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(controlStyles, "block min-h-20 resize-y px-[13px] py-2", className)} {...props} />
}

type PrefixInputProps = Omit<React.ComponentProps<"input">, "prefix"> & {
  /** Fixed part in front of the value, for example a domain or a currency. */
  prefix: React.ReactNode
}

function PrefixInput({ prefix, className, ...props }: PrefixInputProps) {
  return (
    <div className="flex">
      <span className="flex shrink-0 items-center rounded-l-md border border-r-0 border-input bg-muted px-[13px] text-muted-foreground">
        {prefix}
      </span>
      <Input className={cn("rounded-l-none", className)} {...props} />
    </div>
  )
}

type IconInputProps = React.ComponentProps<"input"> & {
  /** A 16px icon in front of the text. */
  icon?: React.ReactNode
  /** At the end of the field, for example a small ghost Button or a Kbd. */
  end?: React.ReactNode
}

function IconInput({ icon, end, className, ...props }: IconInputProps) {
  return (
    <span className="relative block">
      {icon ? <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[13px] grid place-items-center text-subtle-foreground [&_svg]:size-4">{icon}</span> : null}
      <Input className={cn(icon && "pl-[38px]", end && "pr-11", className)} {...props} />
      {end ? <span className="absolute inset-y-0 right-1.5 flex items-center">{end}</span> : null}
    </span>
  )
}

const endButton = "grid size-8 place-items-center rounded-[8px] text-subtle-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 [&_svg]:size-4"

type PasswordInputProps = Omit<IconInputProps, "type" | "end"> & { showLabel?: string; hideLabel?: string }

/** Can show what was typed. Set autoComplete to current-password or new-password. */
function PasswordInput({ showLabel = "Show password", hideLabel = "Hide password", disabled, ...props }: PasswordInputProps) {
  const [shown, setShown] = React.useState(false)
  return (
    <IconInput
      type={shown ? "text" : "password"}
      spellCheck={false}
      autoCapitalize="off"
      disabled={disabled}
      end={<button type="button" disabled={disabled} className={endButton} aria-label={shown ? hideLabel : showLabel} aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? <EyeSlashIcon /> : <EyeIcon />}</button>}
      {...props}
    />
  )
}

type CopyInputProps = Omit<IconInputProps, "value" | "end" | "readOnly"> & { value: string; copyLabel?: string; copiedLabel?: string; onCopied?: () => void }

/** A fixed value to copy, for example a link or a key. */
function CopyInput({ value, copyLabel = "Copy", copiedLabel = "Copied", onCopied, ...props }: CopyInputProps) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(timer) }, [copied])
  const copy = async () => { try { await navigator.clipboard.writeText(value); setCopied(true); onCopied?.() } catch {} }
  return (
    <IconInput
      readOnly
      value={value}
      onFocus={(event) => event.currentTarget.select()}
      end={<button type="button" className={endButton} aria-label={copied ? copiedLabel : copyLabel} onClick={copy}>{copied ? <CheckIcon className="text-success" /> : <Square2StackIcon />}</button>}
      {...props}
    />
  )
}

export { Input, IconInput, PasswordInput, CopyInput, Textarea, PrefixInput, controlStyles }
