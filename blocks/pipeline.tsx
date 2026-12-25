"use client"

import * as React from "react"
import { ArrowPathIcon } from "@heroicons/react/16/solid"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion"
import { Badge } from "./badge"
import { Button } from "./button"
import { Step, StepBar, Steps, type StepStatus } from "./steps"

type PipelineStep = { label: string; description: string; /** Sample run only: how long it takes in ms. */ length?: number }
type PipelineState = { current: number; progress: number; failed?: boolean }

const sample: PipelineStep[] = [
  { label: "Read file", description: "28,500 customers in 12 columns.", length: 900 },
  { label: "Match columns", description: "All 12 columns belong to a known field.", length: 1200 },
  { label: "Import customers", description: "Existing customers are updated, new ones are added.", length: 5200 },
  { label: "Check results", description: "Compares the totals before and after.", length: 1400 },
]

/** A job with several steps while it runs. Pass state from your server, without it a sample runs. */
export function Pipeline({ title = "Import customers", description = "From customers-2026.csv", steps = sample, state: outside, onRetry }: { title?: string; description?: string; steps?: PipelineStep[]; state?: PipelineState; onRetry?: () => void }) {
  const [inside, setInside] = React.useState<PipelineState>({ current: 0, progress: 0 })
  const state = outside ?? inside
  const finished = state.current >= steps.length
  const controlled = outside !== undefined

  React.useEffect(() => {
    if (controlled || finished) return
    const timer = setInterval(() => setInside((now) => {
      const step = steps[now.current]
      if (!step) return now
      const progress = now.progress + 10000 / (step.length ?? 2000)
      return progress >= 100 ? { current: now.current + 1, progress: 0 } : { ...now, progress }
    }), 100)
    return () => clearInterval(timer)
  }, [controlled, finished, steps])

  const statusOf = (index: number): StepStatus => index < state.current ? "done" : index > state.current ? "upcoming" : state.failed ? "error" : "current"
  const words = { done: "Done", current: `${Math.round(state.progress)}%`, upcoming: "", error: "Failed" }
  return (
    <section className="mx-auto w-full max-w-panel" aria-busy={!finished && !state.failed}>
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0"><h2 className="text-heading">{title}</h2><p className="mt-0.5 truncate text-muted-foreground">{description}</p></div>
        {finished || state.failed ? <Button size="sm" onClick={() => { if (!controlled) setInside({ current: 0, progress: 0 }); onRetry?.() }}><ArrowPathIcon />{state.failed ? "Try again" : "Run again"}</Button> : <Badge variant="brand">Running</Badge>}
      </header>
      <StepBar steps={steps.map((step, index) => ({ label: step.label, status: statusOf(index), progress: Math.max(4, state.progress) }))} />
      <Accordion type="single" collapsible defaultValue="log" className="mt-6">
        <AccordionItem value="log">
          <AccordionTrigger meta={`${Math.min(state.current, steps.length)} of ${steps.length}`}>Details</AccordionTrigger>
          <AccordionContent className="pt-2">
            <Steps>{steps.map((step, index) => <Step key={step.label} status={statusOf(index)} title={step.label} time={words[statusOf(index)]} description={step.description} />)}</Steps>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}
