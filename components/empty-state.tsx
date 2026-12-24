import * as React from "react"

import { cn } from "./cn"

type EmptyStateProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode
  /** What is missing. */
  title: React.ReactNode
  /** What people can do about it. */
  description?: React.ReactNode
  /** Exactly one Button. */
  action?: React.ReactNode
}

function EmptyState({ icon, title, description, action, className, ...props }: EmptyStateProps) {
  return (
    <div className={cn("grid justify-items-center gap-1.5 px-4 py-8 text-center", className)} {...props}>
      {icon ? <span className="mb-1.5 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-[22px]">{icon}</span> : null}
      <h3 className="text-heading">{title}</h3>
      {description ? <p className="max-w-[380px] text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  )
}

export { EmptyState }
