"use client"

import * as React from "react"

import { Button } from "./button"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { ImageInput } from "./dropzone"
import { Field } from "./field"
import { Input } from "./input"
import { toast } from "./toast"

type Profile = { name: string; title: string; image?: string }

export function DialogProfile({ trigger = <Button>Edit profile</Button>, profile = { name: "Mara Vogt", title: "Planner" }, onSave }: { trigger?: React.ReactNode; profile?: Profile; onSave?: (profile: Profile, image?: File) => void }) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState(profile)
  const [file, setFile] = React.useState<File>()
  const [error, setError] = React.useState<string>()
  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!draft.name.trim()) return setError("Enter a name.")
    onSave?.(draft, file)
    setOpen(false)
    toast.success("Profile saved")
  }
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) { setDraft(profile); setFile(undefined); setError(undefined) } }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title="Edit profile">
        <form noValidate onSubmit={submit} className="contents">
          <DialogBody>
            <ImageInput name={draft.name} src={draft.image} onFile={setFile} className="mb-1" />
            <Field label="Name" error={error}><Input autoComplete="name" value={draft.name} onChange={(event) => { setDraft({ ...draft, name: event.target.value }); setError(undefined) }} /></Field>
            <Field label="Title" hint="Shows below the name on offers."><Input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></Field>
          </DialogBody>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button type="submit" variant="primary">Save profile</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
