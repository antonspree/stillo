"use client"

import * as React from "react"
import { EnvelopeIcon, KeyIcon } from "@heroicons/react/16/solid"
import { EnvelopeOpenIcon } from "@heroicons/react/24/outline"

import { Button } from "./button"
import { Checkbox, ChoiceLabel } from "./choice"
import { cn } from "./cn"
import { EmptyState } from "./empty-state"
import { Field } from "./field"
import { IconInput, PasswordInput } from "./input"
import { Separator } from "./separator"

type SignInData = { method: "password" | "link" | "sso"; email: string; password?: string; remember?: boolean }

type SignInProps = {
  /** Logo of your app. */
  brand?: React.ReactNode
  title?: string
  description?: string
  /** The first one shows, the others are one click away. */
  methods?: SignInData["method"][]
  /** Accounts of other services. Add their official logo as icon. */
  providers?: { name: string; icon?: React.ReactNode; onSelect: () => void }[]
  frame?: "card" | "plain"
  /** Return a text to show it as an error. */
  onSubmit?: (data: SignInData) => Promise<string | void> | string | void
  signUpHref?: string
  resetHref?: string
}

const names = { password: "Use a password", link: "Email me a link instead", sso: "Single sign-on" }

export function SignIn({ brand, title = "Welcome back", description = "Sign in to your workspace.", methods = ["password", "link", "sso"], providers = [], frame = "card", onSubmit, signUpHref = "#", resetHref = "#" }: SignInProps) {
  const [method, setMethod] = React.useState(methods[0])
  const [error, setError] = React.useState<{ field: "email" | "password"; text: string }>()
  const [busy, setBusy] = React.useState(false)
  const [sentTo, setSentTo] = React.useState<string>()

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") ?? "").trim(), password = String(form.get("password") ?? "")
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError({ field: "email", text: "Enter your full email address, for example mara@studio.app." })
    if (method === "password" && !password) return setError({ field: "password", text: "Enter your password." })
    setBusy(true)
    const problem = await onSubmit?.({ method, email, ...(method === "password" ? { password, remember: form.get("remember") === "on" } : {}) })
    setBusy(false)
    if (problem) setError({ field: method === "password" ? "password" : "email", text: problem })
    else if (method === "link") setSentTo(email)
  }

  const box = cn("mx-auto w-full max-w-[400px]", frame === "card" && "border border-border bg-card p-7 squircle-xl max-sm:p-5")
  if (sentTo) return <div className={box}><EmptyState icon={<EnvelopeOpenIcon />} title="Check your inbox" description={`We sent a link to ${sentTo}. It works for 15 minutes.`} action={<Button onClick={() => setSentTo(undefined)}>Use another address</Button>} /></div>

  return (
    <div className={box}>
      {brand}
      <h1 className={cn("text-title", brand && "mt-5")}>{title}</h1>
      <p className="mt-1 text-muted-foreground">{description}</p>

      {providers.length ? (
        <>
          <div className={cn("mt-6 grid gap-2", providers.length === 2 && "sm:grid-cols-2")}>{providers.map((provider) => <Button key={provider.name} onClick={provider.onSelect}>{provider.icon}{providers.length === 1 ? `Continue with ${provider.name}` : provider.name}</Button>)}</div>
          <Separator className="my-5">or</Separator>
        </>
      ) : null}

      <form noValidate onSubmit={submit} onChange={() => setError(undefined)} className={cn("grid gap-4", !providers.length && "mt-6")}>
        <Field label={method === "sso" ? "Work email" : "Email"} error={error?.field === "email" ? error.text : undefined}><IconInput name="email" type="email" autoComplete="username" icon={<EnvelopeIcon />} placeholder="mara@studio.app" /></Field>
        {method === "password" ? (
          <>
            <div className="relative">
              <Field label="Password" error={error?.field === "password" ? error.text : undefined}><PasswordInput name="password" autoComplete="current-password" /></Field>
              <a href={resetHref} className="absolute top-0 right-0 rounded-sm text-sm text-brand outline-ring hover:underline focus-visible:outline-2">Forgot it?</a>
            </div>
            <ChoiceLabel control={<Checkbox name="remember" defaultChecked />}>Stay signed in</ChoiceLabel>
          </>
        ) : null}
        <Button type="submit" variant="primary" size="lg" disabled={busy}>{method === "password" ? "Sign in" : method === "link" ? "Send me a link" : "Continue to your company"}</Button>
        {methods.filter((other) => other !== method).map((other) => <Button key={other} variant="ghost" className="-mt-2" onClick={() => { setMethod(other); setError(undefined) }}>{other === "sso" ? <KeyIcon /> : null}{names[other]}</Button>)}
      </form>
      <p className="mt-5 text-center text-sm text-subtle-foreground">New here? <a href={signUpHref} className="rounded-sm font-strong text-foreground underline-offset-4 outline-ring hover:underline focus-visible:outline-2">Create an account</a></p>
    </div>
  )
}
