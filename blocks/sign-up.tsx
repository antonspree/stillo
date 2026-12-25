"use client"

import * as React from "react"

import { Button } from "./button"
import { Checkbox, ChoiceLabel } from "./choice"
import { cn } from "./cn"
import { Field } from "./field"
import { Input, PasswordInput } from "./input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { toast } from "./toast"

type SignUpData = { first: string; last: string; email: string; password: string; role?: string; newsletter: boolean }

type SignUpProps = {
  brand?: React.ReactNode
  title?: string
  description?: string
  /** Leave it empty when you do not need the role. */
  roles?: string[]
  newsletter?: boolean
  frame?: "card" | "plain"
  termsHref?: string
  privacyHref?: string
  signInHref?: string
  /** Return errors by field name to show them. */
  onSubmit?: (data: SignUpData) => Promise<Partial<Record<keyof SignUpData, string>> | void> | void
}

const link = "rounded-sm font-strong text-foreground underline-offset-4 outline-ring hover:underline focus-visible:outline-2"

export function SignUp({ brand, title = "Create your account", description = "Free for 30 days. No credit card needed.", roles = ["Owner", "Planner", "Carpenter", "Office"], newsletter = true, frame = "card", termsHref = "#", privacyHref = "#", signInHref = "#", onSubmit }: SignUpProps) {
  const [errors, setErrors] = React.useState<Partial<Record<keyof SignUpData, string>>>({})
  const [busy, setBusy] = React.useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const get = (name: string) => String(form.get(name) ?? "").trim()
    const data: SignUpData = { first: get("first"), last: get("last"), email: get("email"), password: String(form.get("password") ?? ""), role: get("role") || undefined, newsletter: form.get("newsletter") === "on" }
    const found: typeof errors = {}
    if (!data.first) found.first = "Enter your first name."
    if (!data.last) found.last = "Enter your last name."
    if (!/^\S+@\S+\.\S+$/.test(data.email)) found.email = "Enter your full email address, for example mara@studio.app."
    if (data.password.length < 8) found.password = "Use at least 8 characters."
    if (Object.keys(found).length) return setErrors(found)
    setBusy(true)
    const problems = await onSubmit?.(data)
    setBusy(false)
    if (problems) setErrors(problems)
    else toast.success("Account created")
  }

  return (
    <div className={cn("mx-auto w-full max-w-[460px]", frame === "card" && "border border-border bg-card p-7 squircle-xl max-sm:p-5")}>
      {brand}
      <h1 className={cn("text-title", brand && "mt-5")}>{title}</h1>
      <p className="mt-1 text-muted-foreground">{description}</p>
      <form noValidate onSubmit={submit} onChange={(event) => setErrors({ ...errors, [(event.target as unknown as HTMLInputElement).name]: undefined })} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="First name" error={errors.first}><Input name="first" autoComplete="given-name" /></Field>
        <Field label="Last name" error={errors.last}><Input name="last" autoComplete="family-name" /></Field>
        <Field label="Email" error={errors.email} className="sm:col-span-2"><Input name="email" type="email" autoComplete="email" placeholder="mara@studio.app" /></Field>
        <Field label="Password" hint="At least 8 characters." error={errors.password} className="sm:col-span-2"><PasswordInput name="password" autoComplete="new-password" /></Field>
        {roles.length ? (
          <Select name="role" defaultValue={roles[0]}>
            <Field label="Your role" className="sm:col-span-2"><SelectTrigger><SelectValue /></SelectTrigger></Field>
            <SelectContent>{roles.map((role) => <SelectItem key={role} value={role}>{role}</SelectItem>)}</SelectContent>
          </Select>
        ) : null}
        {newsletter ? <ChoiceLabel className="sm:col-span-2" control={<Checkbox name="newsletter" />} description="Once a month. You can stop it any time.">Send me news and tips</ChoiceLabel> : null}
        <Button type="submit" variant="primary" size="lg" disabled={busy} className="sm:col-span-2">Create account</Button>
      </form>
      <p className="mt-4 text-center text-sm text-subtle-foreground">By creating an account you accept the <a href={termsHref} className={link}>terms</a> and the <a href={privacyHref} className={link}>privacy policy</a>.</p>
      <p className="mt-5 border-t border-border pt-5 text-center text-sm text-subtle-foreground">Already have an account? <a href={signInHref} className={link}>Sign in</a></p>
    </div>
  )
}
