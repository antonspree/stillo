import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

const calloutVariants = cva("flex items-start gap-3 px-4 py-3.5 text-sm squircle-lg", {
  variants: {
    tone: {
      neutral: "bg-muted [--mark:var(--muted-foreground)]",
      brand: "bg-brand-subtle [--mark:var(--brand)]",
      success: "bg-success-subtle [--mark:var(--success)]",
      warning: "bg-warning-subtle [--mark:var(--warning)]",
      destructive: "bg-destructive-subtle [--mark:var(--destructive)]",
    },
  },
  defaultVariants: { tone: "neutral" },
})

const marks = { neutral: InformationCircleIcon, brand: InformationCircleIcon, success: CheckCircleIcon, warning: ExclamationTriangleIcon, destructive: ExclamationCircleIcon }

type CalloutProps = Omit<React.ComponentProps<"div">, "title"> &
  VariantProps<typeof calloutVariants> & {
    title?: React.ReactNode
    /** Replaces the icon of the tone. false shows none. */
    icon?: React.ReactNode
    /** One small Button or a link. */
    action?: React.ReactNode
  }

/** A note that stays on the page. For something that just happened use toast. */
function Callout({ tone, title, icon, action, className, children, ...props }: CalloutProps) {
  const Mark = marks[tone ?? "neutral"]
  return (
    <div data-slot="callout" role={tone === "destructive" ? "alert" : undefined} className={cn(calloutVariants({ tone }), className)} {...props}>
      {icon === false ? null : <span className="mt-0.5 shrink-0 text-(--mark) [&_svg]:size-4">{icon ?? <Mark />}</span>}
      <div className="min-w-0 flex-1">
        {title ? <p className="font-strong">{title}</p> : null}
        {children ? <div className={cn("text-muted-foreground", title && "mt-0.5")}>{children}</div> : null}
      </div>
      {action ? <div className="-my-1 shrink-0 self-center">{action}</div> : null}
    </div>
  )
}

export { Callout, calloutVariants, type CalloutProps }
