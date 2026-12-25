"use client"

import * as React from "react"
import { Accordion as Primitive } from "radix-ui"
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { ProgressRing } from "./progress"

type ChecklistTask = {
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  /** An outline icon on the right. */
  icon?: React.ReactNode
  /** Usually one Button that starts the step. */
  action?: React.ReactNode
  /** Cannot be opened yet. */
  locked?: boolean
}

type ChecklistProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  tasks: ChecklistTask[]
  /** The ids that are finished. */
  done: string[]
  /** Clicking a mark ticks the task. Leave it out when your app decides that. */
  onDoneChange?: (done: string[]) => void
  /** joined puts all tasks in one frame, cards gives each its own. */
  frame?: "joined" | "cards"
  /** Numbers instead of empty marks, when the order matters. */
  numbered?: boolean
  /** Next to the progress, for example a Menu to hide the list. */
  menu?: React.ReactNode
  progressLabel?: (done: number, all: number) => string
}

/** Guides new people through a few first tasks. The next open one unfolds by itself. */
function Checklist({ title, description, tasks, done, onDoneChange, frame = "joined", numbered, menu, progressLabel = (count, all) => `${count} of ${all} done`, className, ...props }: ChecklistProps) {
  const next = (list: string[]) => tasks.find((task) => !list.includes(task.id) && !task.locked)?.id ?? ""
  const [open, setOpen] = React.useState(() => next(done))
  const [before, setBefore] = React.useState(done)
  // A task was finished somewhere: move on to the next one.
  if (before !== done) {
    setBefore(done)
    if (done.length > before.length && done.includes(open)) setOpen(next(done))
  }
  const count = tasks.filter((task) => done.includes(task.id)).length
  return (
    <section data-slot="checklist" className={cn("min-w-0", className)} {...props}>
      <header className="mb-4 flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-heading">{title}</h2>
          {description ? <p className="mt-0.5 text-muted-foreground">{description}</p> : null}
        </div>
        <span className="flex shrink-0 items-center gap-2 text-sm text-subtle-foreground tabular-nums"><ProgressRing size={18} value={count} max={tasks.length} tone={count === tasks.length ? "success" : "brand"} label={progressLabel(count, tasks.length)} />{progressLabel(count, tasks.length)}</span>
        {menu}
      </header>
      <Primitive.Root type="single" collapsible value={open} onValueChange={setOpen} className={frame === "joined" ? "divide-y divide-border overflow-hidden border border-border bg-card squircle-lg" : "grid gap-2.5"}>
        {tasks.map((task, index) => {
          const ready = done.includes(task.id)
          return (
            <Primitive.Item key={task.id} value={task.id} disabled={task.locked} data-done={ready || undefined} className={cn("group/task relative", frame === "cards" && "border border-border bg-card transition-[border-color,box-shadow] squircle-lg data-[state=open]:border-control")}>
              <Primitive.Header className="flex items-center">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={ready}
                  aria-label={typeof task.title === "string" ? task.title : `Task ${index + 1}`}
                  disabled={!onDoneChange || task.locked}
                  onClick={() => onDoneChange?.(ready ? done.filter((id) => id !== task.id) : [...done, task.id])}
                  className={cn(
                    "absolute left-4 z-10 grid size-[22px] place-items-center rounded-full text-[12px] font-semibold tabular-nums outline-ring transition-colors after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2",
                    ready ? "bg-success text-card" : "text-subtle-foreground shadow-[inset_0_0_0_1.5px_var(--control)] enabled:hover:text-foreground enabled:hover:shadow-[inset_0_0_0_1.5px_var(--foreground)]",
                    task.locked && "opacity-45"
                  )}
                >
                  {ready ? <CheckIcon className="size-4 animate-pop" /> : numbered ? index + 1 : null}
                </button>
                <Primitive.Trigger className="flex min-h-[52px] w-full min-w-0 items-center gap-3 py-3 pr-4 pl-[50px] text-left font-strong outline-ring transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:text-subtle-foreground group-data-done/task:font-normal group-data-done/task:text-subtle-foreground rounded-[inherit]">
                  <span className="min-w-0 flex-1">{task.title}</span>
                  {task.icon ? <span aria-hidden className="text-subtle-foreground [&_svg]:size-5">{task.icon}</span> : null}
                  <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-subtle-foreground transition-transform group-data-[state=open]/task:rotate-180" />
                </Primitive.Trigger>
              </Primitive.Header>
              <Primitive.Content className="overflow-hidden data-[state=closed]:animate-fold data-[state=open]:animate-unfold">
                <div className="grid justify-items-start gap-3.5 pr-4 pb-4 pl-[50px] text-sm text-muted-foreground">
                  {task.description ? <p className="max-w-[56ch]">{task.description}</p> : null}
                  {ready ? null : task.action}
                </div>
              </Primitive.Content>
            </Primitive.Item>
          )
        })}
      </Primitive.Root>
    </section>
  )
}

export { Checklist, type ChecklistProps, type ChecklistTask }
