import * as React from "react"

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

export { Input, Textarea, PrefixInput, controlStyles }
