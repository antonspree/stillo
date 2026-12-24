import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "./cn"

const badgeVariants = cva(
  "inline-flex h-[22px] items-center gap-[5px] whitespace-nowrap rounded-full px-[9px] text-caption font-strong [&_svg]:size-3 [&_svg]:stroke-[2.75]",
  {
    variants: {
      variant: {
        neutral: "bg-muted text-muted-foreground",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        destructive: "bg-destructive-subtle text-destructive",
        brand: "bg-brand-subtle text-brand",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
)

/** Shows a state as a word. Add an icon for success, warning and destructive. */
function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
