"use client"

import * as React from "react"
import { ArrowPathIcon, ChatBubbleLeftIcon, CreditCardIcon, PhoneIcon, TruckIcon, WrenchScrewdriverIcon } from "@heroicons/react/16/solid"
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion"
import { controlStyles } from "./input"
import { cn } from "./cn"

type Topic = { id: string; title: string; description: string; icon?: React.ReactNode }
type Question = { id: string; topic: string; question: string; answer: string }

const sampleTopics: Topic[] = [
  { id: "delivery", title: "Delivery", description: "Dates and setting up", icon: <TruckIcon /> },
  { id: "returns", title: "Returns", description: "Send back and exchange", icon: <ArrowPathIcon /> },
  { id: "payment", title: "Payment", description: "Invoices and dates", icon: <CreditCardIcon /> },
  { id: "care", title: "Care", description: "Oil, stains, scratches", icon: <WrenchScrewdriverIcon /> },
]
const sampleQuestions: Question[] = [
  { id: "move", topic: "delivery", question: "Can I move my delivery?", answer: "Yes, until two days before. Open your order and pick a new day. After that please call us, because the van is already planned." },
  { id: "stairs", topic: "delivery", question: "Do you carry things up to the fourth floor?", answer: "Yes, also without a lift. Measure the narrowest spot on the stairs first. Below 80 cm a table does not fit, then we put it together in your home." },
  { id: "return", topic: "returns", question: "How do I return something?", answer: "Write to us within 30 days. We pick the piece up, and the money is back as soon as it stands in the workshop again." },
  { id: "custom", topic: "returns", question: "Does that count for things made to measure?", answer: "Sadly not. What we build to your sizes fits nobody else. We still repair it for a lifetime." },
  { id: "invoice", topic: "payment", question: "When do I have to pay the invoice?", answer: "Two weeks after everything is in place. The invoice comes by email on the day of the delivery." },
  { id: "stain", topic: "care", question: "What do I do about a water stain?", answer: "Rub it lightly with fine sandpaper along the grain, then add a little oil. After a day nothing is left to see." },
  { id: "oil", topic: "care", question: "How often do I have to oil?", answer: "A dining table once a year, a shelf almost never. When water no longer pearls off, it is time." },
]

type PageHelpProps = {
  title?: string
  placeholder?: string
  topics?: Topic[]
  questions?: Question[]
  /** Who answers when nothing fits. */
  contact?: { title: string; text: string; people?: string[]; label: string; href: string; note?: string }
  /** Runs when someone says if an answer helped. */
  onFeedback?: (id: string, helped: boolean) => void
}

/** Shows where the words were found. */
function Marked({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query) : -1
  return at < 0 ? text : <>{text.slice(0, at)}<mark className="rounded-[4px] bg-brand-subtle text-inherit">{text.slice(at, at + query.length)}</mark>{text.slice(at + query.length)}</>
}

export function PageHelp({
  title = "Where are you stuck?", placeholder = "For example: move my delivery", topics = sampleTopics, questions = sampleQuestions, onFeedback,
  contact = { title: "Rather talk to someone?", text: "Mara and Tuana are in the workshop and know every piece.", people: ["Mara Vogt", "Tuana Sari"], label: "Write a message", href: "#message", note: "Monday to Friday, 9 to 16" },
}: PageHelpProps) {
  const [search, setSearch] = React.useState("")
  const [topic, setTopic] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(questions[0]?.id ?? "")
  const [said, setSaid] = React.useState<Record<string, boolean>>({})
  const query = search.trim().toLowerCase()
  const found = questions.filter((entry) => (!topic || entry.topic === topic) && (!query || `${entry.question} ${entry.answer}`.toLowerCase().includes(query)))

  return (
    <div className="mx-auto w-full max-w-[1088px] pt-10 pb-16 max-sm:pt-5">
      <h1 className="text-[52px] leading-[1.06] font-semibold tracking-[-0.035em] text-balance max-sm:text-display">{title}</h1>
      <div role="search" className="relative mt-6 max-w-[680px]">
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-4.5 grid place-items-center text-subtle-foreground"><MagnifyingGlassIcon className="size-5" /></span>
        <input type="search" aria-label="Search the help" placeholder={placeholder} value={search} onChange={(event) => { setSearch(event.target.value); setTopic(null); setOpen("") }} className={cn(controlStyles, "h-14 rounded-xl pr-5 pl-12.5 text-item font-normal")} />
      </div>
      <div role="group" aria-label="Topics" className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3 max-sm:grid-cols-2">
        {topics.map((entry) => (
          <button key={entry.id} type="button" aria-pressed={topic === entry.id} onClick={() => { setTopic(topic === entry.id ? null : entry.id); setSearch(""); setOpen("") }} className="grid content-start justify-items-start gap-3 border border-border bg-card p-5 text-left outline-ring transition-[border-color,box-shadow] squircle-xl hover:border-control focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-foreground aria-pressed:shadow-[inset_0_0_0_1px_var(--foreground)] max-sm:p-4 [&_svg]:size-5">
            {entry.icon}<span><span className="block text-item">{entry.title}</span><span className="block text-sm text-muted-foreground">{entry.description}</span></span>
          </button>
        ))}
      </div>

      <div className="mt-14 grid items-start gap-x-18 gap-y-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <div className="flex items-baseline justify-between gap-3 pb-2"><h2 className="text-[24px] leading-8 font-semibold tracking-[-0.02em]">{query ? "Found" : topics.find((entry) => entry.id === topic)?.title ?? "Often asked"}</h2><span aria-live="polite" className="text-sm text-subtle-foreground">{found.length === 1 ? "One answer" : `${found.length} answers`}</span></div>
          <Accordion type="single" collapsible value={open} onValueChange={setOpen}>
            {found.map((entry) => (
              <AccordionItem key={entry.id} value={entry.id}>
                <AccordionTrigger><Marked text={entry.question} query={query} /></AccordionTrigger>
                <AccordionContent>
                  <p className="text-pretty text-muted-foreground"><Marked text={entry.answer} query={query} /></p>
                  <div className="flex min-h-8 items-center gap-1.5 pt-3.5">
                    <span aria-live="polite" className="mr-1 text-sm text-subtle-foreground">{entry.id in said ? (said[entry.id] ? "Good to hear." : "Thank you. We will write it more clearly.") : "Did this help?"}</span>
                    {entry.id in said ? null : [true, false].map((helped) => <Button key={String(helped)} size="sm" onClick={() => { setSaid({ ...said, [entry.id]: helped }); onFeedback?.(entry.id, helped) }}>{helped ? "Yes" : "No"}</Button>)}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          {found.length ? null : <div className="border-t border-border py-7"><p className="font-strong">Nothing about that here yet</p><p className="text-muted-foreground">Write to us. We answer and add it to this page.</p></div>}
        </section>
        <aside className="grid justify-items-start gap-4 border border-border bg-card p-6.5 squircle-xl">
          {contact.people ? <div className="flex gap-1">{contact.people.map((name) => <Avatar key={name} name={name} className="size-10 text-sm" />)}</div> : null}
          <div><h2 className="text-item font-semibold">{contact.title}</h2><p className="mt-1 text-muted-foreground">{contact.text}</p></div>
          <Button variant="primary" asChild><a href={contact.href}><ChatBubbleLeftIcon />{contact.label}</a></Button>
          {contact.note ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><PhoneIcon className="size-4" />{contact.note}</p> : null}
        </aside>
      </div>
    </div>
  )
}
