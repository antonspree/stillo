"use client"

import * as React from "react"

import { Button } from "./button"
import { ChoiceCard, ChoiceCards } from "./choice-card"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { StepBar } from "./steps"
import { toast } from "./toast"

type SetupStep = { id: string; label: string; question: string; hint?: string; options: { value: string; label: string; description?: string }[] }

const sample: SetupStep[] = [
  { id: "work", label: "Work", question: "What do you build?", hint: "We prepare matching templates.", options: [{ value: "furniture", label: "Furniture", description: "Tables, shelves, single pieces" }, { value: "shops", label: "Shops", description: "Counters and complete rooms" }, { value: "both", label: "A bit of both" }] },
  { id: "team", label: "Team", question: "How many are you?", options: [{ value: "1", label: "Just me" }, { value: "5", label: "2 to 5" }, { value: "20", label: "More than 5" }] },
  { id: "billing", label: "Billing", question: "How do you charge?", hint: "You can choose differently for each order.", options: [{ value: "fixed", label: "Fixed price", description: "Agreed before the work starts" }, { value: "hours", label: "By the hour", description: "With a list of the hours" }] },
]

/** Asks one question at a time. Up to five steps, more belong on a page. */
export function DialogSetup({ trigger = <Button>Set up studio</Button>, title = "Set up your studio", steps = sample, finishLabel = "Finish setup", onFinish }: { trigger?: React.ReactNode; title?: string; steps?: SetupStep[]; finishLabel?: string; onFinish?: (answers: Record<string, string>) => void }) {
  const [open, setOpen] = React.useState(false)
  const [at, setAt] = React.useState(0)
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const step = steps[at], last = at === steps.length - 1
  const next = () => {
    if (!last) return setAt(at + 1)
    onFinish?.(answers)
    setOpen(false)
    toast.success("Your studio is ready")
  }
  return (
    <Dialog open={open} onOpenChange={(now) => { setOpen(now); if (now) { setAt(0); setAnswers({}) } }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title}>
        <DialogBody className="min-h-[340px] content-start gap-6">
          <StepBar steps={steps.map((item, index) => ({ label: item.label, status: index < at ? "done" : index === at ? "current" : "upcoming", progress: answers[item.id] ? 100 : 50 }))} />
          <div key={step.id} className="animate-fade">
            <h3 className="text-heading" id={`question-${step.id}`}>{step.question}</h3>
            {step.hint ? <p className="mt-0.5 text-muted-foreground">{step.hint}</p> : null}
            <ChoiceCards stack className="mt-4 gap-2" aria-labelledby={`question-${step.id}`} value={answers[step.id] ?? ""} onValueChange={(value) => setAnswers({ ...answers, [step.id]: value })}>
              {step.options.map((option) => <ChoiceCard key={option.value} value={option.value} title={option.label} description={option.description} />)}
            </ChoiceCards>
          </div>
        </DialogBody>
        <DialogFooter>{at > 0 ? <Button variant="ghost" onClick={() => setAt(at - 1)}>Back</Button> : null}<Button variant="primary" disabled={!answers[step.id]} onClick={next}>{last ? finishLabel : "Continue"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
