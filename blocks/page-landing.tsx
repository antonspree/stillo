"use client"

import * as React from "react"
import { Bars3Icon, BellIcon, CalendarIcon, CheckCircleIcon, CheckIcon, DocumentTextIcon, ExclamationTriangleIcon, MagnifyingGlassIcon, PaperAirplaneIcon } from "@heroicons/react/16/solid"
import { RadioGroup } from "radix-ui"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion"
import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Button } from "./button"
import { cn } from "./cn"
import { Field } from "./field"
import { Input } from "./input"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./menu"
import { Ruler, RulerContent, RulerList, RulerTrigger } from "./ruler"

const links = [["How it works", "#how"], ["Assistant", "#assistant"], ["Questions", "#questions"]]
const questions = [
  ["Can I bring my old orders?", "Yes. Upload a table and Zollstock matches the columns. You see what goes where before anything is saved."],
  ["Does it work without a connection?", "On site it does. Sizes, photos and notes are kept and sent as soon as there is a signal again."],
  ["Who can see my data?", "Only your workshop. Customers see nothing but what you send them."],
  ["How do I stop?", "With one click at the end of the month. Before that you download everything as a table and as PDF."],
]
const woods = [
  { value: "oak", label: "Oak", description: "Hard and warm, 40 mm thick", price: "€3,860" },
  { value: "ash", label: "Ash", description: "Lighter and a little cheaper", price: "€3,520" },
  { value: "both", label: "Compare both", description: "Two prices in one offer", price: "€3,520 to €3,860" },
]

const lead = "text-[19px] leading-[29px] text-pretty text-muted-foreground max-sm:text-[17px] max-sm:leading-[26px]"
const big = "text-[38px] leading-[1.12] font-semibold tracking-[-0.025em] text-balance max-sm:text-title"
const frame = "min-w-0 border border-border bg-background squircle-xl"

function Scene({ value, title, text, children }: { value: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <RulerContent value={value} className="grid min-h-[400px] items-center gap-14 px-12 py-9 max-lg:gap-8 max-lg:px-8 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] max-md:min-h-[540px] max-md:content-start max-md:gap-6 max-sm:px-[18px] max-sm:py-6">
      <div><h2 className="text-[26px] leading-8 font-semibold tracking-[-0.02em]">{title}</h2><p className="mt-2.5 text-muted-foreground">{text}</p></div>
      {children}
    </RulerContent>
  )
}

const Did = ({ icon, title, text, done }: { icon: React.ReactNode; title: string; text: string; done?: boolean }) => <li className="flex gap-3"><span aria-hidden className={cn("grid size-6 shrink-0 place-items-center [&_svg]:size-4", done ? "text-success" : "text-subtle-foreground")}>{icon}</span><span><span className="block">{title}</span><span className="block text-sm text-subtle-foreground">{text}</span></span></li>

/** The counter seen from above. */
const Plan = () => (
  <svg role="img" aria-label="Floor plan of a counter, 3120 by 640 millimetres, 1480 deep on the right" viewBox="0 0 624 300" className="h-auto w-full">
    <g fill="none" stroke="currentColor"><path d="M40 60 560 52M40 60V270" strokeWidth="5" opacity=".25" /><path d="M66 84H520V236H430V160H66Z" strokeWidth="2" className="fill-card" /><path d="M66 100H504V236" opacity=".35" /></g>
    <path d="M66 262H520M66 255V269M520 255V269M548 84V236M541 84H555M541 236H555M250 100V160M243 100H257M243 160H257" strokeWidth="1.5" className="fill-none stroke-brand" />
    <g fontSize="15" fontWeight="600" className="fill-brand"><text x="293" y="288" textAnchor="middle">3120 mm</text><text x="268" y="135">640</text><text x="562" y="165">1480</text></g>
  </svg>
)

const Bar = ({ color, left, width, title, name }: { color: string; left: number; width: number; title: string; name: string }) => <div className="truncate rounded-[8px] px-[11px] py-[7px] text-sm" style={{ marginLeft: `${left}%`, width: `${width}%`, background: `color-mix(in oklab, var(--${color}) 20%, var(--card))` }}><span className="font-strong">{title}</span> <span className="text-muted-foreground">{name}</span></div>

type PageLandingProps = {
  brand?: React.ReactNode
  /** Runs with the address from the form at the end. */
  onStart?: (email: string) => void | Promise<void>
  onSignIn?: () => void
}

export function PageLanding({ brand = "Zollstock", onStart, onSignIn }: PageLandingProps) {
  const [station, setStation] = React.useState("measuring")
  const [wood, setWood] = React.useState("oak")
  const [state, setState] = React.useState<"idle" | "busy" | "sent">("idle")
  const [error, setError] = React.useState<string>()

  async function start(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem("email") as HTMLInputElement, email = field.value.trim()
    if (!/^\S+@\S+\.\S+$/.test(email)) { field.focus(); return setError("Enter your full email, for example name@workshop.com.") }
    setState("busy")
    try { await onStart?.(email); setState("sent") } catch { setState("idle"); setError("That did not work. Please try again.") }
  }

  return (
    <div id="top" className="px-12 text-foreground max-lg:px-8 max-sm:px-4 [&>*]:mx-auto [&>*]:max-w-[1088px]">
      <header className="flex h-[72px] items-center gap-7 max-sm:gap-3">
        <a href="#top" className="flex items-center gap-2.5 rounded-md text-lg font-semibold outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">
          <svg aria-hidden viewBox="0 0 28 28" className="size-7"><rect width="28" height="28" rx="8" className="fill-primary" /><path d="M7 19 12 9 16 19 21 9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-primary-foreground" /></svg>
          {brand}
        </a>
        <nav aria-label="Main" className="flex gap-6 max-md:hidden">{links.map(([name, href]) => <a key={href} href={href} className="rounded-sm font-strong text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4">{name}</a>)}</nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" className="max-md:hidden" onClick={onSignIn}>Sign in</Button>
          <Button variant="primary" asChild><a href="#start">Try it for free</a></Button>
          <Menu><MenuTrigger asChild><Button size="icon" aria-label="Menu" className="md:hidden"><Bars3Icon /></Button></MenuTrigger><MenuContent align="end">{links.map(([name, href]) => <MenuItem key={href} asChild><a href={href}>{name}</a></MenuItem>)}<MenuItem onSelect={onSignIn}>Sign in</MenuItem></MenuContent></Menu>
        </div>
      </header>

      <main>
        <section className="grid items-end gap-x-[72px] gap-y-7 pt-[72px] pb-14 md:grid-cols-2 max-sm:pt-10 max-sm:pb-10">
          <h1 className="text-[clamp(38px,5.2vw,64px)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">From measuring to invoice in one place</h1>
          <div className="grid justify-items-start gap-6">
            <p className={lead}>Zollstock takes every order of your workshop through five stations. You see what comes next, and nothing gets forgotten.</p>
            <div className="flex flex-wrap items-center gap-x-4.5 gap-y-2.5"><Button variant="primary" size="lg" asChild><a href="#start">Try it free for 30 days</a></Button><span className="text-sm text-subtle-foreground">No card, no contract</span></div>
          </div>
        </section>

        <section id="how" aria-label="The way of an order" className="scroll-mt-6 overflow-hidden border border-border bg-card shadow-hover squircle-xl">
          <Ruler value={station} onValueChange={setStation}>
            <RulerList aria-label="Stations"><RulerTrigger value="request">Request</RulerTrigger><RulerTrigger value="measuring">Measuring</RulerTrigger><RulerTrigger value="offer">Offer</RulerTrigger><RulerTrigger value="making">Making</RulerTrigger><RulerTrigger value="invoice">Invoice</RulerTrigger></RulerList>
            <Scene value="request" title="Everything arrives in one place" text="Mails, calls and the form on your website turn into requests in the same list.">
              <div className={cn(frame, "grid gap-4 p-5.5 max-sm:p-4")}>
                <div className="flex items-center gap-3"><Avatar name="Lena Kurz" /><div className="min-w-0 flex-1"><p className="font-strong">Lena Kurz</p><p className="text-sm text-subtle-foreground">Café Linde, today 08:12</p></div><Badge variant="brand">New</Badge></div>
                <p className="text-pretty">Hello, we need a new counter, about three metres long. The wall on the left is not quite straight. Could you come by in January?</p>
                <div className="flex flex-wrap gap-2"><Button size="sm" onClick={() => setStation("measuring")}><CalendarIcon />Suggest a date</Button><Button size="sm" onClick={() => setStation("offer")}><DocumentTextIcon />Write an offer</Button></div>
              </div>
            </Scene>
            <Scene value="measuring" title="Sizes with notes that stay" text="Sizes, photos and oddities are kept with the order. The workshop sees them right away.">
              <div className={cn(frame, "overflow-hidden")}><div className="px-6 pt-6 pb-2.5 max-sm:px-3"><Plan /></div><p className="flex items-center gap-2 border-t border-border px-5 py-3 text-sm"><ExclamationTriangleIcon aria-hidden className="size-4 shrink-0 text-warning" />Wall on the left is 2 cm off, plan a cover</p></div>
            </Scene>
            <Scene value="offer" title="The offer adds itself up" text="Sizes, the price of wood and your hours become an offer. You check it and send it off.">
              <div className={cn(frame, "p-5.5 max-sm:p-4")}>
                <ul className="grid gap-3.5"><Did icon={<DocumentTextIcon />} title="Read the sizes" text="3.12 m counter, one corner" /><Did icon={<MagnifyingGlassIcon />} title="Got the price of wood" text="Oak, 40 mm, today's price list" /><Did done icon={<CheckCircleIcon />} title="Wrote the offer" text="Two pages, ready to check" /></ul>
                <div className="mt-4.5 flex items-center gap-3.5 border border-border bg-card px-4 py-3.5 squircle-lg"><div className="min-w-0 flex-1"><p className="font-strong">Offer 2027-008</p><p className="text-sm text-subtle-foreground">Oak counter, delivery, setup</p></div><span className="text-[19px] font-semibold tabular-nums">€3,860</span></div>
              </div>
            </Scene>
            <Scene value="making" title="One plan that everyone sees" text="Drag a job to another day. Everyone involved hears about it at once.">
              <div className={cn(frame, "px-5 pt-4.5 pb-5.5 max-sm:px-3")}>
                <div aria-hidden className="grid grid-cols-5 border-b border-border pb-3 text-sm text-subtle-foreground"><span>Mon 11</span><span>Tue 12</span><span className="font-semibold text-foreground">Wed 13</span><span>Thu 14</span><span>Fri 15</span></div>
                <div className="grid gap-2 pt-3.5"><Bar color="chart-1" left={0} width={58} title="Cut the counter" name="Jonas" /><Bar color="chart-2" left={40} width={38} title="Surface" name="Mei" /><Bar color="chart-1" left={56} width={44} title="Set up Café Linde" name="Jonas" /><Bar color="chart-3" left={0} width={42} title="Measure practice" name="Aisha" /></div>
              </div>
            </Scene>
            <Scene value="invoice" title="Paid without having to ask" text="The invoice goes out with the handover. If it is forgotten, Zollstock sends a polite reminder.">
              <div className={cn(frame, "grid gap-4.5 p-5.5 max-sm:p-4")}>
                <div className="flex items-start justify-between gap-3"><div><p className="text-sm text-subtle-foreground">Invoice 2027-031</p><p className="text-[34px] leading-[42px] font-semibold tracking-[-0.02em] tabular-nums">€4,593.40</p></div><Badge variant="success"><CheckIcon />Paid</Badge></div>
                <ul className="grid gap-3.5 border-t border-border pt-4.5"><Did icon={<PaperAirplaneIcon />} title="Sent" text="On the day of the handover, 29 January" /><Did icon={<BellIcon />} title="Friendly reminder" text="After 14 days, all by itself" /><Did done icon={<CheckCircleIcon />} title="Paid" text="Two days later" /></ul>
              </div>
            </Scene>
          </Ruler>
        </section>

        <section id="assistant" className="grid scroll-mt-6 items-center gap-x-[88px] gap-y-10 pt-32 md:grid-cols-2 max-sm:pt-20">
          <div className="grid gap-3.5"><h2 className={big}>Asks before it guesses</h2><p className={lead}>When something is missing, the assistant asks one short question. You type a number and it goes on. So the offer holds nothing that nobody said.</p></div>
          <div className="border border-border bg-card p-5 shadow-hover squircle-xl">
            <p className="mb-1 text-sm text-subtle-foreground">Offer for Café Linde</p>
            <h3 id="landing-wood" className="mb-3.5 text-item font-semibold">Which wood should I price?</h3>
            <RadioGroup.Root aria-labelledby="landing-wood" value={wood} onValueChange={setWood} className="grid gap-1" onKeyDown={(event) => { const pick = woods[Number(event.key) - 1]; if (pick) setWood(pick.value) }}>
              {woods.map((item, index) => (
                <RadioGroup.Item key={item.value} value={item.value} className="group/wood flex w-full items-center gap-3.5 py-2.5 pr-3.5 pl-2.5 text-left outline-ring transition-[background-color,box-shadow] squircle-lg hover:bg-muted focus-visible:outline-2 data-[state=checked]:bg-muted data-[state=checked]:shadow-[inset_0_0_0_1.5px_var(--foreground)]">
                  <span aria-hidden className="grid size-7 place-items-center rounded-[8px] bg-accent text-caption font-semibold text-muted-foreground group-data-[state=checked]/wood:bg-primary group-data-[state=checked]/wood:text-primary-foreground">{index + 1}</span>
                  <span><span className="block">{item.label}</span><span className="block text-sm text-subtle-foreground">{item.description}</span></span>
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
            <p aria-live="polite" className="mt-4 flex justify-between gap-3 border-t border-border px-1 pt-3.5"><span className="text-muted-foreground">Price in the offer</span><span className="font-semibold tabular-nums">{woods.find((item) => item.value === wood)!.price}</span></p>
          </div>
        </section>

        <section id="questions" className="grid scroll-mt-6 items-start gap-x-[88px] gap-y-10 py-32 md:grid-cols-2 max-sm:py-20">
          <div className="grid gap-3.5"><h2 className={big}>What workshops want to know first</h2><p className={lead}>Yours is not here? Write to us, we answer the same day.</p></div>
          <Accordion frame="plain" type="single" collapsible defaultValue="0" className="border-y border-border">
            {questions.map(([question, answer], index) => <AccordionItem key={question} value={String(index)}><AccordionTrigger className="py-4.5 text-[17px]">{question}</AccordionTrigger><AccordionContent>{answer}</AccordionContent></AccordionItem>)}
          </Accordion>
        </section>

        <section id="start" className="flex scroll-mt-6 flex-wrap items-center justify-between gap-x-12 gap-y-7 bg-primary p-[clamp(28px,6vw,72px)] text-primary-foreground squircle-xl">
          <h2 className={cn(big, "max-w-[460px]")}>Start with the order that comes in today</h2>
          {state === "sent" ? <p role="status" className="flex items-center gap-2.5 text-lg"><CheckCircleIcon className="size-5" />The mail is on its way.</p> : (
            // The panel is dark in light mode and light in dark mode, the field inside is turned around with it.
            <form noValidate onSubmit={start} className="flex min-w-0 flex-[0_1_400px] flex-wrap items-start gap-2">
              <Field label={<span className="text-primary-foreground">Email</span>} error={error && <span className="text-primary-foreground">{error}</span>} className="min-w-0 flex-[1_1_220px] text-foreground [&_svg]:text-primary-foreground"><Input name="email" type="email" autoComplete="email" placeholder="name@workshop.com" className="h-12 px-4" onChange={() => setError(undefined)} /></Field>
              <Button type="submit" size="lg" disabled={state === "busy"} aria-busy={state === "busy"} className="bg-brand sm:mt-[26px] text-brand-foreground hover:bg-brand/88">Get started</Button>
            </form>
          )}
        </section>
      </main>

      <footer className="flex flex-wrap gap-x-6 gap-y-2 pt-8 pb-10 text-sm text-subtle-foreground">
        <span className="flex-1 basis-48">© {new Date().getFullYear()} {brand}</span>
        {["Imprint", "Privacy", "Contact"].map((name) => <a key={name} href="#top" className="rounded-sm outline-ring transition-colors hover:text-foreground focus-visible:outline-2">{name}</a>)}
      </footer>
    </div>
  )
}
