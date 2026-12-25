"use client"

import * as React from "react"
import { MapPinIcon } from "@heroicons/react/16/solid"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { DatePicker } from "./date-picker"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { IconInput, Input, Textarea } from "./input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { toast } from "./toast"

type Appointment = { title: string; date: Date; minutes: number; people: string[]; place: string; note: string }

export function DialogSchedule({ trigger = <Button>New appointment</Button>, people = ["Mara Vogt", "Jonas Reil", "Tuana Sari", "Emil Brandt"], defaultDate = new Date(2026, 11, 29, 9, 30), language = "en-GB", onCreate }: { trigger?: React.ReactNode; people?: string[]; defaultDate?: Date; language?: string; onCreate?: (appointment: Appointment) => void }) {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState(defaultDate)
  const [minutes, setMinutes] = React.useState("60")
  const [guests, setGuests] = React.useState([people[0]])
  const [error, setError] = React.useState<string>()
  const time = new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" })
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget), title = String(form.get("title")).trim()
    if (!title) return setError("Give the appointment a name, for example the customer.")
    onCreate?.({ title, date, minutes: Number(minutes), people: guests, place: String(form.get("place")), note: String(form.get("note")) })
    setOpen(false)
    toast.success("Appointment created")
  }
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setError(undefined) }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title="New appointment">
        <form noValidate onSubmit={submit} className="contents">
          <DialogBody>
            <Field label="Name" error={error}><Input name="title" autoFocus autoComplete="off" placeholder="e.g. Measuring at Café Linde" onChange={() => setError(undefined)} /></Field>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_132px]">
              <Field label="Date" hint={`Ends at ${time.format(new Date(date.getTime() + Number(minutes) * 60000))}.`}><DatePicker withTime language={language} value={date} onValueChange={setDate} /></Field>
              <Select value={minutes} onValueChange={setMinutes}><Field label="Length"><SelectTrigger><SelectValue /></SelectTrigger></Field><SelectContent><SelectItem value="30">30 min</SelectItem><SelectItem value="60">1 hour</SelectItem><SelectItem value="90">1.5 hours</SelectItem><SelectItem value="120">2 hours</SelectItem></SelectContent></Select>
            </div>
            <fieldset>
              <legend className="mb-1.5 text-sm font-strong text-muted-foreground">People</legend>
              <div className="flex flex-wrap gap-1.5">
                {people.map((name) => <button key={name} type="button" aria-pressed={guests.includes(name)} onClick={() => setGuests(guests.includes(name) ? guests.filter((guest) => guest !== name) : [...guests, name])} className="flex h-8 items-center gap-2 rounded-full border border-border bg-card pr-3 pl-1 text-sm text-muted-foreground outline-ring transition-colors hover:border-control focus-visible:outline-2 aria-pressed:border-foreground aria-pressed:text-foreground"><Avatar name={name} size="sm" />{name.split(" ")[0]}</button>)}
              </div>
            </fieldset>
            <Field label="Place"><IconInput name="place" icon={<MapPinIcon />} placeholder="Address or link to a call" /></Field>
            <Field label="Note"><Textarea name="note" placeholder="What should everyone bring?" /></Field>
          </DialogBody>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button type="submit" variant="primary">Create appointment</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
