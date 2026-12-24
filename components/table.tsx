import * as React from "react"

import { cn } from "./cn"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto border border-border bg-card text-card-foreground squircle-lg">
      <table className={cn("w-full border-collapse text-sm", className)} {...props} />
    </div>
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn("border-b border-border", className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("divide-y divide-border", className)} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cn("in-[tbody]:transition-colors in-[tbody]:hover:bg-accent aria-selected:bg-accent", className)} {...props} />
}

type CellProps = {
  /** Right aligned with equal width digits. */
  numeric?: boolean
}

function TableHeader({ className, numeric, ...props }: React.ComponentProps<"th"> & CellProps) {
  return (
    <th
      scope="col"
      className={cn("whitespace-nowrap px-3.5 py-2.5 text-left text-caption text-subtle-foreground", numeric && "text-right", className)}
      {...props}
    />
  )
}

function TableCell({ className, numeric, ...props }: React.ComponentProps<"td"> & CellProps) {
  return <td className={cn("whitespace-nowrap px-3.5 py-3", numeric && "text-right tabular-nums", className)} {...props} />
}

export { Table, TableHead, TableBody, TableRow, TableHeader, TableCell }
