"use client"

import * as React from "react"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { Card } from "./card"
import { Step, Steps } from "./steps"
import { Textarea } from "./input"

type ActivityEntry = { id: string; who: string; image?: string; what: React.ReactNode; time: string; /** What someone wrote. */ note?: string }

const sample: ActivityEntry[] = [
  { id: "1", who: "Mara Vogt", what: "created the order", time: "3 days ago" },
  { id: "2", who: "Tuana Sari", what: "uploaded 12 photos", time: "2 days ago" },
  { id: "3", who: "Jonas Reil", what: "wrote a note", time: "2 hours ago", note: "The wall behind the counter is not straight. We need 2 cm more on the left side." },
  { id: "4", who: "Mara Vogt", what: <>changed the date to <span className="font-strong text-foreground">29 December</span></>, time: "5 min ago" },
]

/** What happened to an object, with a field to add a note. */
export function Activity({ entries: initial = sample, me = "Mara Vogt", onNote }: { entries?: ActivityEntry[]; me?: string; onNote?: (text: string) => void }) {
  const [entries, setEntries] = React.useState(initial)
  const [note, setNote] = React.useState("")
  const add = () => {
    const text = note.trim()
    if (!text) return
    setEntries([...entries, { id: crypto.randomUUID(), who: me, what: "wrote a note", time: "just now", note: text }])
    setNote("")
    onNote?.(text)
  }
  return (
    <section className="mx-auto w-full max-w-panel">
      <h2 className="mb-5 text-heading">Activity</h2>
      <Steps>
        {entries.map((entry) => (
          <Step key={entry.id} mark={<Avatar name={entry.who} src={entry.image} size="sm" />} title={<>{entry.who} <span className="font-normal text-muted-foreground">{entry.what}</span></>} time={entry.time}>
            {entry.note ? <Card className="px-3.5 py-2.5 text-muted-foreground">{entry.note}</Card> : null}
          </Step>
        ))}
        <Step mark={<Avatar name={me} size="sm" />} title={<span className="sr-only">Add a note</span>}>
          <form className="-mt-8 grid gap-2" onSubmit={(event) => { event.preventDefault(); add() }}>
            <Textarea aria-label="Add a note" placeholder="Add a note" value={note} onChange={(event) => setNote(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) add() }} />
            <div className="flex justify-end"><Button type="submit" size="sm" variant="primary" disabled={!note.trim()}>Add note</Button></div>
          </form>
        </Step>
      </Steps>
    </section>
  )
}
