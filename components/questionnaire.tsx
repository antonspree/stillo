"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon } from "@heroicons/react/16/solid"
import { RadioGroup } from "radix-ui"

import { Button } from "./button"
import { cn } from "./cn"

type Question = {
  id: string
  question: string
  options: { value: string; label: string; description?: string }[]
  /** Several answers are possible. */
  multiple?: boolean
  /** A field for an answer of their own. On by default. */
  other?: boolean
}
/** picked holds the values, other the text. A skipped question is missing. */
type QuestionnaireAnswers = Record<string, { picked: string[]; other?: string }>

type QuestionnaireProps = Omit<React.ComponentProps<"div">, "children"> & {
  questions: Question[]
  /** Runs after the last question. Then show in the conversation what was chosen. */
  onDone: (answers: QuestionnaireAnswers) => void
  labels?: Partial<typeof words>
}

const words = { count: (at: number, all: number) => `Question ${at} of ${all}`, previous: "Previous question", next: "Next question", skip: "Skip", go: "Continue", done: "Done", other: "Something else", otherLabel: "Your own answer" }
const row = "group/option flex w-full items-center gap-3.5 py-2.5 pr-3.5 pl-2.5 text-left outline-ring transition-[background-color,box-shadow] squircle-lg hover:bg-muted focus-visible:outline-2 aria-checked:bg-muted aria-checked:shadow-[inset_0_0_0_1.5px_var(--foreground)]"
const digit = "grid size-7 shrink-0 place-items-center rounded-[8px] bg-accent font-sans text-caption font-semibold text-muted-foreground tabular-nums transition-colors group-aria-checked/option:bg-primary group-aria-checked/option:text-primary-foreground [&_svg]:size-4"

/** An assistant asks back before it starts, one question at a time. The number keys pick an answer. */
function Questionnaire({ questions, onDone, labels, className, ...props }: QuestionnaireProps) {
  const text = { ...words, ...labels }
  const [at, setAt] = React.useState(0)
  const [answers, setAnswers] = React.useState<QuestionnaireAnswers>({})
  const title = React.useId()
  const box = React.useRef<HTMLDivElement>(null)
  const { id, question, options, multiple, other = true } = questions[at]
  const { picked, other: own = "" } = answers[id] ?? { picked: [] }
  const last = at === questions.length - 1
  const ready = picked.length > 0 || own.trim().length > 0

  const save = (next: { picked: string[]; other?: string }) => setAnswers({ ...answers, [id]: next })
  const pick = (value: string) => save(multiple ? { picked: picked.includes(value) ? picked.filter((one) => one !== value) : [...picked, value], other: own } : { picked: [value] })
  const go = (skip?: boolean) => {
    const next = { ...answers }
    if (skip || !ready) delete next[id]
    else next[id] = { picked, ...(own.trim() ? { other: own.trim() } : {}) }
    setAnswers(next)
    if (last) onDone(next)
    else setAt(at + 1)
    // The question is new, the place on the page is not.
    box.current?.focus({ preventScroll: true })
  }
  const rows = options.map(({ value, label, description }, index) => {
    const inner = (
      <>
        <kbd className={digit}>{index + 1}</kbd>
        <span className="min-w-0 flex-1"><span className="block">{label}</span>{description ? <span className="block text-sm text-subtle-foreground">{description}</span> : null}</span>
      </>
    )
    return multiple ? <button key={value} type="button" role="checkbox" aria-checked={picked.includes(value)} onClick={() => pick(value)} className={row}>{inner}</button> : <RadioGroup.Item key={value} value={value} className={row}>{inner}</RadioGroup.Item>
  })

  return (
    <div
      ref={box}
      data-slot="questionnaire"
      role="group"
      aria-labelledby={title}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey) return
        const option = options[Number(event.key) - 1]
        if (option) { event.preventDefault(); pick(option.value) }
        else if (event.key === "Enter" && ready && event.target instanceof HTMLElement && !event.target.closest("[data-step]")) { event.preventDefault(); go() }
      }}
      className={cn("w-full border border-border bg-card p-5 text-card-foreground shadow-hover outline-none squircle-xl", className)}
      {...props}
    >
      {questions.length > 1 ? (
        <div data-step className="mb-1 flex items-center gap-0.5">
          <span className="flex-1 text-sm text-subtle-foreground tabular-nums">{text.count(at + 1, questions.length)}</span>
          <Button variant="ghost" size="icon-sm" aria-label={text.previous} disabled={at === 0} onClick={() => setAt(at - 1)}><ChevronLeftIcon /></Button>
          <Button variant="ghost" size="icon-sm" aria-label={text.next} disabled={last || !ready} onClick={() => go()}><ChevronRightIcon /></Button>
        </div>
      ) : null}
      <h3 id={title} aria-live="polite" className="mb-3.5 text-item">{question}</h3>
      {multiple ? <div role="group" aria-labelledby={title} className="grid gap-1">{rows}</div> : <RadioGroup.Root key={id} value={picked[0] ?? ""} onValueChange={pick} aria-labelledby={title} className="grid gap-1">{rows}</RadioGroup.Root>}
      {other ? (
        <label className={cn(row, "mt-1 cursor-text focus-within:bg-muted", own && "bg-muted shadow-[inset_0_0_0_1.5px_var(--foreground)]")}>
          <span className={cn(digit, own && "bg-primary text-primary-foreground")}><PencilIcon /></span>
          <input
            aria-label={text.otherLabel}
            placeholder={text.other}
            value={own}
            onChange={(event) => save({ picked: multiple ? picked : event.target.value ? [] : picked, other: event.target.value })}
            onKeyDown={(event) => { if (event.key === "Enter" && ready && !event.nativeEvent.isComposing) { event.preventDefault(); go() } }}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-subtle-foreground"
          />
        </label>
      ) : null}
      <div data-step className="mt-4 flex justify-between gap-2">
        <Button variant="ghost" onClick={() => go(true)}>{text.skip}</Button>
        <Button variant="primary" disabled={!ready} onClick={() => go()}>{last ? text.done : text.go}</Button>
      </div>
    </div>
  )
}

export { Questionnaire, type Question, type QuestionnaireAnswers }
