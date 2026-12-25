"use client"

import * as React from "react"

import { Button } from "./button"
import { Callout } from "./callout"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { Input, PasswordInput } from "./input"
import { toast } from "./toast"

type DialogDeleteProps = {
  trigger?: React.ReactNode
  /** What goes away. */
  name?: string
  kind?: string
  consequence?: string
  /** name asks to type the name, password asks for the password. */
  check?: "name" | "password"
  /** Return a text to show it as an error, for example for a wrong password. */
  onDelete?: (typed: string) => Promise<string | void> | string | void
}

/** For large things that are gone for good. For a single object use Confirm. */
export function DialogDelete({ trigger = <Button>Delete workspace</Button>, name = "Studio", kind = "workspace", consequence = "All orders, customers and invoices in it will be removed for everyone. This cannot be undone.", check = "password", onDelete }: DialogDeleteProps) {
  const [open, setOpen] = React.useState(false)
  const [typed, setTyped] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [busy, setBusy] = React.useState(false)
  const ready = check === "name" ? typed.trim() === name : typed.length > 0
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!ready) return
    setBusy(true)
    const problem = await onDelete?.(typed)
    setBusy(false)
    if (problem) return setError(problem)
    setOpen(false)
    toast.success(`“${name}” deleted`)
  }
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setTyped(""); setError(undefined) }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={`Delete “${name}”?`}>
        <form onSubmit={submit} className="contents">
          <DialogBody>
            <Callout tone="destructive" role="note">{consequence}</Callout>
            {check === "name" ? <Field label={`Type “${name}” to confirm`} error={error}><Input autoFocus autoComplete="off" value={typed} onChange={(event) => { setTyped(event.target.value); setError(undefined) }} /></Field> : <Field label="Your password" error={error}><PasswordInput autoFocus autoComplete="current-password" value={typed} onChange={(event) => { setTyped(event.target.value); setError(undefined) }} /></Field>}
          </DialogBody>
          <DialogFooter><DialogClose asChild><Button variant="ghost">Keep it</Button></DialogClose><Button type="submit" variant="destructive" disabled={!ready || busy}>Delete {kind}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
