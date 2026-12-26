import * as React from "react"

import { cn } from "./cn"

type SpinnerProps = Omit<React.ComponentProps<"svg">, "children"> & {
  /** Read out by screen readers. Leave it out inside a button that says "Sending". */
  label?: string
}

/** Something takes a moment. For a whole view use Skeleton, for a known length Progress. */
function Spinner({ label, className, ...props }: SpinnerProps) {
  return (
    <svg
      data-slot="spinner"
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className={cn("size-4 shrink-0 animate-spin [animation-duration:800ms] motion-reduce:animate-pulse", className)}
      {...props}
    >
      <circle cx={8} cy={8} r={6.25} className="opacity-20" />
      <path d="M8 1.75A6.25 6.25 0 0 1 14.25 8" />
    </svg>
  )
}

export { Spinner }
