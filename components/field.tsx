"use client"

import * as React from "react"
import { ExclamationCircleIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

type FieldProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  /** Short help below the control. */
  hint?: React.ReactNode
  /** Says what is wrong and how to fix it. Replaces the hint. */
  error?: React.ReactNode
  /** One control: Input, Textarea, SelectTrigger, DatePicker and so on. */
  children: React.ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: React.AriaAttributes["aria-invalid"] }>
}

/** Connects a label, one control and its message, including all aria attributes. */
function Field({ label, hint, error, children, className, ...props }: FieldProps) {
  const auto = React.useId()
  const id = children.props.id ?? auto
  const message = error ?? hint
  return (
    <div className={cn("group/field grid min-w-0 content-start gap-1.5", className)} {...props}>
      <label htmlFor={id} className="text-sm font-strong text-muted-foreground group-focus-within/field:text-foreground">
        {label}
      </label>
      {React.cloneElement(children, {
        id,
        "aria-describedby": message ? `${id}-message` : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {message ? (
        <p
          id={`${id}-message`}
          className={cn("flex gap-1.5 text-caption font-normal text-subtle-foreground", error && "text-destructive")}
        >
          {error ? <ExclamationCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden /> : null}
          <span>{message}</span>
        </p>
      ) : null}
    </div>
  )
}

export { Field, type FieldProps }
