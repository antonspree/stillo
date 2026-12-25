"use client"

import * as React from "react"
import { CheckIcon } from "@heroicons/react/16/solid"

import { Badge } from "./badge"
import { Button } from "./button"
import { ChoiceCard, ChoiceCards } from "./choice-card"
import { Field } from "./field"
import { FormActions, FormGrid } from "./form"
import { Input } from "./input"
import { Segment, SegmentItem } from "./segment"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { toast } from "./toast"

type Plan = { id: string; name: string; description: string; /** Per month, null means on request. */ price: number | null; features: string[]; recommended?: boolean }

const sample: Plan[] = [
  { id: "solo", name: "Solo", description: "For one person", price: 15, features: ["3 open orders", "5 GB for photos", "Help by email"] },
  { id: "team", name: "Team", description: "For up to 20 people", price: 49, features: ["Orders without limit", "50 GB for photos", "Shared calendar", "Help by phone"], recommended: true },
  { id: "company", name: "Company", description: "For several locations", price: null, features: ["Everything in Team", "Single sign-on", "Your own contact person"] },
]

export function FormPlan({ plans = sample, currency = "EUR", locale = "en-GB", onCreate }: { plans?: Plan[]; currency?: string; locale?: string; onCreate?: (data: { name: string; size: string; plan: string; period: string }) => void }) {
  const [plan, setPlan] = React.useState((plans.find((item) => item.recommended) ?? plans[0]).id)
  const [period, setPeriod] = React.useState("yearly")
  const [error, setError] = React.useState<string>()
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 })
  const chosen = plans.find((item) => item.id === plan)!
  const price = (item: Plan) => item.price === null ? null : money.format(period === "yearly" ? Math.round(item.price * 0.8) : item.price)
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget), name = String(form.get("name")).trim()
    if (!name) { (event.currentTarget.elements.namedItem("name") as HTMLElement).focus(); return setError("Give the workspace a name, for example your company.") }
    onCreate?.({ name, size: String(form.get("size")), plan, period })
    toast.success(chosen.price === null ? "Request sent" : "Workspace created")
  }
  return (
    <form noValidate onSubmit={submit} className="mx-auto grid w-full max-w-page gap-8">
      <header><h1 className="text-title">Create a workspace</h1><p className="mt-1 text-muted-foreground">You can change the plan at any time.</p></header>
      <FormGrid>
        <Field label="Workspace name" error={error}><Input name="name" placeholder="e.g. Studio Vogt" onChange={() => setError(undefined)} /></Field>
        <Select name="size" defaultValue="2-5"><Field label="People"><SelectTrigger><SelectValue /></SelectTrigger></Field><SelectContent><SelectItem value="1">Just me</SelectItem><SelectItem value="2-5">2 to 5</SelectItem><SelectItem value="6-20">6 to 20</SelectItem><SelectItem value="21+">More than 20</SelectItem></SelectContent></Select>
      </FormGrid>
      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-heading" id="plan-title">Plan</h2>
          <Segment value={period} onValueChange={setPeriod} aria-label="Billing"><SegmentItem value="monthly">Monthly</SegmentItem><SegmentItem value="yearly">Yearly, 20% less</SegmentItem></Segment>
        </div>
        <ChoiceCards value={plan} onValueChange={setPlan} aria-labelledby="plan-title" min={220}>
          {plans.map((item) => (
            <ChoiceCard key={item.id} value={item.id} title={item.name} badge={item.recommended ? <Badge variant="brand">Recommended</Badge> : undefined} description={item.description} features={item.features}
              footer={price(item) ? <><span className="text-item tabular-nums">{price(item)}</span> <span className="text-subtle-foreground">a month</span></> : <span className="text-item">On request</span>} />
          ))}
        </ChoiceCards>
        <p className="flex items-center gap-2 text-sm text-subtle-foreground"><CheckIcon className="size-4" />30 days free. Cancel any time.</p>
      </section>
      <FormActions><Button variant="ghost">Go back</Button><Button type="submit" variant="primary">{chosen.price === null ? "Send request" : "Create workspace"}</Button></FormActions>
    </form>
  )
}
