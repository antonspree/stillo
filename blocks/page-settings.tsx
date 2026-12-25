"use client"

import * as React from "react"
import { ClockIcon, DocumentTextIcon, InboxIcon, LockClosedIcon } from "@heroicons/react/16/solid"
import { TrashIcon as TrashOutline } from "@heroicons/react/24/outline"

import { Button } from "./button"
import { Switch } from "./choice"
import { Confirm } from "./confirm"
import { Field } from "./field"
import { Input, PrefixInput } from "./input"
import { List, ListButton, ListRow } from "./list"
import { Menu, MenuCheckboxItem, MenuContent, MenuTrigger } from "./menu"
import { Page, PageHeader, Section } from "./page"
import { TabNav, TabNavLink } from "./tabs"
import { toast } from "./toast"

const channels = ["Email", "Push", "SMS"]

function ChannelRow({ icon, label, initial }: { icon: React.ReactNode; label: string; initial: string[] }) {
  const [active, setActive] = React.useState(initial)
  return (
    <Menu>
      <MenuTrigger asChild>
        <ListButton icon={icon} value={active.length ? channels.filter((channel) => active.includes(channel)).join(", ") : "Off"}>{label}</ListButton>
      </MenuTrigger>
      <MenuContent align="end">
        {channels.map((channel) => (
          <MenuCheckboxItem key={channel} checked={active.includes(channel)} onCheckedChange={(on) => setActive(on ? [...active, channel] : active.filter((item) => item !== channel))}>
            {channel}
          </MenuCheckboxItem>
        ))}
      </MenuContent>
    </Menu>
  )
}

export function PageSettings() {
  return (
    <Page>
      <PageHeader title="Settings" className="mb-3.5" />
      <TabNav aria-label="Settings">
        <TabNavLink href="#" active>Account</TabNavLink>
        <TabNavLink href="#">Payment</TabNavLink>
        <TabNavLink href="#">Team</TabNavLink>
      </TabNav>

      <Section title="Your profile">
        <form className="grid max-w-panel gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); toast.success("Changes saved") }}>
          <Field label="First name"><Input name="first" autoComplete="given-name" defaultValue="Mara" /></Field>
          <Field label="Last name"><Input name="last" autoComplete="family-name" defaultValue="Vogt" /></Field>
          <Field label="Web address" className="sm:col-span-2"><PrefixInput name="slug" prefix="studio.app/" defaultValue="mara" /></Field>
          <div><Button type="submit" variant="primary">Save changes</Button></div>
        </form>
      </Section>

      <Section title="Notifications" description="Choose how you hear about new events.">
        <List>
          <ChannelRow icon={<InboxIcon />} label="New requests" initial={["Email", "Push"]} />
          <ChannelRow icon={<ClockIcon />} label="Reminders" initial={["Push"]} />
          <ChannelRow icon={<DocumentTextIcon />} label="Payments" initial={["Email"]} />
        </List>
      </Section>

      <Section title="Security">
        <List>
          <ListRow icon={<LockClosedIcon />} description="Asks for a code when you sign in on a new device." action={<Switch aria-label="Two-step sign-in" defaultChecked />}>Two-step sign-in</ListRow>
        </List>
      </Section>

      <Section title="Delete account" description="Removes your profile and all data for good.">
        <div>
          <Confirm
            trigger={<Button>Delete account</Button>}
            icon={<TrashOutline />}
            title="Delete your account?"
            description="Your profile, orders and invoices will be removed. This cannot be undone."
            confirmLabel="Delete account"
            cancelLabel="Keep account"
            destructive
            onConfirm={() => toast("This is a demo, nothing was deleted")}
          />
        </div>
      </Section>
    </Page>
  )
}
