import * as React from "react"
import { ArrowsPointingInIcon, ArrowsPointingOutIcon } from "@heroicons/react/16/solid"

import registry from "../../registry.json"
import { Activity } from "../../blocks/activity"
import { ChatPage } from "../../blocks/chat-page"
import { ChatStart } from "../../blocks/chat-start"
import { ChatWidget } from "../../blocks/chat-widget"
import { Dashboard } from "../../blocks/dashboard"
import { DialogCreate } from "../../blocks/dialog-create"
import { DialogDelete } from "../../blocks/dialog-delete"
import { DialogInvite } from "../../blocks/dialog-invite"
import { DialogProfile } from "../../blocks/dialog-profile"
import { DialogSchedule } from "../../blocks/dialog-schedule"
import { DialogSetup } from "../../blocks/dialog-setup"
import { DialogShare } from "../../blocks/dialog-share"
import { DialogSuccess } from "../../blocks/dialog-success"
import { Emails } from "../../blocks/emails"
import { FormPlan } from "../../blocks/form-plan"
import { FormProfile } from "../../blocks/form-profile"
import { Inbox } from "../../blocks/inbox"
import { Onboarding } from "../../blocks/onboarding"
import { PageBlog } from "../../blocks/page-blog"
import { PageCalendar } from "../../blocks/page-calendar"
import { PageHelp } from "../../blocks/page-help"
import { PageInvoice } from "../../blocks/page-invoice"
import { PageLanding } from "../../blocks/page-landing"
import { PageList } from "../../blocks/page-list"
import { PageNotFound } from "../../blocks/page-not-found"
import { PagePricing } from "../../blocks/page-pricing"
import { PageProfile } from "../../blocks/page-profile"
import { PageSettings } from "../../blocks/page-settings"
import { PageShop } from "../../blocks/page-shop"
import { PageStatus } from "../../blocks/page-status"
import { Pipeline } from "../../blocks/pipeline"
import { Search } from "../../blocks/search"
import { SidebarApp } from "../../blocks/sidebar-app"
import { SidebarAreas } from "../../blocks/sidebar-areas"
import { SignIn } from "../../blocks/sign-in"
import { SignUp } from "../../blocks/sign-up"
import { UploadFiles } from "../../blocks/upload-files"
import { Usage } from "../../blocks/usage"
import { Button } from "../../components/button"
import { cn } from "../../components/cn"
import { Segment, SegmentItem } from "../../components/segment"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../../components/select"
import { toast } from "../../components/toast"
import { Command } from "./command"

/** app fills the stage, page scrolls inside it, center sits in the middle. */
type Block = { kind: "app" | "page" | "center"; views: Record<string, React.ReactNode> }

const Mark = () => <span aria-hidden className="grid size-10 place-items-center rounded-[13px] bg-primary text-lg font-semibold text-primary-foreground [corner-shape:squircle]">S</span>
const other = (name: string) => () => { toast(`This is a demo, ${name} is not connected`) }
const google = { name: "Google", onSelect: other("Google") }, github = { name: "GitHub", onSelect: other("GitHub") }

const cart = [{ product: "stool", variant: "oak", amount: 2 }, { product: "board", variant: "oak", amount: 1 }]

const groups: Record<string, Record<string, Block>> = {
  Apps: {
    dashboard: { kind: "app", views: { "": <Dashboard /> } },
    "chat-page": { kind: "app", views: { "": <ChatPage /> } },
    inbox: { kind: "app", views: { "": <Inbox /> } },
    "sidebar-app": { kind: "app", views: { Floating: <SidebarApp />, Inset: <SidebarApp variant="inset" /> } },
    "sidebar-areas": { kind: "app", views: { Beside: <SidebarAreas />, Replace: <SidebarAreas mode="replace" /> } },
  },
  Website: {
    "page-landing": { kind: "app", views: { "": <PageLanding onSignIn={() => toast("This is a demo, signing in is not connected")} /> } },
    "page-pricing": { kind: "page", views: { "": <PagePricing onChoose={({ people, period }) => toast(`${people} ${people === 1 ? "person" : "people"}, paid ${period}`)} /> } },
    "page-shop": { kind: "page", views: { Shop: <PageShop defaultLines={cart} />, Product: <PageShop view="product" defaultLines={cart} />, Checkout: <PageShop view="checkout" defaultLines={cart} /> } },
    "page-blog": { kind: "page", views: { List: <PageBlog />, Post: <PageBlog defaultPost="dovetails" /> } },
    "page-help": { kind: "page", views: { "": <PageHelp /> } },
    "page-status": { kind: "page", views: { "Everything runs": <PageStatus onSubscribe={(on) => { if (on) toast("This is a demo, nobody will write to you") }} />, Trouble: <PageStatus problem={{ title: "Checkout is out of order", text: "We found the cause and are working on it. Next news at 14:30." }} /> } },
    "page-not-found": { kind: "center", views: { "": <PageNotFound homeHref="#" action={<Button asChild><a href="#blocks/page-help">Open help</a></Button>} /> } },
    emails: { kind: "page", views: { "": <Emails defaultMail="Order" /> } },
  },
  Pages: {
    "page-calendar": { kind: "page", views: { Week: <PageCalendar />, Month: <PageCalendar view="month" /> } },
    "page-invoice": { kind: "page", views: { Draft: <PageInvoice />, Sent: <PageInvoice sent paid={2000} history={[{ kind: "sent", title: "Sent to Café Linde", date: new Date(2027, 0, 29) }, { kind: "payment", title: "Payment of €2,000.00", date: new Date(2027, 1, 3) }]} /> } },
    "page-profile": { kind: "page", views: { "": <PageProfile onMessage={() => toast("This is a demo, messages are not connected")} /> } },
    "page-list": { kind: "page", views: { "": <PageList /> } },
    "page-settings": { kind: "page", views: { "": <PageSettings /> } },
    usage: { kind: "page", views: { "": <Usage /> } },
  },
  "Sign in": {
    "sign-in": {
      kind: "center",
      views: {
        Everything: <SignIn brand={<Mark />} providers={[google, github]} />,
        Password: <SignIn methods={["password"]} title="Sign in" description="Good to see you again." />,
        Link: <SignIn brand={<Mark />} methods={["link", "sso"]} description="We send you a link. No password needed." />,
        "No frame": <SignIn frame="plain" providers={[google]} methods={["password"]} />,
      },
    },
    "sign-up": { kind: "center", views: { Full: <SignUp brand={<Mark />} />, Short: <SignUp roles={[]} newsletter={false} frame="plain" /> } },
  },
  "First steps": {
    onboarding: { kind: "center", views: { Cards: <Onboarding />, Joined: <Onboarding frame="joined" numbered={false} /> } },
    "dialog-setup": { kind: "center", views: { "": <DialogSetup /> } },
    pipeline: { kind: "center", views: { "": <Pipeline /> } },
  },
  Assistant: {
    "chat-start": { kind: "center", views: { "": <ChatStart /> } },
    "chat-widget": { kind: "center", views: { Inline: <ChatWidget />, Corner: <><p className="text-muted-foreground">The button is at the bottom right.</p><ChatWidget place="corner" /></> } },
  },
  Forms: {
    "form-profile": { kind: "page", views: { Aside: <FormProfile />, Stack: <div className="mx-auto max-w-panel"><FormProfile layout="stack" /></div> } },
    "form-plan": { kind: "page", views: { "": <FormPlan /> } },
    "upload-files": { kind: "center", views: { Large: <UploadFiles />, Slim: <UploadFiles size="sm" accept=".csv,.xlsx" hint="CSV or Excel up to 20 MB" /> } },
  },
  Dialogs: {
    "dialog-create": { kind: "center", views: { "": <DialogCreate /> } },
    "dialog-delete": { kind: "center", views: { Password: <DialogDelete />, Name: <DialogDelete check="name" /> } },
    "dialog-invite": { kind: "center", views: { "": <DialogInvite /> } },
    "dialog-profile": { kind: "center", views: { "": <DialogProfile /> } },
    "dialog-schedule": { kind: "center", views: { "": <DialogSchedule /> } },
    "dialog-share": { kind: "center", views: { "": <DialogShare /> } },
    "dialog-success": { kind: "center", views: { "": <DialogSuccess trigger={<Button>Take payment</Button>} onAction={() => toast("Opened invoice")} /> } },
  },
  "Find and follow": {
    search: { kind: "center", views: { "": <Search /> } },
    activity: { kind: "center", views: { "": <Activity /> } },
  },
}
const all = Object.assign({}, ...Object.values(groups)) as Record<string, Block>
const items = registry.items as Record<string, { about: string; use: string }>

/** One block alone, for the start page. */
export const Preview = ({ name, className }: { name: string; className?: string }) => <Stage block={all[name]} view={Object.keys(all[name].views)[0]} className={className} />

/** Links inside a block scroll the block, the address belongs to this website. */
function follow(event: React.MouseEvent<HTMLElement>) {
  const href = (event.target as Element).closest("a")?.getAttribute("href")
  if (!href?.startsWith("#")) return
  event.preventDefault()
  if (href.length > 1) event.currentTarget.querySelector(`[id="${href.slice(1)}"]`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
}

const Stage = ({ block, view, full, className }: { block: Block; view: string; full?: boolean; className?: string }) => (
  <div
    onClickCapture={follow}
    className={cn(
      "relative bg-background",
      full ? "h-svh" : "h-[max(620px,calc(100svh-210px))] border border-border squircle-lg max-sm:h-[calc(100svh-230px)]",
      block.kind === "app" ? "overflow-x-hidden overflow-y-auto [--sidebar-height:100%] [&>[data-slot=sidebar-wrapper]]:h-full" : "overflow-y-auto",
      className
    )}
  >
    {block.kind === "app" ? block.views[view] : <div className={cn(block.kind === "center" ? "flex min-h-full flex-col items-center justify-center px-4 py-10" : "px-4 py-8 has-[>main]:p-0 has-[>header]:p-0 sm:px-8")}>{block.views[view]}</div>}
  </div>
)

export function Blocks({ name = "dashboard", full }: { name?: string; full?: boolean }) {
  const id = all[name] ? name : "dashboard"
  const block = all[id]
  const names = Object.keys(block.views)
  const [picked, setPicked] = React.useState<Record<string, string>>({})
  const view = picked[id] ?? names[0]
  const go = (next: string) => { location.hash = `blocks/${next}` }
  if (full) {
    return (
      <>
        <Stage key={id + view} block={block} view={view} full />
        <div className="fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 rounded-[18px] p-1.5 glass">
          {names.length > 1 ? <Segment value={view} onValueChange={(next) => setPicked({ ...picked, [id]: next })} aria-label="Version" className="min-w-0 overflow-x-auto bg-transparent [scrollbar-width:none]">{names.map((entry) => <SegmentItem key={entry} value={entry}>{entry}</SegmentItem>)}</Segment> : null}
          <Button size="sm" variant="ghost" asChild><a href={`#blocks/${id}`}><ArrowsPointingInIcon />Back</a></Button>
        </div>
      </>
    )
  }
  return (
    <div className="flex">
      <nav aria-label="Blocks" className="sticky top-14 h-[calc(100svh-57px)] w-56 shrink-0 overflow-y-auto border-r border-border px-3 py-5 max-lg:hidden">
        {Object.entries(groups).map(([group, blocks]) => (
          <section key={group} className="mb-5">
            <h2 className="mb-1 px-3 text-caption text-subtle-foreground">{group}</h2>
            {Object.keys(blocks).map((entry) => <a key={entry} href={`#blocks/${entry}`} aria-current={entry === id ? "page" : undefined} className="block rounded-[10px] px-3 py-1.5 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-accent aria-[current=page]:font-strong aria-[current=page]:text-foreground">{entry}</a>)}
          </section>
        ))}
      </nav>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6">
        <Select value={id} onValueChange={go}>
          <SelectTrigger aria-label="Block" className="mb-4 lg:hidden"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(groups).map(([group, blocks]) => <SelectGroup key={group}><SelectLabel>{group}</SelectLabel>{Object.keys(blocks).map((entry) => <SelectItem key={entry} value={entry}>{entry}</SelectItem>)}</SelectGroup>)}</SelectContent>
        </Select>
        <header className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1 basis-80"><h1 className="text-heading max-lg:sr-only">{id}</h1><p className="text-muted-foreground lg:mt-0.5">{items[id].about} <span className="text-subtle-foreground max-sm:hidden">{items[id].use}</span></p></div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {names.length > 1 ? <Segment value={view} onValueChange={(next) => setPicked({ ...picked, [id]: next })} aria-label="Version" className="max-w-full overflow-x-auto">{names.map((entry) => <SegmentItem key={entry} value={entry} className="px-3">{entry}</SegmentItem>)}</Segment> : null}
            <Command>{`npx stillo add ${id}`}</Command>
            <Button size="icon-sm" asChild><a href={`#full/${id}`} aria-label="Full window"><ArrowsPointingOutIcon /></a></Button>
          </div>
        </header>
        <Stage key={id + view} block={block} view={view} />
      </main>
    </div>
  )
}
