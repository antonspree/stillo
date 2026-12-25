"use client"

import * as React from "react"

import { Button } from "./button"
import { Card } from "./card"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { PrefixInput } from "./input"
import { List } from "./list"
import { Page, PageHeader, Section } from "./page"
import { Progress, ProgressParts, ProgressRing, type ProgressTone } from "./progress"
import { Stat, StatGroup } from "./stat"
import { toast } from "./toast"

const count = (value: number) => value.toLocaleString("en-GB")
/** Quiet until 80 percent, then it asks for attention. */
const toneOf = (value: number, limit: number): ProgressTone => value / limit > 0.95 ? "destructive" : value / limit > 0.8 ? "warning" : "neutral"

const limits = [
  { label: "Orders", value: 996, limit: 10000 },
  { label: "Emails", value: 4328, limit: 5000 },
  { label: "Photos", value: 1850, limit: 10000 },
]
const storage = [
  { label: "Photos", value: 3400 },
  { label: "Plans", value: 1800 },
  { label: "Videos", value: 2200 },
  { label: "Other", value: 900 },
]
const details = [
  { label: "Offers sent", value: 317, limit: 1000 },
  { label: "Invoices sent", value: 208, limit: 1000 },
  { label: "Online payments", value: 83, limit: 100 },
  { label: "Text messages", value: 48, limit: 50 },
  { label: "Calendar syncs", value: 1200, limit: 20000 },
]

function Budget({ budget, onSave }: { budget: number; onSave: (budget: number) => void }) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string>()
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(new FormData(event.currentTarget).get("budget"))
    if (!(value > 0)) return setError("Enter an amount above zero.")
    onSave(value)
    setOpen(false)
    toast.success("Limit changed")
  }
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setError(undefined) }}>
      <DialogTrigger asChild><button type="button" className="rounded-sm font-strong text-brand outline-ring hover:underline focus-visible:outline-2">Change limit</button></DialogTrigger>
      <DialogContent title="Monthly limit" description="At 80 percent you get an email. At the limit, paid extras pause until the next month.">
        <form noValidate onSubmit={submit} className="contents">
          <DialogBody><Field label="Limit per month" error={error}><PrefixInput prefix="€" name="budget" inputMode="numeric" defaultValue={budget} onChange={() => setError(undefined)} /></Field></DialogBody>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button type="submit" variant="primary">Change limit</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** What a plan includes, what is used and what it costs. */
export function Usage() {
  const [budget, setBudget] = React.useState(100)
  return (
    <Page wide>
      <PageHeader title="Usage" description="Team plan. The month starts again on 1 January." actions={<Button variant="primary" onClick={() => toast("This is a demo, the plan stays the same")}>Change plan</Button>} />
      <div className="@container"><StatGroup min={150} className="@max-[660px]:grid-cols-2">
        {limits.map(({ label, value, limit }) => <Stat key={label} label={label} value={count(value)} note={`of ${count(limit)}`}><Progress value={value} max={limit} tone={toneOf(value, limit)} label={label} /></Stat>)}
        <Stat label="Extra costs" value="€73" note={`of €${budget}`} footer={<Budget budget={budget} onSave={setBudget} />}><Progress value={73} max={budget} tone={toneOf(73, budget)} label="Extra costs" /></Stat>
      </StatGroup></div>
      <Section title="Storage" description="8.3 of 15 GB used.">
        <Card className="p-5"><ProgressParts parts={storage} total={15000} restLabel="Free" format={(value) => `${(value / 1000).toFixed(1)} GB`} /></Card>
      </Section>
      <Section title="In detail">
        <List>
          {details.map(({ label, value, limit }) => (
            <div key={label} className="flex min-h-12 items-center gap-3 px-4 py-2.5">
              <ProgressRing size={20} value={value} max={limit} tone={toneOf(value, limit)} label={label} />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <span className="text-sm whitespace-nowrap text-subtle-foreground tabular-nums"><span className="text-foreground">{count(value)}</span> of {count(limit)}</span>
            </div>
          ))}
        </List>
      </Section>
    </Page>
  )
}
