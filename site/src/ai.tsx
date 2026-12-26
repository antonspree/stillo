import * as React from "react"
import { BookOpenIcon, CheckIcon, ChevronDownIcon, DocumentTextIcon, MagnifyingGlassIcon, PlusCircleIcon, Square2StackIcon } from "@heroicons/react/16/solid"

import { Avatar } from "../../components/avatar"
import { cn } from "../../components/cn"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../components/collapsible"
import { Segment, SegmentItem } from "../../components/segment"
import { copy } from "./command"

const run = "npx -y stillo mcp"
const file = (key: string, extra = "") => `{\n  "${key}": {\n    "stillo": {${extra}\n      "command": "npx",\n      "args": ["-y", "stillo", "mcp"]\n    }\n  }\n}`
const apps = [
  { name: "Claude Code", code: `claude mcp add stillo -- ${run}`, hint: "Run it in your project, then start Claude Code again." },
  { name: "Codex", code: `codex mcp add stillo -- ${run}`, hint: "Run it in the terminal, then start Codex again." },
  { name: "Cursor", code: file("mcpServers"), hint: "Goes into .cursor/mcp.json in your project." },
  { name: "VS Code", code: file("servers", '\n      "type": "stdio",'), hint: "Goes into .vscode/mcp.json in your project." },
]
const steps = [
  { icon: <MagnifyingGlassIcon />, title: "Looks for what fits", call: 'search_components("who is on vacation")', back: "date-picker     A date field, DateRangePicker takes two dates\nworkload        Shows on which days someone has time\npage-calendar   Team calendar with day, week and month" },
  { icon: <BookOpenIcon />, title: "Reads the rules", call: "read_rules()", back: "One primary button per view.\nColor means something, always with a word or an icon.\nEvery view has four states: loaded, empty, loading, error." },
  { icon: <DocumentTextIcon />, title: "Looks at an example", call: 'read_component("date-picker")', back: "<DateRangePicker\n  value={range}\n  onValueChange={setRange}\n  presets={presets}\n/>" },
  { icon: <PlusCircleIcon />, title: "Adds two parts, once you say yes", call: 'add_components("date-picker", "workload")', back: "added     components/stillo/calendar.tsx\nadded     components/stillo/date-picker.tsx\nadded     components/stillo/workload.tsx" },
]
const tools = [
  ["search_components", "Finds components and whole screens by what they should do.", "“Something to pick a span of days”"],
  ["read_component", "Brings the example, when to use it, what to avoid and every prop.", "“When do I take Drawer and not Dialog?”"],
  ["read_rules", "Hands over the design rules before anything is built.", "“Check this page against Stillo”"],
  ["add_components", "Copies the source into your project. Files you changed stay as they are.", "“Take the table and the calendar”"],
  ["compare_components", "Shows what is different from the newest version, line by line.", "“Is the update worth it?”"],
]

export function Ai() {
  const [app, setApp] = React.useState(apps[0].name)
  const [open, setOpen] = React.useState<number | null>(1)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(timer) }, [copied])
  const current = apps.find(({ name }) => name === app)!
  return (
    <main className="mx-auto w-full max-w-[1136px] px-4 pb-24 sm:px-6">
      <section className="grid items-start gap-x-18 gap-y-12 pt-20 pb-24 max-sm:pt-12 max-sm:pb-16 lg:grid-cols-2">
        <div className="grid min-w-0 gap-6">
          <h1 className="text-[68px] leading-none font-semibold tracking-[-0.045em] text-balance max-sm:text-[44px]">Your AI knows Stillo</h1>
          <p className="text-[19px] leading-[29px] text-pretty text-muted-foreground max-sm:text-[17px] max-sm:leading-[26px]">One command connects your assistant with all components and screens. It searches, reads the rules and adds what fits.</p>
          <div className="mt-1 grid min-w-0 gap-3">
            <Segment value={app} onValueChange={setApp} aria-label="Your assistant" className="max-w-full justify-self-start overflow-x-auto [scrollbar-width:none]">{apps.map(({ name }) => <SegmentItem key={name} value={name}>{name}</SegmentItem>)}</Segment>
            <div className="flex items-start gap-3 bg-[#17191d] py-4 pr-3.5 pl-5 font-mono text-[15px] leading-6 text-[#f4f5f6] squircle-lg dark:bg-card dark:shadow-[inset_0_0_0_1px_var(--border)]">
              <code className="min-w-0 flex-1 [overflow-wrap:anywhere] whitespace-pre-wrap">{current.code}</code>
              <button type="button" aria-label={copied ? "Copied" : "Copy"} onClick={() => { copy(current.code, "Copied"); setCopied(true) }} className="-my-1 grid size-8 shrink-0 place-items-center rounded-[9px] outline-ring transition-colors hover:bg-white/14 focus-visible:outline-2 [&_svg]:size-4">{copied ? <CheckIcon /> : <Square2StackIcon />}</button>
            </div>
            <p className="text-sm text-subtle-foreground">{current.hint}</p>
          </div>
        </div>
        <div className="min-w-0 border border-border bg-card px-3 pt-5.5 pb-4 shadow-popover squircle-xl">
          <div className="flex gap-3 px-3 pb-4"><Avatar name="Mara Vogt" /><p className="pt-1 text-pretty">I need a page where my team enters vacation. You should see at once who is away already.</p></div>
          {steps.map((step, index) => (
            <Collapsible key={step.call} open={open === index} onOpenChange={(next) => setOpen(next ? index : null)}>
              <CollapsibleTrigger className="grid w-full grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 text-left outline-ring transition-colors squircle-lg hover:bg-muted focus-visible:outline-2 data-[state=open]:bg-muted [&_svg]:size-4 [&_svg]:text-subtle-foreground">
                <span aria-hidden className="grid place-items-center">{step.icon}</span><span className="min-w-0"><span className="block">{step.title}</span><span className="block truncate font-mono text-[13px] leading-5 text-subtle-foreground">{step.call}</span></span><ChevronDownIcon className={cn("transition-transform", open === index && "rotate-180")} />
              </CollapsibleTrigger>
              <CollapsibleContent><pre className="my-1.5 mr-3 ml-12 bg-background px-4 py-3 font-mono text-[13px] leading-[21px] whitespace-pre-wrap text-muted-foreground squircle-lg max-sm:ml-3">{step.back}</pre></CollapsibleContent>
            </Collapsible>
          ))}
          <p className="mx-3 mt-2.5 border-t border-border pt-4 text-pretty">The page is in <code className="font-mono text-sm">app/vacation</code>. At the top people enter their days, the plan is below. There is only one main button, the way the rules want it.</p>
        </div>
      </section>
      <section aria-labelledby="tools">
        <div className="grid items-end gap-x-18 gap-y-4 pb-10 lg:grid-cols-2"><h2 id="tools" className="text-[38px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance max-sm:text-title">Five things your assistant can do now</h2><p className="text-[19px] leading-[29px] text-muted-foreground max-sm:text-lg">Four of them only read. Adding writes to your project, and your assistant asks you before it does, if you leave its approvals on.</p></div>
        <ul className="border-b border-border">{tools.map(([name, does, ask]) => <li key={name} className="grid gap-x-10 gap-y-1 border-t border-border py-5.5 md:grid-cols-[220px_minmax(0,1fr)_minmax(0,1fr)]"><h3 className="font-mono">{name}</h3><p className="text-muted-foreground">{does}</p><p className="text-subtle-foreground">{ask}</p></li>)}</ul>
        <p className="mt-8 max-w-[62ch] text-muted-foreground">It runs on your computer and sends nothing anywhere, apart from npm when it installs. Without a connection the rules still work: <code className="font-mono text-sm">npx stillo init</code> writes them into AGENTS.md.</p>
      </section>
    </main>
  )
}
