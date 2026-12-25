"use client"

import * as React from "react"

import { Button } from "./button"
import { Checkbox, ChoiceLabel, Radio, RadioGroup } from "./choice"
import { Field } from "./field"
import { FormActions, FormGrid, FormSection } from "./form"
import { Input, Textarea } from "./input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { toast } from "./toast"

/** A long form in sections. layout="stack" puts the titles above the fields. */
export function FormProfile({ layout = "aside", onSave }: { layout?: "aside" | "stack"; onSave?: (data: FormData) => void }) {
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({})
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const found: typeof errors = {}
    if (!String(data.get("first")).trim()) found.first = "Enter your first name."
    if (!/^\S+@\S+\.\S+$/.test(String(data.get("email")))) found.email = "Enter a full email address, for example mara@studio.app."
    if (!String(data.get("workspace")).trim()) found.workspace = "Give the workspace a name."
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return (event.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus()
    onSave?.(data)
    toast.success("Changes saved")
  }
  return (
    <form noValidate onSubmit={submit} onChange={(event) => setErrors({ ...errors, [(event.target as unknown as HTMLInputElement).name]: undefined })} className="mx-auto w-full max-w-wide">
      <FormSection layout={layout} title="About you" description="Your team sees your name. Customers see it on offers.">
        <FormGrid>
          <Field label="First name" error={errors.first}><Input name="first" autoComplete="given-name" defaultValue="Mara" /></Field>
          <Field label="Last name"><Input name="last" autoComplete="family-name" defaultValue="Vogt" /></Field>
          <Field label="Email" error={errors.email} className="col-span-full"><Input name="email" type="email" autoComplete="email" defaultValue="mara@studio.app" /></Field>
          <Field label="Street and number" className="col-span-full"><Input name="street" autoComplete="street-address" placeholder="Lindenstraße 12" /></Field>
          <Field label="Postcode"><Input name="zip" autoComplete="postal-code" inputMode="numeric" placeholder="04109" /></Field>
          <Field label="City"><Input name="city" autoComplete="address-level2" placeholder="Leipzig" /></Field>
          <Field label="Role" hint="Only an owner can change roles." className="col-span-full"><Input disabled defaultValue="Planner" /></Field>
        </FormGrid>
      </FormSection>
      <FormSection layout={layout} title="Workspace" description="Applies to everyone in the workspace.">
        <FormGrid>
          <Field label="Name" error={errors.workspace}><Input name="workspace" defaultValue="Studio" /></Field>
          <Select name="visibility" defaultValue="private"><Field label="Who can see it"><SelectTrigger><SelectValue /></SelectTrigger></Field><SelectContent><SelectItem value="private">Only invited people</SelectItem><SelectItem value="company">Everyone in the company</SelectItem></SelectContent></Select>
          <Field label="Description" hint="Not visible to customers." className="col-span-full"><Textarea name="about" placeholder="What is this workspace for?" /></Field>
        </FormGrid>
      </FormSection>
      <FormSection layout={layout} title="Notifications" description="Choose what is worth an email.">
        <div className="grid gap-6">
          <fieldset><legend className="mb-3 font-strong">Send me an email about</legend><div className="grid gap-3"><ChoiceLabel control={<Checkbox name="requests" defaultChecked />}>New requests</ChoiceLabel><ChoiceLabel control={<Checkbox name="payments" defaultChecked />}>Payments that arrived</ChoiceLabel><ChoiceLabel control={<Checkbox name="members" />}>People who join</ChoiceLabel></div></fieldset>
          <fieldset><legend className="mb-3 font-strong">Summary</legend><RadioGroup name="summary" defaultValue="weekly" aria-label="Summary"><ChoiceLabel control={<Radio value="weekly" />}>Every Monday</ChoiceLabel><ChoiceLabel control={<Radio value="monthly" />}>Once a month</ChoiceLabel><ChoiceLabel control={<Radio value="never" />}>Never</ChoiceLabel></RadioGroup></fieldset>
        </div>
      </FormSection>
      <FormActions><Button type="reset" variant="ghost">Reset</Button><Button type="submit" variant="primary">Save changes</Button></FormActions>
    </form>
  )
}
