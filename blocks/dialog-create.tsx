"use client"

import * as React from "react"

import { Button } from "./button"
import { Switch } from "./choice"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { Input } from "./input"
import { toast } from "./toast"

/** One name and one setting. For more fields use a page. */
export function DialogCreate({ trigger = <Button>New workspace</Button>, onCreate }: { trigger?: React.ReactNode; onCreate?: (data: { name: string; isPrivate: boolean }) => void }) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string>()
  const [isPrivate, setPrivate] = React.useState(false)
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name")).trim()
    if (!name) return setError("Give the workspace a name, for example your city.")
    onCreate?.({ name, isPrivate })
    setOpen(false)
    toast.success(`“${name}” created`)
  }
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setError(undefined) }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title="New workspace" description="A shared place for the orders and people of one location.">
        <form noValidate onSubmit={submit} className="contents">
          <DialogBody>
            <Field label="Name" error={error}><Input name="name" autoFocus autoComplete="off" placeholder="e.g. Studio Leipzig" onChange={() => setError(undefined)} /></Field>
            <label className="flex cursor-pointer items-center justify-between gap-4"><span><span className="block">Private</span><span className="block text-sm text-subtle-foreground">Only people you invite can find it.</span></span><Switch checked={isPrivate} onCheckedChange={setPrivate} /></label>
          </DialogBody>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button type="submit" variant="primary">Create workspace</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
