import * as React from "react"
import { ArrowPathIcon, ArrowRightIcon, CalendarDaysIcon, CheckIcon, ClockIcon, InboxIcon, MapPinIcon, PlusIcon, Square2StackIcon } from "@heroicons/react/16/solid"

import { PageList } from "../../blocks/page-list"
import { Preview } from "./blocks"
import { Avatar, AvatarGroup } from "../../components/avatar"
import { Badge } from "../../components/badge"
import { Button } from "../../components/button"
import { Card } from "../../components/card"
import { Switch } from "../../components/choice"
import { Calendar } from "../../components/date-picker"
import { List, ListRow } from "../../components/list"
import { Segment, SegmentItem } from "../../components/segment"
import { Skeleton } from "../../components/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/table"
import { toast } from "../../components/toast"
import { Command, copy } from "./command"
import { reveal } from "./reveal"
import { createWater } from "./water"

const GITHUB = "https://github.com/antonspree/stillo"
const NPM = "https://www.npmjs.com/package/stillo"
const wrap = "mx-auto w-full max-w-[1120px] px-4 sm:px-6"
const bigTitle = "text-[clamp(30px,4.4vw,46px)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance"

/* ---------- Hero ---------- */

function OrderCard() {
  return (
    <Card className="w-72 shadow-popover">
      <span className="block text-subtle-foreground">09:30</span>
      <span className="mt-0.5 mb-1.5 block text-item">Measuring at Café Linde</span>
      <span className="flex items-center gap-2 text-sm text-muted-foreground"><MapPinIcon className="size-4" />Lindenstraße 12</span>
      <span className="mt-3 flex items-center gap-2"><Badge variant="success"><CheckIcon />Confirmed</Badge><AvatarGroup people={[{ name: "Mara Vogt" }, { name: "Jonas Reil" }]} /></span>
    </Card>
  )
}

function CalendarCard() {
  const [day, setDay] = React.useState(new Date(2026, 11, 29))
  return <Card className="w-auto p-3 shadow-popover"><Calendar mode="single" required selected={day} onSelect={setDay} defaultMonth={day} /></Card>
}

function SettingsCard() {
  return (
    <List className="w-76 shadow-popover">
      <ListRow icon={<ClockIcon />} action={<Switch aria-label="Reminders" defaultChecked />}>Reminders</ListRow>
      <ListRow icon={<InboxIcon />} action={<Switch aria-label="New requests" />}>New requests</ListRow>
    </List>
  )
}

function ViewCard() {
  return <div className="bg-card p-1.5 shadow-popover squircle-lg"><Segment defaultValue="week" aria-label="Period"><SegmentItem value="day">Day</SegmentItem><SegmentItem value="week">Week</SegmentItem><SegmentItem value="month">Month</SegmentItem></Segment></div>
}

function InvoiceCard() {
  return (
    <div className="flex w-76 items-center gap-2.5 border border-border bg-popover py-2.5 pr-2.5 pl-3.5 text-sm shadow-popover squircle-lg">
      <CheckIcon className="size-4" /><span className="flex-1">Invoice sent</span>
      <Button variant="ghost" size="sm" onClick={() => toast("Sending cancelled")}>Undo</Button>
    </div>
  )
}

function Hero({ dark }: { dark: boolean }) {
  const host = React.useRef<HTMLElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const water = createWater(host.current!, canvas.current!)
    return water.destroy
  }, [])
  const words = "Quiet interfaces for React.".split(" ")
  return (
    <section ref={host} className="relative isolate overflow-hidden xl:min-h-[min(860px,calc(100svh-57px))]">
      <canvas ref={canvas} className="absolute inset-0 -z-10 size-full" aria-hidden />
      <div className={`${wrap} flex flex-col items-center pt-20 pb-10 text-center max-sm:pt-14 xl:min-h-[inherit] xl:justify-center xl:py-24`}>
        <div data-words className="flex flex-col items-center">
        <h1 className="max-w-[11ch] text-[clamp(46px,7vw,84px)] leading-[0.98] font-semibold tracking-[-0.045em]">
          {words.map((word, index) => <React.Fragment key={word}><span className="word" style={{ animationDelay: `${120 + index * 110}ms` }}>{word}</span>{" "}</React.Fragment>)}
        </h1>
        <p className="mt-6 max-w-[44ch] text-lg text-muted-foreground max-sm:text-base">78 components and 38 blocks, copied into your project as plain source. Your AI tools get the rules along with them, and phones get their own set.</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <Button variant="primary" size="lg" className="font-mono text-base tracking-tight" onClick={() => copy("npx stillo init")}><Square2StackIcon />npx stillo init</Button>
          <Button size="lg" asChild><a href="#components">See components</a></Button>
        </div>
        <a href="https://www.producthunt.com/products/stillo?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-stillo" target="_blank" rel="noopener noreferrer" className="mt-7 rounded-[10px] outline-offset-4 outline-ring focus-visible:outline-2">
          <img key={String(dark)} width={250} height={54} className="block h-[54px] w-[250px]" alt="Stillo on Product Hunt: Quiet React components you own, with rules for your AI" src={`https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1384299&theme=${dark ? "dark" : "light"}`} />
        </a>
      </div>
      {/* Around the title on wide screens, below it everywhere else. */}
      <div className="flex flex-wrap items-center justify-center gap-4 px-4 pb-24 xl:pointer-events-none xl:absolute xl:inset-0 xl:block xl:p-0 xl:*:pointer-events-auto xl:*:absolute">
        <div data-float="1.1" data-turn="-4" className="top-[13%] left-[max(24px,calc(50%-620px))]"><OrderCard /></div>
        <div data-float="0.7" data-turn="3" className="bottom-[17%] left-[max(40px,calc(50%-570px))]"><SettingsCard /></div>
        <div data-float="1.3" data-turn="4" className="top-[11%] right-[max(24px,calc(50%-610px))]"><CalendarCard /></div>
        <div data-float="0.8" data-turn="-3" className="right-[max(32px,calc(50%-560px))] bottom-[15%] max-xl:hidden"><InvoiceCard /></div>
        <div data-float="0.5" data-turn="-2" className="bottom-[6%] left-[calc(50%-120px)] max-xl:hidden"><ViewCard /></div>
      </div>
    </section>
  )
}

/* ---------- Loud or quiet ---------- */

const rows = [["Café Linde", "€4,820", "Confirmed"], ["Dr. Seidel", "€1,260", "Waiting"], ["Buchhandlung Ost", "€940", "Confirmed"]] as const

function LoudScreen() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#fff3d6] p-4 text-[#1b1036] sm:p-7" style={{ fontFamily: "Verdana, Geneva, sans-serif" }}>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#7a1fd1] p-3 text-white">
        <b className="text-xl sm:text-2xl">ORDERS!!!</b>
        <span className="flex gap-1.5 text-xs font-bold"><i className="rounded bg-[#ff2e63] px-2.5 py-2 not-italic">+ NEW</i><i className="rounded bg-[#00b86b] px-2.5 py-2 not-italic">EXPORT</i><i className="rounded bg-[#ff8a00] px-2.5 py-2 not-italic max-sm:hidden">PRINT</i></span>
      </div>
      <div className="my-3 grid grid-cols-3 gap-2 text-center text-xs font-bold text-white">
        {[["3", "TOTAL", "#0072ff"], ["67%", "RATE", "#ff2e63"], ["€7,020", "SUM", "#00b86b"]].map(([number, label, color]) => <div key={label} className="rounded-lg border-4 border-white p-2 shadow-lg" style={{ background: color }}><div className="text-lg sm:text-2xl">{number}</div>{label}</div>)}
      </div>
      {rows.map(([name, sum, state], index) => (
        <div key={name} className="mb-2 flex items-center gap-2 border-2 border-[#1b1036] p-2 text-[13px] shadow-[4px_4px_0_#1b1036]" style={{ background: index % 2 ? "#c9f4ff" : "#ffe14d" }}>
          <b className="min-w-0 flex-1 truncate underline">{name}</b><b className="text-[#d10036]">{sum}</b>
          <span className="rounded-full px-2 py-1 text-[11px] font-bold text-white max-sm:hidden" style={{ background: state === "Waiting" ? "#c24a00" : "#007a47" }}>{state.toUpperCase()}</span>
          <span className="flex gap-1 text-[11px] font-bold text-white"><i className="bg-[#0072ff] px-1.5 py-1 not-italic">EDIT</i><i className="bg-[#d10036] px-1.5 py-1 not-italic">DELETE</i></span>
        </div>
      ))}
    </div>
  )
}

function QuietScreen() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-background p-4 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3"><span className="text-title">Orders</span><Button variant="primary" size="sm" tabIndex={-1}><PlusIcon />New</Button></div>
      <div className="grid gap-3">
        {rows.map(([name, sum, state]) => (
          <Card key={name} className="flex items-center gap-3">
            <span className="min-w-0 flex-1"><span className="block truncate text-item">{name}</span><span className="text-sm text-subtle-foreground tabular-nums">{sum}</span></span>
            {state === "Waiting" ? <Badge variant="warning"><ClockIcon />Waiting</Badge> : <Badge variant="success"><CheckIcon />Confirmed</Badge>}
          </Card>
        ))}
      </div>
    </div>
  )
}

function Compare() {
  const [x, setX] = React.useState(56)
  return (
    <section className={`${wrap} pt-24 max-sm:pt-16`}>
      <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="rise">
          <h2 className={bigTitle}>Drag the noise away.</h2>
          <p className="mt-4 max-w-[46ch] text-lg text-muted-foreground max-sm:text-base">Same data, same three orders. One button stands out because the others step back. Color only appears where it means something.</p>
        </div>
        <div className="rise relative h-[372px] overflow-hidden border border-border shadow-dialog select-none squircle-xl has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring sm:h-[390px]">
          <div inert aria-hidden><QuietScreen /></div>
          <div inert aria-hidden className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${x}%)` }}><LoudScreen /></div>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: `${x}%` }}>
            <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-foreground text-background shadow-popover"><ArrowRightIcon className="size-4" style={{ transform: `rotate(${x > 50 ? 180 : 0}deg)`, transition: "transform 200ms" }} /></span>
          </div>
          <input type="range" min={0} max={100} value={x} onChange={(event) => setX(Number(event.target.value))} aria-label="Compare a loud screen with Stillo" aria-valuetext={`${x} percent Stillo`} className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
        </div>
      </div>
    </section>
  )
}

/* ---------- Live app ---------- */

function LiveApp() {
  return (
    <section className="overflow-x-clip pt-28 max-sm:pt-20">
      <div className={`${wrap} text-center`}>
        <h2 className={`${bigTitle} rise mx-auto max-w-[20ch]`}>Open an order.<br />The list stays put.</h2>
        <p className="rise mx-auto mt-4 max-w-[52ch] text-lg text-muted-foreground max-sm:text-base">This is the block <code className="font-mono text-[0.9em]">page-list</code>, running live. Click a card, create an order, delete it and undo.</p>
        <div className="stand mt-10 overflow-hidden border border-border bg-background text-left shadow-dialog squircle-xl">
          <div className="flex h-10 items-center gap-1.5 border-b border-border bg-muted px-4" aria-hidden>{[0, 1, 2].map((dot) => <i key={dot} className="size-2.5 rounded-full bg-control/60" />)}</div>
          <div className="h-[600px] overflow-y-auto"><PageList /></div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Blocks ---------- */

const picks = { dashboard: "Dashboard", "chat-page": "Chat", inbox: "Inbox", "form-plan": "Plans", "sign-in": "Sign in" } as const

function BlockShow() {
  const [name, setName] = React.useState<keyof typeof picks>("dashboard")
  return (
    <section className={`${wrap} pt-28 max-sm:pt-20`}>
      <div className="rise flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div><h2 className={bigTitle}>Whole screens, ready to change.</h2><p className="mt-4 max-w-[52ch] text-lg text-muted-foreground max-sm:text-base">38 blocks from the shop to the invoice. Every one of them works: send a message, drag an event, archive a mail.</p></div>
        <Button asChild><a href="#blocks">See all blocks</a></Button>
      </div>
      <Segment value={name} onValueChange={(value) => setName(value as keyof typeof picks)} aria-label="Block" className="mt-8 mb-4 max-w-full overflow-x-auto [scrollbar-width:none]">{Object.entries(picks).map(([id, label]) => <SegmentItem key={id} value={id}>{label}</SegmentItem>)}</Segment>
      <Preview key={name} name={name} className="h-[680px] shadow-dialog max-sm:h-[600px]" />
    </section>
  )
}

/* ---------- AI ---------- */

const script = [
  { text: "Build a customer overview with open invoices.", kind: "you" },
  { text: "Reading AGENTS.md", kind: "step" },
  { text: "Using page, table and badge from Stillo", kind: "step" },
  { text: "One primary button, color only for the state", kind: "step" },
  { text: "Done. Checked in light, dark and at 390px.", kind: "done" },
] as const
const customers = [["Café Linde", "Paid", "€0"], ["Dr. Seidel", "Open", "€1,260"], ["Atelier Ost", "Overdue", "€940"]] as const

function BuildDemo() {
  const box = React.useRef<HTMLDivElement>(null)
  const [step, setStep] = React.useState(-1)
  const [typed, setTyped] = React.useState(0)
  const calm = React.useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, [])
  const last = script.length - 1

  React.useEffect(() => {
    if (calm) { setStep(last); setTyped(script[0].text.length); return }
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setStep((now) => Math.max(now, 0)); seen.disconnect() } }, { threshold: 0.35 })
    seen.observe(box.current!)
    return () => seen.disconnect()
  }, [calm, last])
  React.useEffect(() => {
    if (step < 0 || step >= last) return
    const typing = step === 0 && typed < script[0].text.length
    const timer = setTimeout(() => (typing ? setTyped(typed + 1) : setStep(step + 1)), typing ? 34 : step === 0 ? 600 : 950)
    return () => clearTimeout(timer)
  }, [step, typed, last])

  return (
    <div ref={box} className="rise grid grid-cols-[minmax(0,1fr)] overflow-hidden border border-border shadow-dialog squircle-xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-h-72 flex-col bg-[#17191d] p-5 font-mono text-sm text-[#f4f5f6] sm:p-7 dark:bg-[#1b1d21]">
        <p className="min-h-10"><span className="mr-2 text-[#8caaff]">›</span>{script[0].text.slice(0, typed)}{step <= 0 ? <span className="caret ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-current" /> : null}</p>
        <ul className="mt-4 grid gap-2.5">
          {script.slice(1).map((line, index) => step > index ? <li key={line.text} className="flex animate-rise gap-2.5 text-[#f4f5f6]/75"><CheckIcon className="mt-0.5 size-4 shrink-0 text-[#62d391]" />{line.text}</li> : null)}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6 font-sans text-[#f4f5f6]/65">Scripted example<button type="button" onClick={() => { setTyped(0); setStep(0) }} className="flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 font-strong outline-[#8caaff] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2"><ArrowPathIcon className="size-4" />Replay</button></div>
      </div>
      <div className="min-h-80 bg-background p-5 sm:p-7" aria-live="off">
        <div className="mb-5 flex h-9 items-center justify-between gap-3">
          {step >= 2 ? <><span className="animate-rise text-title">Customers</span>{step >= 3 ? <Button variant="primary" size="sm" className="animate-rise" onClick={() => toast("This one is only a demo")}><PlusIcon />New customer</Button> : null}</> : <Skeleton className="h-7 w-40" />}
        </div>
        {step >= 2 ? (
          <div className="animate-rise">
            <Table>
              <TableHead><TableRow><TableHeader>Customer</TableHeader><TableHeader>State</TableHeader><TableHeader numeric>Open</TableHeader></TableRow></TableHead>
              <TableBody>
                {customers.map(([name, state, sum]) => (
                  <TableRow key={name}><TableCell className="font-strong"><span className="flex items-center gap-2.5"><Avatar name={name} size="sm" className="max-sm:hidden" />{name}</span></TableCell><TableCell>{step >= 3 ? <Badge className="animate-pop" variant={state === "Paid" ? "success" : state === "Open" ? "warning" : "destructive"}>{state === "Paid" ? <CheckIcon /> : <ClockIcon />}{state}</Badge> : <Skeleton className="h-[22px] w-16 rounded-full" />}</TableCell><TableCell numeric>{sum}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : <div className="grid gap-3">{[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-11" />)}</div>}
      </div>
    </div>
  )
}

/* ---------- Theme ---------- */

const accents = {
  Blue: { light: ["#2456e6", "#ffffff"], dark: ["#8caaff", "#0e1630"] },
  Petrol: { light: ["#0b6b75", "#ffffff"], dark: ["#6fd0da", "#04252a"] },
  Plum: { light: ["#8a2f7d", "#ffffff"], dark: ["#eaa0dd", "#33082c"] },
  Clay: { light: ["#ad4326", "#ffffff"], dark: ["#ffab91", "#371006"] },
} as const
const corners = { Sharp: [2, 4, 6, 8], Soft: [6, 10, 14, 20], Round: [10, 18, 24, 30] } as const
type Accent = keyof typeof accents
type Corner = keyof typeof corners

function ThemeLab({ dark }: { dark: boolean }) {
  const [accent, setAccent] = React.useState<Accent>("Blue")
  const [corner, setCorner] = React.useState<Corner>("Soft")
  const [color, onColor] = accents[accent][dark ? "dark" : "light"]
  const radius = corners[corner]

  React.useLayoutEffect(() => {
    const root = document.documentElement.style
    const values: Record<string, string> = {
      "--brand": color, "--ring": color, "--brand-foreground": onColor, "--brand-subtle": `color-mix(in srgb, ${color} ${dark ? 15 : 9}%, transparent)`,
      "--radius-sm": `${radius[0]}px`, "--radius-md": `${radius[1]}px`, "--radius-lg": `${radius[2]}px`, "--radius-xl": `${radius[3]}px`,
    }
    for (const name in values) root.setProperty(name, values[name])
    return () => { for (const name in values) root.removeProperty(name) }
  }, [color, onColor, dark, radius])

  const code = `--brand: ${accents[accent].light[0]};\n--ring: ${accents[accent].light[0]};\n--radius-md: ${radius[1]}px;\n--radius-lg: ${radius[2]}px;`
  return (
    <section className={`${wrap} pt-28 max-sm:pt-20`}>
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-2">
        <div className="rise">
          <h2 className={bigTitle}>Change one file, change everything.</h2>
          <p className="mt-4 max-w-[46ch] text-lg text-muted-foreground max-sm:text-base">All values live in <code className="font-mono text-[0.9em]">stillo.css</code>. Try it on this page, even the water follows.</p>
          <div className="mt-8 grid gap-5">
            <div role="group" aria-label="Accent color" className="flex flex-wrap gap-2.5">
              {(Object.keys(accents) as Accent[]).map((name) => (
                <button key={name} type="button" aria-pressed={accent === name} onClick={(event) => reveal(event, () => setAccent(name))} className="flex h-11 items-center gap-2.5 rounded-full border border-border bg-card pr-4 pl-2 text-sm font-strong outline-ring transition-colors hover:border-control focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-foreground">
                  <i className="grid size-7 place-items-center rounded-full" style={{ background: accents[name][dark ? "dark" : "light"][0], color: accents[name][dark ? "dark" : "light"][1] }}>{accent === name ? <CheckIcon className="size-4" /> : null}</i>{name}
                </button>
              ))}
            </div>
            <div><Segment value={corner} onValueChange={(value) => setCorner(value as Corner)} aria-label="Corners">{(Object.keys(corners) as Corner[]).map((name) => <SegmentItem key={name} value={name}>{name}</SegmentItem>)}</Segment></div>
          </div>
        </div>
        <div className="rise relative overflow-hidden bg-[#17191d] p-6 font-mono text-[15px] leading-7 text-[#f4f5f6] squircle-xl sm:p-8 dark:bg-[#1b1d21]">
          <p className="text-[#f4f5f6]/65">stillo.css</p>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap">{code}</pre>
          <button type="button" onClick={() => copy(code, "Lines copied")} className="mt-6 flex h-10 items-center gap-2 rounded-[10px] bg-white/10 px-3.5 font-sans font-strong outline-white transition-colors hover:bg-white/20 focus-visible:outline-2"><Square2StackIcon className="size-4" />Copy lines</button>
        </div>
      </div>
    </section>
  )
}

/* ---------- Page ---------- */

const steps = [["Set up the theme and the AI rules", "npx stillo init"], ["Copy what you need", "npx stillo add button page"], ["Look up how it is meant to be used", "npx stillo docs button"]] as const

export function Landing({ dark }: { dark: boolean }) {
  return (
    <>
      <Hero dark={dark} />
      <Compare />
      <LiveApp />
      <BlockShow />
      <section className={`${wrap} pt-28 max-sm:pt-20`}>
        <div className="rise mb-10 grid gap-x-14 gap-y-4 lg:grid-cols-2 lg:items-end">
          <h2 className={bigTitle}>Your AI gets the rules, too.</h2>
          <div className="grid justify-items-start gap-5"><p className="max-w-[50ch] text-lg text-muted-foreground max-sm:text-base">Stillo writes 15 design rules and every component into <code className="font-mono text-[0.9em]">AGENTS.md</code>. Claude Code, Cursor and Codex read that file on their own. Connected, they also search and add components themselves.</p><Button asChild><a href="#ai">Connect your assistant</a></Button></div>
        </div>
        <BuildDemo />
      </section>
      <ThemeLab dark={dark} />
      <section className="mt-28 border-t border-border bg-card max-sm:mt-20">
        <div className={`${wrap} grid gap-x-14 gap-y-10 py-24 max-sm:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
          <div>
            <h2 className={bigTitle}>Three commands.</h2>
            <p className="mt-4 max-w-[42ch] text-lg text-muted-foreground max-sm:text-base">You need React 19 and Tailwind CSS 4. The code is yours afterwards. Nothing changes behind your back.</p>
            <Button className="mt-7" asChild><a href="#components"><CalendarDaysIcon />See all components</a></Button>
          </div>
          <ol className="grid content-start divide-y divide-border">
            {steps.map(([label, command]) => <li key={command} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5 first:pt-0"><span className="text-item">{label}</span><Command>{command}</Command></li>)}
          </ol>
        </div>
      </section>
      <footer className="border-t border-border">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8 text-sm text-subtle-foreground`}>
          <p className="max-w-[60ch]">MIT licensed. Built on ideas from <a className="text-foreground underline underline-offset-4" href="https://ui.shadcn.com">shadcn/ui</a> and on <a className="text-foreground underline underline-offset-4" href="https://www.radix-ui.com">Radix Primitives</a>, blocks adapted from <a className="text-foreground underline underline-offset-4" href="https://blocks.so">blocks.so</a>. Not affiliated with any of them.</p>
          <p className="flex gap-5"><a className="font-strong transition-colors hover:text-foreground" href={GITHUB}>GitHub</a><a className="font-strong transition-colors hover:text-foreground" href={NPM}>npm</a></p>
        </div>
      </footer>
    </>
  )
}
