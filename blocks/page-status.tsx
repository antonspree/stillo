"use client"

import * as React from "react"
import { BellIcon, CheckCircleIcon, CheckIcon, ExclamationTriangleIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"

type Trouble = { date: Date; minutes: number; /** Out of order, or only slow. */ down?: boolean }
type Service = { name: string; troubles?: Trouble[] }
type Incident = { date: Date; title: string; text: string; log?: { time: string; text: string }[] }

const today = new Date(2027, 0, 20), ago = (days: number) => new Date(2027, 0, 20 - days)
const sampleServices: Service[] = [
  { name: "Shop", troubles: [{ date: ago(9), minutes: 25 }, { date: ago(55), minutes: 12 }] },
  { name: "Checkout", troubles: [{ date: ago(9), minutes: 48, down: true }] },
  { name: "Accounts" },
  { name: "Emails", troubles: [{ date: ago(38), minutes: 90 }, { date: ago(37), minutes: 30 }] },
]
const sampleIncidents: Incident[] = [
  { date: ago(9), title: "Checkout was out of order", text: "Nobody could order for 48 minutes. A certificate had run out. It renews by itself now, and we get a warning two weeks before.", log: [{ time: "14:02", text: "First orders fail" }, { time: "14:21", text: "Cause found" }, { time: "14:50", text: "Checkout works again" }] },
  { date: ago(38), title: "Emails came late", text: "Confirmations took up to two hours. None were lost.", log: [{ time: "08:15", text: "The queue grows" }, { time: "09:45", text: "A second server helps" }, { time: "10:15", text: "Everything is delivered" }] },
]

type PageStatusProps = {
  brand?: React.ReactNode
  services?: Service[]
  incidents?: Incident[]
  /** What is wrong right now. Leave it out when everything runs. */
  problem?: { title: string; text: string }
  /** The last day of the bars. */
  now?: Date
  days?: number
  language?: string
  /** Runs when someone wants to hear about trouble. */
  onSubscribe?: (on: boolean) => void
}

export function PageStatus({ brand = "Zollstock", services = sampleServices, incidents = sampleIncidents, problem, now = today, days = 90, language = "en-GB", onSubscribe }: PageStatusProps) {
  const [follows, setFollows] = React.useState(false)
  const [at, setAt] = React.useState<[number, number] | null>(null)
  const day = new Intl.DateTimeFormat(language, { day: "numeric", month: "long" }), percent = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const dayAt = (index: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - index))
  const last = incidents[0] ? Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - incidents[0].date.getTime()) / 86_400_000) : null
  const say = (trouble?: Trouble) => (trouble ? `${trouble.minutes} minutes ${trouble.down ? "out of order" : "slow"}` : "no trouble")
  const tone = (trouble?: Trouble) => (trouble?.down ? "bg-destructive" : trouble ? "bg-[#e2a32c]" : "bg-[#3f9e68] dark:bg-[#3c9563]")

  return (
    <div className="mx-auto w-full max-w-[880px] pb-16">
      <header className="flex items-center justify-between gap-4 py-4">
        <span className="text-item font-semibold">{brand}</span>
        <Button aria-pressed={follows} onClick={() => { setFollows(!follows); onSubscribe?.(!follows) }}>{follows ? <CheckIcon /> : <BellIcon />}{follows ? "You will hear from us" : "Tell me about trouble"}</Button>
      </header>
      <div role="status" className="pt-14 pb-12 max-sm:pt-9">
        {problem ? <ExclamationTriangleIcon className="size-10 text-destructive" /> : <CheckCircleIcon className="size-10 text-success" />}
        <h1 className="mt-4 text-[52px] leading-[1.06] font-semibold tracking-[-0.035em] text-balance max-sm:text-display">{problem?.title ?? "Everything runs"}</h1>
        <p className="mt-2.5 text-lg text-muted-foreground">{problem?.text ?? (last === null ? "No trouble so far." : `The last trouble was ${last} ${last === 1 ? "day" : "days"} ago.`)}</p>
      </div>

      <section aria-label="Services" className="border border-border bg-card px-7 squircle-xl max-sm:px-4.5">
        {services.map((service, row) => {
          const byDay = new Map(service.troubles?.map((trouble) => [Math.round((trouble.date.getTime() - dayAt(0).getTime()) / 86_400_000), trouble]))
          const down = service.troubles?.reduce((sum, trouble) => sum + (trouble.down ? trouble.minutes : 0), 0) ?? 0, current = at?.[0] === row ? at[1] : null
          return (
            <div key={service.name} className="border-b border-border py-5.5">
              <div className="flex justify-between gap-3 pb-3"><h2 className="font-semibold">{service.name}</h2><p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">{current === null ? `${percent.format(100 - (down / (days * 1440)) * 100)}% up` : `${day.format(dayAt(current))}, ${say(byDay.get(current))}`}</p></div>
              <div className="flex h-9 gap-[clamp(1px,0.25vw,3px)]" onPointerLeave={() => setAt(null)}>
                {Array.from({ length: days }, (_, index) => {
                  const trouble = byDay.get(index), shared = cn("min-w-0 flex-1 rounded-[3px] transition-transform hover:scale-y-118", tone(trouble))
                  // Only days with trouble take part in tabbing.
                  return trouble ? <button key={index} type="button" aria-label={`${day.format(dayAt(index))}, ${say(trouble)}`} onPointerEnter={() => setAt([row, index])} onFocus={() => setAt([row, index])} onBlur={() => setAt(null)} className={cn(shared, "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2")} /> : <span key={index} aria-hidden onPointerEnter={() => setAt([row, index])} className={shared} />
                })}
              </div>
            </div>
          )
        })}
        <div className="flex flex-wrap justify-between gap-x-5 gap-y-2 py-4 text-sm text-muted-foreground"><span>The last {days} days</span><span className="flex flex-wrap gap-x-4.5 gap-y-1">{([["Runs", undefined], ["Slow", { date: now, minutes: 1 }], ["Out of order", { date: now, minutes: 1, down: true }]] as const).map(([name, trouble]) => <span key={name} className="flex items-center gap-1.5"><span aria-hidden className={cn("size-2.5 rounded-[3px]", tone(trouble))} />{name}</span>)}</span></div>
      </section>

      {incidents.length ? (
        <section className="pt-16">
          <h2 className="pb-5 text-[26px] leading-[34px] font-semibold tracking-[-0.02em]">What happened lately</h2>
          <ol>
            {incidents.map((incident) => (
              <li key={incident.title + incident.date.getTime()} className="grid gap-x-10 gap-y-1.5 border-t border-border py-6 sm:grid-cols-[150px_minmax(0,1fr)]">
                <p className="text-muted-foreground">{day.format(incident.date)}</p>
                <div>
                  <h3 className="text-item">{incident.title}</h3>
                  <p className="mt-1 text-pretty text-muted-foreground">{incident.text}</p>
                  {incident.log ? <ul className="mt-3 grid gap-1.5 text-sm">{incident.log.map((entry) => <li key={entry.time} className="flex gap-3.5"><span className="w-11 shrink-0 text-subtle-foreground tabular-nums">{entry.time}</span>{entry.text}</li>)}</ul> : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  )
}
