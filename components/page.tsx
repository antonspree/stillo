import * as React from "react"

import { cn } from "./cn"

/** Slim bar at the top. At most five links. */
function AppNav({ brand, actions, className, children, ...props }: React.ComponentProps<"nav"> & { brand: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className={cn("sticky top-0 z-40 border-b border-border bg-background/82 backdrop-blur-lg", className)}>
      <nav className="flex h-14 items-center gap-1 px-4" {...props}>
        <span className="mr-3 font-[650] tracking-tight">{brand}</span>
        {children}
        <span className="ml-auto flex items-center gap-1">{actions}</span>
      </nav>
    </header>
  )
}

/** Shows only the icon on small screens, the label stays readable for screen readers. */
function AppNavLink({ active, icon, asChild, className, children, ...props }: React.ComponentProps<"a"> & { active?: boolean; icon?: React.ReactNode; asChild?: boolean }) {
  const styles = cn(
    "flex h-8 items-center gap-[7px] rounded-[8px] px-2.5 text-sm font-strong text-subtle-foreground transition-colors outline-ring hover:text-foreground focus-visible:outline-2 aria-[current=page]:text-foreground [&_svg]:size-4 max-sm:[&_svg]:size-[18px]",
    className
  )
  const content = (label: React.ReactNode) => (
    <>
      {icon}
      <span className={cn(icon && "max-sm:sr-only")}>{label}</span>
    </>
  )
  const shared = { ...props, "aria-current": active ? ("page" as const) : undefined, className: styles }
  if (asChild) {
    const link = React.Children.only(children) as React.ReactElement<{ children?: React.ReactNode }>
    return React.cloneElement(link, shared as object, content(link.props.children))
  }
  return <a {...shared}>{content(children)}</a>
}

function Page({ wide, className, ...props }: React.ComponentProps<"main"> & { wide?: boolean }) {
  return (
    <main className={cn("mx-auto w-full px-4 py-12 max-sm:py-8", wide ? "max-w-[calc(var(--container-wide)+32px)]" : "max-w-[calc(var(--container-page)+32px)]", className)} {...props} />
  )
}

/** Page title on the left, segment and main action on the right. */
function PageHeader({ title, description, actions, className, ...props }: Omit<React.ComponentProps<"div">, "title"> & { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-center justify-between gap-3", className)} {...props}>
      <div className="min-w-0">
        <h1 className="text-title">{title}</h1>
        {description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

/** Sections after the first one are separated by a line. */
function Section({ title, description, actions, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className={cn("grid gap-4 pt-8 [section+&]:mt-8 [section+&]:border-t [section+&]:border-border", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-heading">{title}</h2>
          {description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export { AppNav, AppNavLink, Page, PageHeader, Section }
