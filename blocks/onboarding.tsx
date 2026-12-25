"use client"

import * as React from "react"
import { EllipsisHorizontalIcon, EyeSlashIcon, PlusIcon } from "@heroicons/react/16/solid"
import { BuildingStorefrontIcon, ClipboardDocumentListIcon, CreditCardIcon, UsersIcon } from "@heroicons/react/24/outline"

import { Button } from "./button"
import { Callout } from "./callout"
import { Checklist, type ChecklistProps, type ChecklistTask } from "./checklist"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./menu"
import { toast } from "./toast"

type OnboardingProps = Pick<ChecklistProps, "frame" | "numbered"> & { tasks?: ChecklistTask[]; defaultDone?: string[]; onDoneChange?: (done: string[]) => void }

export function Onboarding({ frame = "cards", numbered = true, tasks, defaultDone = ["studio"], onDoneChange }: OnboardingProps) {
  const [done, setDone] = React.useState(defaultDone)
  const [hidden, setHidden] = React.useState(false)
  const change = (next: string[]) => { setDone(next); onDoneChange?.(next) }
  const start = (id: string, label: string, icon?: React.ReactNode) => <Button size="sm" variant="primary" onClick={() => change([...done, id])}>{icon}{label}</Button>
  const list: ChecklistTask[] = tasks ?? [
    { id: "studio", title: "Name your studio", description: "The name and the web address your customers see.", icon: <BuildingStorefrontIcon /> },
    { id: "team", title: "Invite your team", description: "Everyone gets their own account and sees only what they need.", icon: <UsersIcon />, action: start("team", "Invite people", <PlusIcon />) },
    { id: "order", title: "Create the first order", description: "Add a customer, a date and a place. You can change all of it later.", icon: <ClipboardDocumentListIcon />, action: start("order", "Create order", <PlusIcon />) },
    { id: "payments", title: "Set up payments", description: "Connect your bank account and send invoices that customers pay online.", icon: <CreditCardIcon />, action: start("payments", "Connect account"), locked: !done.includes("order") },
  ]
  if (hidden) return <div className="grid justify-items-center gap-3 py-8 text-center text-muted-foreground">You can find the first steps again in the settings.<Button size="sm" onClick={() => setHidden(false)}>Show them now</Button></div>
  return (
    <div className="mx-auto grid w-full max-w-panel gap-4">
      <Checklist
        title="Set up your studio"
        description="Four steps, about ten minutes."
        tasks={list}
        done={done}
        onDoneChange={change}
        frame={frame}
        numbered={numbered}
        menu={<Menu><MenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="More"><EllipsisHorizontalIcon /></Button></MenuTrigger><MenuContent align="end"><MenuItem icon={<EyeSlashIcon />} onSelect={() => setHidden(true)}>Hide for now</MenuItem></MenuContent></Menu>}
      />
      <Callout title="Need a hand?" action={<Button size="sm" onClick={() => toast.success("We will call you today")}>Ask for a call</Button>}>We set it up together with you, free of charge.</Callout>
    </div>
  )
}
