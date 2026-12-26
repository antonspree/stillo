"use client"

import * as React from "react"
import { CheckIcon } from "@heroicons/react/16/solid"

import { Badge } from "./badge"
import { Button } from "./button"
import { cn } from "./cn"
import { Segment, SegmentItem } from "./segment"
import { Slider } from "./slider"

type Plan = {
  id: string
  name: string
  description: string
  /** Per person and month. */
  price: number
  /** How many people the plan is for. The price starts at the smallest number. */
  people: [number, number]
  features: string[]
}
/** One entry per plan. true is a check mark, false says no. */
type Compare = { title: string; rows: { name: string; values: (string | boolean)[] }[] }

const samplePlans: Plan[] = [
  { id: "solo", name: "Solo", description: "For people who do it all themselves", price: 15, people: [1, 1], features: ["3 open orders", "5 GB for photos and plans", "Invoices with reminders"] },
  { id: "team", name: "Team", description: "For a workshop with an office", price: 12, people: [2, 20], features: ["Orders without limit", "50 GB for photos and plans", "Shared calendar", "Assistant for offers"] },
  { id: "company", name: "Company", description: "For several locations", price: 10, people: [20, Infinity], features: ["Everything in Team", "Permissions for every role", "Sign in with your own account", "A contact person with a direct line"] },
]
const sampleCompare: Compare[] = [
  { title: "Orders", rows: [{ name: "Open orders", values: ["3", "No limit", "No limit"] }, { name: "Storage", values: ["5 GB", "50 GB", "500 GB"] }, { name: "Offers with the assistant", values: [false, true, true] }, { name: "Invoices and reminders", values: [true, true, true] }] },
  { title: "Working together", rows: [{ name: "Shared calendar", values: [false, true, true] }, { name: "Permissions for roles", values: [false, false, true] }, { name: "Help", values: ["Email", "Email, phone", "Direct line"] }] },
]

type PagePricingProps = {
  plans?: Plan[]
  compare?: Compare[]
  title?: string
  description?: string
  note?: string
  currency?: string
  language?: string
  /** What a year saves, 0.2 is 20 percent. */
  yearly?: number
  /** The largest team on the slider. */
  max?: number
  onChoose?: (choice: { plan: string; people: number; period: "monthly" | "yearly"; total: number }) => void
}

export function PagePricing({ plans = samplePlans, compare = sampleCompare, title = "A price that grows with your team", description = "Set the slider to the size of your team. The rest works itself out.", note = "All prices without VAT. 30 days free, cancel any time.", currency = "EUR", language = "en-GB", yearly = 0.2, max = 40, onChoose }: PagePricingProps) {
  const [people, setPeople] = React.useState(6)
  const [period, setPeriod] = React.useState<"monthly" | "yearly">("yearly")
  const money = (value: number) => new Intl.NumberFormat(language, { style: "currency", currency, minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(value)
  const each = (plan: Plan) => Math.round(plan.price * (period === "yearly" ? 1 - yearly : 1) * 100) / 100
  const total = (plan: Plan) => each(plan) * Math.max(plan.people[0], plan.people[1] === 1 ? 1 : people)
  const fits = plans.find((plan) => people >= plan.people[0] && people <= plan.people[1]) ?? plans[plans.length - 1]
  const saved = Math.round(fits.price * Math.max(people, fits.people[0]) * 12 * yearly)
  const terms = (plan: Plan) => {
    const [from, to] = plan.people
    if (to === 1) return people > 1 ? "Only for one person" : "One person, fixed price"
    if (people > to) return `Up to ${to} people`
    return `${money(each(plan))} per person${people < from ? `, from ${from} people` : ""}`
  }

  return (
    <div className="mx-auto grid w-full max-w-[1088px] gap-14 py-4 max-sm:gap-10">
      <header className="grid items-end gap-x-20 gap-y-8 md:grid-cols-2">
        <div>
          <h1 className="text-[52px] leading-[1.06] font-semibold tracking-[-0.03em] text-balance max-lg:text-display">{title}</h1>
          <p className="mt-3.5 text-lg text-pretty text-muted-foreground">{description}</p>
        </div>
        <div className="grid gap-3.5">
          <div className="flex items-baseline justify-between"><span id="pricing-people" className="font-strong text-muted-foreground">People in your team</span><span aria-hidden className="text-[30px] leading-9 font-semibold tabular-nums">{people}</span></div>
          <Slider thumbLabels={["People in your team"]} min={1} max={max} value={[people]} onValueChange={([next]) => setPeople(next)} />
          <div aria-hidden className="flex justify-between text-caption text-subtle-foreground tabular-nums"><span>1</span><span>{max}</span></div>
        </div>
      </header>

      <section aria-label="Plans" className="grid gap-4.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segment value={period} onValueChange={(next) => setPeriod(next as typeof period)} aria-label="Billing"><SegmentItem value="monthly">Monthly</SegmentItem><SegmentItem value="yearly">Yearly</SegmentItem></Segment>
          <p aria-live="polite" className={cn("text-sm font-strong", period === "yearly" ? "text-success" : "text-subtle-foreground")}>{period === "yearly" ? `You save ${money(saved)} a year` : `Paid yearly you save ${Math.round(yearly * 100)} percent`}</p>
        </div>
        <div className="grid gap-3.5 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
          {plans.map((plan) => {
            const best = plan === fits, small = people > plan.people[1]
            return (
              <article key={plan.id} aria-label={plan.name} className={cn("flex min-w-0 flex-col gap-5 border border-border bg-card p-6 text-card-foreground transition-[border-color,box-shadow] duration-300 squircle-xl", best && "border-foreground shadow-[inset_0_0_0_0.5px_var(--foreground),var(--elevation-hover)]")}>
                <div>
                  <div className="flex min-h-[26px] items-center justify-between gap-2"><h2 className="text-item font-semibold">{plan.name}</h2>{best ? <Badge variant="brand">Fits your team</Badge> : null}</div>
                  <p className="mt-1 text-muted-foreground">{plan.description}</p>
                </div>
                <div>
                  <p className="flex items-baseline gap-1.5"><span className="text-[42px] leading-12 font-semibold tracking-[-0.03em] tabular-nums">{money(total(plan))}</span><span className="text-muted-foreground">a month</span></p>
                  <p className="mt-1 text-sm text-subtle-foreground tabular-nums">{terms(plan)}</p>
                </div>
                <Button variant={best ? "primary" : "secondary"} disabled={small} onClick={() => onChoose?.({ plan: plan.id, people, period, total: total(plan) })}>{small ? "Too small for you" : "Try it for free"}</Button>
                <ul className="grid gap-2 border-t border-border pt-5">{plan.features.map((feature) => <li key={feature} className="flex gap-2.5"><CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-subtle-foreground" />{feature}</li>)}</ul>
              </article>
            )
          })}
        </div>
        <p className="text-sm text-subtle-foreground">{note}</p>
      </section>

      {compare.length ? (
        <section className="grid gap-8">
          <h2 className="text-title">In detail</h2>
          {compare.map((group) => (
            <div key={group.title} className="grid gap-3">
              <h3 id={`compare-${group.title}`} className="font-strong">{group.title}</h3>
              <div className="overflow-hidden border border-border bg-card squircle-lg">
                <table aria-labelledby={`compare-${group.title}`} className="w-full table-fixed border-collapse text-left max-sm:text-sm">
                  <thead><tr className="border-b border-border"><td className="w-[37%] max-sm:w-[31%]" />{plans.map((plan) => <th key={plan.id} scope="col" className="px-5 py-3 font-semibold max-sm:px-1.5">{plan.name}</th>)}</tr></thead>
                  <tbody className="divide-y divide-border">
                    {group.rows.map((row) => (
                      <tr key={row.name}>
                        <th scope="row" className="px-5 py-3 font-normal max-sm:px-3">{row.name}</th>
                        {row.values.map((value, index) => <td key={index} className={cn("px-5 py-3 max-sm:px-1.5", value === false && "text-subtle-foreground")}>{value === true ? <><CheckIcon aria-hidden className="size-4" /><span className="sr-only">Yes</span></> : value === false ? "No" : value}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  )
}
