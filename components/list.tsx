import * as React from "react"
import { ChevronUpDownIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"

function List({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("divide-y divide-border overflow-hidden border border-border bg-card text-card-foreground squircle-lg", className)}
      {...props}
    />
  )
}

type RowContent = {
  icon?: React.ReactNode
  description?: React.ReactNode
}

const rowStyles = "flex min-h-12 w-full items-center gap-3 px-3.5 py-2.5 text-left"

function RowBody({ icon, description, children }: React.PropsWithChildren<RowContent>) {
  return (
    <>
      {icon ? (
        <span className="grid size-7 shrink-0 place-items-center rounded-sm bg-muted text-muted-foreground [&_svg]:size-4">{icon}</span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{children}</span>
        {description ? <span className="block text-sm text-subtle-foreground">{description}</span> : null}
      </span>
    </>
  )
}

/** A row with its own control on the right, for example a Switch. */
function ListRow({ className, icon, description, action, children, ...props }: React.ComponentProps<"div"> & RowContent & { action?: React.ReactNode }) {
  return (
    <div className={cn(rowStyles, className)} {...props}>
      <RowBody icon={icon} description={description}>{children}</RowBody>
      {action}
    </div>
  )
}

/** The whole row is a button and shows its current value. Wrap it in MenuTrigger asChild. */
function ListButton({ className, icon, description, value, children, ...props }: Omit<React.ComponentProps<"button">, "value"> & RowContent & { value?: React.ReactNode }) {
  return (
    <button
      type="button"
      className={cn(rowStyles, "transition-colors outline-ring hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-expanded:bg-accent", className)}
      {...props}
    >
      <RowBody icon={icon} description={description}>{children}</RowBody>
      <span className="flex min-w-0 items-center gap-1.5 text-subtle-foreground">
        <span className="truncate">{value}</span>
        <ChevronUpDownIcon className="size-4 shrink-0" />
      </span>
    </button>
  )
}

export { List, ListRow, ListButton }
