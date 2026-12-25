"use client"

import * as React from "react"
import { ChevronDownIcon, EnvelopeIcon } from "@heroicons/react/16/solid"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { Dialog, DialogBody, DialogContent, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { IconInput } from "./input"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "./menu"
import { toast } from "./toast"

type Member = { email: string; name?: string; image?: string; role: string; pending?: boolean }
const roles = [["Viewer", "Sees everything, changes nothing."], ["Editor", "Can create and change orders."], ["Owner", "Can do everything, also delete."]] as const
const sample: Member[] = [
  { email: "mara@studio.app", name: "Mara Vogt", role: "Owner" },
  { email: "jonas@studio.app", name: "Jonas Reil", role: "Editor" },
  { email: "tuana@studio.app", name: "Tuana Sari", role: "Viewer" },
]

export function DialogInvite({ trigger = <Button>Invite people</Button>, members: initial = sample, onChange }: { trigger?: React.ReactNode; members?: Member[]; onChange?: (members: Member[]) => void }) {
  const [members, setMembers] = React.useState(initial)
  const [typed, setTyped] = React.useState("")
  const [error, setError] = React.useState<string>()
  const change = (next: Member[]) => { setMembers(next); onChange?.(next) }
  function invite(event: React.FormEvent) {
    event.preventDefault()
    const list = typed.split(/[\s,;]+/).filter(Boolean)
    const wrong = list.find((email) => !/^\S+@\S+\.\S+$/.test(email)), known = list.find((email) => members.some((member) => member.email === email))
    if (!list.length) return setError("Enter at least one email address.")
    if (wrong) return setError(`“${wrong}” is not a full email address.`)
    if (known) return setError(`${known} is already here.`)
    change([...members, ...list.map((email) => ({ email, role: "Editor", pending: true }))])
    setTyped("")
    toast.success(list.length === 1 ? `Invited ${list[0]}` : `Invited ${list.length} people`)
  }
  const remove = (member: Member) => { const before = members; change(members.filter((other) => other !== member)); toast.success(`${member.name ?? member.email} removed`, { action: { label: "Undo", onClick: () => change(before) } }) }
  return (
    <Dialog onOpenChange={() => { setTyped(""); setError(undefined) }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title="Invite people">
        <DialogBody className="gap-5">
          <form noValidate onSubmit={invite} className="flex items-start gap-2">
            <Field label="Email" hint="Separate several with a comma." error={error} className="flex-1"><IconInput type="text" inputMode="email" autoComplete="off" autoFocus icon={<EnvelopeIcon />} placeholder="lena@studio.app" value={typed} onChange={(event) => { setTyped(event.target.value); setError(undefined) }} /></Field>
            <Button type="submit" variant="primary" className="mt-[26px]">Invite</Button>
          </form>
          <section>
            <h3 className="border-b border-border pb-2 text-sm font-strong text-muted-foreground">People with access</h3>
            <ul className="-mb-2">
              {members.map((member) => (
                <li key={member.email} className="flex items-center gap-3 py-2.5">
                  <Avatar name={member.name ?? member.email} src={member.image} />
                  <div className="min-w-0 flex-1"><p className="truncate">{member.name ?? member.email}</p><p className="truncate text-sm text-subtle-foreground">{member.pending ? "Invited" : member.email}</p></div>
                  <Menu>
                    <MenuTrigger asChild><Button variant="ghost" size="sm" aria-label={`Role of ${member.name ?? member.email}: ${member.role}`}>{member.role}<ChevronDownIcon /></Button></MenuTrigger>
                    <MenuContent align="end" className="w-60">
                      <MenuRadioGroup value={member.role} onValueChange={(role) => change(members.map((other) => other === member ? { ...other, role } : other))}>{roles.map(([role, text]) => <MenuRadioItem key={role} value={role} description={text}>{role}</MenuRadioItem>)}</MenuRadioGroup>
                      <MenuSeparator />
                      <MenuItem destructive onSelect={() => remove(member)}>Remove</MenuItem>
                    </MenuContent>
                  </Menu>
                </li>
              ))}
            </ul>
          </section>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
