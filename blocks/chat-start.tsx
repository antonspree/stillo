"use client"

import * as React from "react"
import { AdjustmentsHorizontalIcon, BoltIcon, CalendarDaysIcon, DocumentTextIcon, GlobeAltIcon, LinkIcon, PencilSquareIcon, SparklesIcon } from "@heroicons/react/16/solid"

import { MenuItem } from "./menu"
import { Prompt, PromptAdd, PromptMenu, PromptSuggestion, PromptSuggestions, PromptToggle, type PromptOption } from "./prompt"
import { toast } from "./toast"

const models: PromptOption[] = [
  { value: "auto", label: "Auto", description: "Picks what fits the question.", icon: <SparklesIcon /> },
  { value: "fast", label: "Fast", description: "Short answers right away.", icon: <BoltIcon /> },
  { value: "deep", label: "Thorough", description: "Thinks longer about hard questions.", icon: <AdjustmentsHorizontalIcon /> },
]
const ideas = [
  { label: "Write an offer", text: "Write an offer for a counter and a shelf wall at Café Linde.", icon: <DocumentTextIcon /> },
  { label: "Plan my week", text: "Plan my week with the open orders and suggest an order.", icon: <CalendarDaysIcon /> },
  { label: "Answer a customer", text: "Help me answer a customer who wants to move the date.", icon: <PencilSquareIcon /> },
]

/** The first thing people see: a question, a field and a few ideas. */
export function ChatStart({ title = "What are we working on?", description, onSend }: { title?: string; description?: string; onSend?: (text: string, options: { files: File[]; model: string; web: boolean }) => void }) {
  const [text, setText] = React.useState("")
  const [model, setModel] = React.useState("auto")
  const [web, setWeb] = React.useState(false)
  return (
    <div className="mx-auto grid w-full max-w-[680px] gap-5 px-4">
      <div className="text-center"><h1 className="text-title text-balance">{title}</h1>{description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}</div>
      <Prompt
        value={text}
        onValueChange={setText}
        files
        voice
        placeholder="Ask, or drop a file here"
        onSend={(message, files) => { if (onSend) onSend(message, { files, model, web }); else toast.success("Sent") }}
        tools={<><PromptAdd><MenuItem icon={<LinkIcon />} onSelect={() => setText(`${text}${text ? " " : ""}https://`)}>Add a link</MenuItem></PromptAdd><PromptToggle pressed={web} onPressedChange={setWeb}><GlobeAltIcon />Web</PromptToggle></>}
        end={<PromptMenu label="Model" options={models} value={model} onValueChange={setModel} />}
      />
      <PromptSuggestions>{ideas.map((idea) => <PromptSuggestion key={idea.label} onClick={() => setText(idea.text)}>{idea.icon}{idea.label}</PromptSuggestion>)}</PromptSuggestions>
    </div>
  )
}
