"use client"

import * as React from "react"
import { BanknotesIcon, BellIcon, CheckCircleIcon, EnvelopeIcon, MinusIcon, PaperAirplaneIcon, PlusIcon, PrinterIcon } from "@heroicons/react/16/solid"

import { Badge } from "./badge"
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "./breadcrumb"
import { Button } from "./button"
import { Switch } from "./choice"
import { cn } from "./cn"
import { Field } from "./field"
import { IconInput } from "./input"
import { List, ListRow } from "./list"
import { Progress } from "./progress"
import { Step, Steps } from "./steps"
import { toast } from "./toast"

type Line = { id: string; name: string; description?: string; amount: number; /** For example "h". */ unit?: string; price: number }
type Invoice = {
  number: string
  issued: Date
  due: Date
  from: { name: string; description?: string; lines: string[] }
  to: { name: string; email: string; lines: string[] }
  lines: Line[]
  /** 0.19 is 19 percent. */
  tax: number
  note?: string
}
type Entry = { kind: "sent" | "payment" | "reminder" | "paid"; title: string; date: Date }

const sample: Invoice = {
  number: "2027-031",
  issued: new Date(2027, 0, 29),
  due: new Date(2027, 1, 12),
  from: { name: "Studio Vogt", description: "Furniture and interiors", lines: ["Werkhof 4, 04177 Leipzig", "studio@vogt.example", "Tax number [YOUR NUMBER]"] },
  to: { name: "Café Linde", email: "lena@cafe-linde.example", lines: ["Lena Kurz", "Lindenstraße 12", "04109 Leipzig"] },
  lines: [
    { id: "counter", name: "Counter, solid oak", description: "3.12 m, 40 mm, oiled", amount: 1, price: 2480 },
    { id: "cover", name: "Cover for the slanted wall", description: "On the left, made to measure", amount: 1, price: 180 },
    { id: "setup", name: "Delivery and setup", description: "Two people, per hour", amount: 12, unit: "h", price: 100 },
  ],
  tax: 0.19,
  note: "Please transfer the amount to [YOUR IBAN] by 12 February. Thank you for the lovely order.",
}

const marks = { sent: <PaperAirplaneIcon />, payment: <BanknotesIcon />, reminder: <BellIcon />, paid: <CheckCircleIcon className="text-success" /> }
const cents = (value: number) => Math.round(value * 100) / 100

type PageInvoiceProps = {
  invoice?: Invoice
  /** Money that already came in. Together with sent for an invoice that is on its way. */
  paid?: number
  sent?: boolean
  history?: Entry[]
  currency?: string
  language?: string
  onSend?: (invoice: Invoice, remind: boolean) => void
  onPayment?: (amount: number) => void
  onRemind?: () => void
}

export function PageInvoice({ invoice: given = sample, paid: firstPaid = 0, sent: firstSent = false, history: firstHistory = [], currency = "EUR", language = "en-GB", onSend, onPayment, onRemind }: PageInvoiceProps) {
  const [invoice, setInvoice] = React.useState(given)
  const [sent, setSent] = React.useState(firstSent)
  const [paid, setPaid] = React.useState(firstPaid)
  const [history, setHistory] = React.useState(firstHistory)
  const [remind, setRemind] = React.useState(true)
  const [reminded, setReminded] = React.useState(false)
  const [amount, setAmount] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string>()

  const money = new Intl.NumberFormat(language, { style: "currency", currency })
  const plain = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const day = new Intl.DateTimeFormat(language, { day: "numeric", month: "long", year: "numeric" })
  const comma = plain.formatToParts(1.5).find((part) => part.type === "decimal")!.value
  /** Reads the number the way it is written in the language. */
  const read = (value: string) => Number(value.replace(comma === "," ? /[.\s]/g : /[,\s]/g, "").replace(comma, "."))
  const net = cents(invoice.lines.reduce((sum, line) => sum + line.amount * line.price, 0)), tax = cents(net * invoice.tax), sum = cents(net + tax), open = Math.max(0, cents(sum - paid))
  const done = sent && open === 0
  const note = (kind: Entry["kind"], title: string) => setHistory((list) => [...list, { kind, title, date: new Date() }])

  const change = (id: string, by: number) => setInvoice({ ...invoice, lines: invoice.lines.map((line) => (line.id === id ? { ...line, amount: Math.max(0, line.amount + by) } : line)) })
  function send() {
    setSent(true)
    note("sent", `Sent to ${invoice.to.name}`)
    onSend?.(invoice, remind)
    toast.success("Invoice sent")
  }
  function book(event: React.FormEvent) {
    event.preventDefault()
    const value = cents(read(amount ?? ""))
    if (!(value > 0)) return setError("Enter the amount that came in, for example 100.")
    if (value > open) return setError(`Only ${money.format(open)} is still open.`)
    setPaid(cents(paid + value))
    setAmount(null)
    note(value === open ? "paid" : "payment", value === open ? "Paid in full" : `Payment of ${money.format(value)}`)
    onPayment?.(value)
  }
  function ask() {
    setReminded(true)
    note("reminder", "Friendly reminder sent")
    onRemind?.()
  }

  return (
    <div className="mx-auto grid w-full max-w-[1088px] gap-7 print:block">
      <header className="flex flex-wrap items-end gap-x-6 gap-y-4 print:hidden">
        <div className="min-w-0 flex-1 basis-72">
          <Breadcrumb className="-ml-[7px]"><BreadcrumbLink href="#">Invoices</BreadcrumbLink><BreadcrumbPage>{invoice.to.name}</BreadcrumbPage></Breadcrumb>
          <div className="mt-1.5 flex flex-wrap items-center gap-3"><h1 className="text-title">Invoice {invoice.number}</h1><Badge variant={done ? "success" : sent ? "brand" : "neutral"}>{done ? "Paid" : !sent ? "Draft" : paid > 0 ? "Partly paid" : "Open"}</Badge></div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => print()}><PrinterIcon />Print</Button>
          {!sent ? <Button variant="primary" onClick={send}>Send invoice</Button> : null}
          {sent && !done ? <Button variant="primary" aria-expanded={amount !== null} onClick={() => { setError(undefined); setAmount(amount === null ? plain.format(open) : null) }}>Add payment</Button> : null}
        </div>
      </header>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px] print:block">
        {/* Paper stays white in dark mode, just like the PDF. */}
        <article data-theme="light" className="grid gap-10 rounded-lg bg-card px-14 pt-13 pb-11 text-foreground shadow-[var(--elevation-hover),0_0_0_1px_var(--border)] max-sm:gap-8 max-sm:px-5 max-sm:py-7 print:p-0 print:shadow-none">
          <div className="flex flex-wrap justify-between gap-6">
            <div className="flex items-center gap-3">
              <span aria-hidden className="grid size-10 place-items-center bg-primary text-lg font-semibold text-primary-foreground squircle-md">{invoice.from.name[0]}</span>
              <div><p className="font-strong">{invoice.from.name}</p><p className="text-sm text-subtle-foreground">{invoice.from.description}</p></div>
            </div>
            <address className="text-right text-sm text-muted-foreground not-italic max-sm:text-left">{invoice.from.lines.map((line) => <span key={line} className="block">{line}</span>)}</address>
          </div>
          <dl className="grid grid-cols-3 gap-5 max-sm:grid-cols-2">
            <div className="max-sm:col-span-2"><dt className="text-caption text-subtle-foreground">To</dt><dd className="mt-1"><span className="block font-strong">{invoice.to.name}</span>{invoice.to.lines.map((line) => <span key={line} className="block text-sm text-muted-foreground">{line}</span>)}</dd></div>
            <div><dt className="text-caption text-subtle-foreground">Date</dt><dd className="mt-1">{day.format(invoice.issued)}</dd></div>
            <div><dt className="text-caption text-subtle-foreground">Due</dt><dd className="mt-1">{day.format(invoice.due)}</dd></div>
          </dl>
          <table className="w-full border-collapse max-sm:text-sm">
            <thead><tr className="border-b border-border text-caption text-subtle-foreground"><th scope="col" className="pb-2 text-left font-normal">Service</th><th scope="col" className="pb-2 pl-3 text-right font-normal">Quantity</th><th scope="col" className="pb-2 pl-3 text-right font-normal max-sm:hidden">Each</th><th scope="col" className="pb-2 pl-3 text-right font-normal">Total</th></tr></thead>
            <tbody className="divide-y divide-border border-b border-border">
              {invoice.lines.map((line) => (
                <tr key={line.id} className="align-top">
                  <th scope="row" className="py-3 text-left font-normal"><span className="block font-strong">{line.name}</span>{line.description ? <span className="block text-sm text-subtle-foreground">{line.description}</span> : null}</th>
                  <td className="py-3 pl-3 text-right whitespace-nowrap tabular-nums">
                    {sent ? null : <Stepper label={`Less: ${line.name}`} disabled={line.amount === 0} onClick={() => change(line.id, -1)}><MinusIcon /></Stepper>}
                    <span className={cn(!sent && "inline-block min-w-10 text-center print:min-w-0")}>{line.amount.toLocaleString(language)}{line.unit ? ` ${line.unit}` : ""}</span>
                    {sent ? null : <Stepper label={`More: ${line.name}`} onClick={() => change(line.id, 1)}><PlusIcon /></Stepper>}
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap tabular-nums max-sm:hidden">{money.format(line.price)}</td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap tabular-nums">{money.format(line.amount * line.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="-mt-6 grid grid-cols-[1fr_auto] gap-y-2.5 text-right tabular-nums [&>dt]:text-left">
            <dt>Net</dt><dd>{money.format(net)}</dd>
            <dt>VAT {(invoice.tax * 100).toLocaleString(language)}%</dt><dd>{money.format(tax)}</dd>
            <dt className="pt-1 text-item font-semibold">Total</dt><dd className="pt-1 text-item font-semibold">{money.format(sum)}</dd>
          </dl>
          {invoice.note ? <p className="text-sm text-pretty text-muted-foreground">{invoice.note}</p> : null}
        </article>

        <aside className="grid gap-3.5 max-lg:order-first print:hidden">
          <section aria-label="Amount" className="grid gap-3.5 border border-border bg-card p-5 squircle-xl">
            <div><p className="text-sm text-subtle-foreground">{!sent ? "Invoice total" : done ? "Paid" : "Still open"}</p><p aria-live="polite" className="text-[30px] leading-[38px] font-semibold tracking-[-0.02em] tabular-nums">{money.format(sent && !done ? open : sum)}</p></div>
            {sent ? <Progress label="Paid" value={paid} max={sum} tone="success" /> : null}
            <p className="text-sm text-muted-foreground">{!sent ? "Change the quantities, the total follows." : done ? "Everything is in. Nothing left to do here." : `${paid > 0 ? `${money.format(paid)} of ${money.format(sum)} came in. ` : ""}Due on ${day.format(invoice.due)}.`}</p>
            {amount !== null && !done ? (
              <form noValidate onSubmit={book} className="grid gap-2.5 border-t border-border pt-3.5">
                <Field label="Came in" error={error}><IconInput autoFocus inputMode="decimal" value={amount} onChange={(event) => { setAmount(event.target.value); setError(undefined) }} end={<span className="pr-2 text-subtle-foreground">{currency}</span>} /></Field>
                <div className="flex gap-1.5"><Button size="sm" onClick={() => setAmount(plain.format(cents(open / 2)))}>Half</Button><Button size="sm" onClick={() => setAmount(plain.format(open))}>Everything</Button></div>
                <Button type="submit" variant="primary">Save payment</Button>
              </form>
            ) : null}
          </section>
          {!sent ? (
            <List>
              <ListRow icon={<EnvelopeIcon />} description={invoice.to.email}>By email</ListRow>
              <ListRow icon={<BellIcon />} description="14 days after the due date" action={<Switch aria-label="Friendly reminder" checked={remind} onCheckedChange={setRemind} />}>Friendly reminder</ListRow>
            </List>
          ) : (
            <section aria-label="History" className="border border-border bg-card p-5 squircle-xl">
              <h2 className="mb-3.5 font-strong">History</h2>
              <Steps className="[&_li]:pb-4 [&_li:last-child]:pb-0">{history.map((entry, index) => <Step key={index} mark={<span className="text-subtle-foreground [&_svg]:size-4">{marks[entry.kind]}</span>} title={<span className="font-normal">{entry.title}</span>} description={day.format(entry.date)} />)}</Steps>
              {done ? null : <Button className="mt-4 w-full" disabled={reminded} onClick={ask}>{reminded ? "Reminder sent" : "Send a friendly reminder"}</Button>}
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}

const Stepper = ({ label, ...props }: React.ComponentProps<"button"> & { label: string }) => <button type="button" aria-label={label} className="inline-grid size-[26px] place-items-center rounded-[8px] bg-muted align-middle text-muted-foreground outline-ring transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-45 print:hidden [&_svg]:size-4" {...props} />
