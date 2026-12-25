import * as React from "react"

import { cn } from "./cn"

type FormSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** aside puts the title next to the fields on wide screens. */
  layout?: "aside" | "stack"
}

/** A titled part of a long form. A line separates it from the part before. */
function FormSection({ title, description, layout = "aside", className, children, ...props }: FormSectionProps) {
  return (
    <section
      data-slot="form-section"
      className={cn("grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-5 py-8 first:pt-0 [section+&]:border-t [section+&]:border-border", layout === "aside" && "md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]", className)}
      {...props}
    >
      <div>
        <h2 className="text-item">{title}</h2>
        {description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

/** Fields in up to two columns. Give a Field "col-span-full" to use the whole width. */
function FormGrid({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="form-grid" className={cn("grid content-start gap-4 sm:grid-cols-2", className)} {...props} />
}

/** The buttons at the end. The primary one stands last. */
function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="form-actions" className={cn("flex flex-wrap items-center justify-end gap-2 border-t border-border pt-5", className)} {...props} />
}

export { FormActions, FormGrid, FormSection }
