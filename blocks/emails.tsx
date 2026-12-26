"use client"

import * as React from "react"
import { ComputerDesktopIcon, DevicePhoneMobileIcon } from "@heroicons/react/16/solid"

import { cn } from "./cn"
import { EmailButton, EmailCode, EmailFrame, EmailImage, EmailLines, EmailSteps, EmailText, EmailTitle } from "./email"
import { Segment, SegmentItem } from "./segment"

type Mail = { name: string; subject: string; preview: string; content: React.ReactNode }

/** To send one, put its content into Email and run renderToStaticMarkup on your server. */
const samples: Mail[] = [
  {
    name: "Welcome", subject: "Good to have you here", preview: "Three things to get going.",
    content: <><EmailImage src="https://stilloui.com/samples/workshop.png" alt="Our workbench" /><EmailTitle>Hello Tuana, come on in</EmailTitle><EmailText>Your account is ready. This is how you get something out of it soon:</EmailText><EmailSteps steps={[{ title: "Tell us how you live", text: "Then sizes and delivery fit." }, { title: "Keep what you like", text: "Prices and kinds of wood stay saved." }, { title: "Ask before you order", text: "Mara is happy to look at your floor plan." }]} /><EmailButton href="https://example.com/home">Add your home</EmailButton></>,
  },
  {
    name: "Sign in", subject: "Your code: 482 915", preview: "It works for ten minutes.",
    content: <><EmailTitle>Your code to sign in</EmailTitle><EmailCode>482 915</EmailCode><EmailText>It works for ten minutes and only once. You did not try to sign in? Then delete this mail. Without the code nobody gets in.</EmailText></>,
  },
  {
    name: "Order", subject: "We start building", preview: "Your stool and your board are on the list.",
    content: <><EmailTitle>Thank you, we get going</EmailTitle><EmailText>Jonas builds your order. In about four weeks we write to find a day for the delivery.</EmailText><EmailLines lines={[{ title: "Stool Anna", text: "Oak, two pieces", price: "€378", image: "https://stilloui.com/samples/stool-oak.png" }, { title: "Cutting board", text: "Oak", price: "€58", image: "https://stilloui.com/samples/board-oak.png" }]} sums={[{ title: "Delivery", price: "€49" }]} total="€485" /><EmailButton href="https://example.com/order">Look at your order</EmailButton></>,
  },
  {
    name: "Reminder", subject: "One invoice is still open", preview: "€436, due since Monday.",
    content: <><EmailTitle>Did this slip through?</EmailTitle><EmailText>The invoice from 4 January is still open. If the money is on its way, forget this mail.</EmailText><EmailLines lines={[{ title: "Invoice 2027-014", text: "Due since 18 January", price: "€436" }]} /><EmailButton href="https://example.com/pay">Pay the invoice</EmailButton><EmailText>It does not work out right now? Just answer, and we find a way.</EmailText></>,
  },
  {
    name: "Invitation", subject: "Lena invites you", preview: "Plan Café Linde together.",
    content: <><EmailTitle>Lena Kurz wants to plan with you</EmailTitle><EmailText>In the project “Café Linde” you see plans, photos and the schedule. You can add files and ask questions.</EmailText><EmailButton href="https://example.com/join">Accept the invitation</EmailButton><EmailText small>The invitation works for a week. You do not know Lena? Then there is nothing to do.</EmailText></>,
  },
]

type EmailsProps = { mails?: Mail[]; brand?: React.ReactNode; footer?: React.ReactNode; defaultMail?: string }

export function Emails({ mails = samples, brand = "Zollstock", footer = "Zollstock, Werkhof 4, Leipzig. You get this mail because you have an account with us.", defaultMail }: EmailsProps) {
  const [name, setName] = React.useState(defaultMail ?? mails[0]?.name)
  const [width, setWidth] = React.useState("wide")
  const mail = mails.find((entry) => entry.name === name) ?? mails[0]
  if (!mail) return null
  return (
    <div className="mx-auto grid w-full max-w-[1088px] grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <nav aria-label="Mails">
        <h1 className="px-3.5 pb-5 text-title">Emails</h1>
        <ul className="grid gap-0.5 max-lg:flex max-lg:overflow-x-auto max-lg:[scrollbar-width:none]">
          {mails.map((entry) => <li key={entry.name} className="max-lg:shrink-0"><button type="button" aria-current={entry === mail || undefined} onClick={() => setName(entry.name)} className="block w-full px-3.5 py-2.5 text-left outline-ring transition-colors squircle-lg hover:bg-muted focus-visible:outline-2 aria-[current=true]:bg-accent"><span className="block font-strong">{entry.name}</span><span className="block truncate text-sm text-muted-foreground max-lg:hidden">{entry.subject}</span></button></li>)}
        </ul>
      </nav>
      <section aria-label="Preview" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="min-w-0"><p className="text-item">{mail.subject}</p><p className="text-sm text-muted-foreground">{mail.preview}</p></div>
          <Segment value={width} onValueChange={setWidth} aria-label="Width"><SegmentItem value="wide" aria-label="Computer"><ComputerDesktopIcon /></SegmentItem><SegmentItem value="slim" aria-label="Phone"><DevicePhoneMobileIcon /></SegmentItem></Segment>
        </div>
        {/* Mails stay light, just like in the inbox. */}
        <div data-theme="light" className="overflow-hidden border border-border bg-background squircle-xl"><div className={cn("mx-auto transition-[max-width] duration-400 ease-[cubic-bezier(0.2,0.9,0.25,1)] motion-reduce:transition-none", width === "slim" ? "max-w-[375px]" : "max-w-[660px]")}><EmailFrame brand={brand} footer={footer}>{mail.content}</EmailFrame></div></div>
      </section>
    </div>
  )
}
