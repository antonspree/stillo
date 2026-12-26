import * as React from "react"
import { createRoot } from "react-dom/client"
import { MoonIcon, SunIcon } from "@heroicons/react/16/solid"

import "./index.css"
import { Button } from "../../components/button"
import { TabNavLink } from "../../components/tabs"
import { Toaster } from "../../components/toast"
import { Ai } from "./ai"
import { Blocks } from "./blocks"
import { Mobile } from "./mobile"
import { Logo } from "./logo"
import { Gallery } from "./gallery"
import { Landing } from "./landing"
import { reveal } from "./reveal"
import { TableBuilder } from "./table"

/** Large, and only needed inside the frame on the page for phones. */
const Phone = React.lazy(() => import("./phone"))

const views: Record<string, { label: string }> = {
  components: { label: "Components" },
  table: { label: "Table" },
  blocks: { label: "Blocks" },
  mobile: { label: "Mobile" },
  ai: { label: "AI" },
}

function App() {
  const read = () => {
    const [view, name, mode] = location.hash.slice(1).split("/")
    if (view.startsWith("page-")) return ["blocks", view]
    if (view === "phone") return [view, name, mode]
    return views[view] || view === "full" ? [view, name] : ["home"]
  }
  const [[view, name, mode], setView] = React.useState(read)
  const [dark, setDark] = React.useState(() => {
    const set = location.hash.startsWith("#phone") ? (location.hash.endsWith("/dark") ? "dark" : "light") : document.documentElement.dataset.theme
    return set ? set === "dark" : matchMedia("(prefers-color-scheme: dark)").matches
  })
  React.useLayoutEffect(() => { document.documentElement.dataset.theme = dark ? "dark" : "light" }, [dark])
  React.useEffect(() => {
    const update = () => { setView(read()); scrollTo(0, 0) }
    // Sample pages use href="#", which must not leave the current view.
    const hold = (event: MouseEvent) => { if ((event.target as Element).closest?.('a[href="#"]:not([data-home])')) event.preventDefault() }
    addEventListener("hashchange", update)
    document.addEventListener("click", hold)
    return () => { removeEventListener("hashchange", update); document.removeEventListener("click", hold) }
  }, [])

  if (view === "phone") return <React.Suspense><Phone start={name} dark={mode === "dark"} /></React.Suspense>
  if (view === "full") return <><Blocks full name={name} /><Toaster /></>
  return (
    <>
      <header className="sticky top-0 z-45 border-b border-border bg-background/82 backdrop-blur-lg">
        <nav aria-label="Stillo" className="flex h-14 items-center gap-5 px-4 max-sm:gap-3 sm:px-6">
          <a data-home href="#" aria-label="Stillo, start page" className="group/logo shrink-0 rounded-sm text-foreground outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"><Logo className="max-sm:hidden" /><Logo mark className="sm:hidden" /></a>
          <div className="flex min-w-0 gap-4 overflow-x-auto [scrollbar-width:none] max-sm:gap-2.5 text-sm font-strong sm:gap-5">
            {Object.entries(views).map(([id, { label }]) => <TabNavLink key={id} href={`#${id}`} active={view === id} className="py-[18px]">{label}</TabNavLink>)}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild className="max-sm:hidden"><a href="https://github.com/antonspree/stillo">GitHub</a></Button>
            <Button variant="ghost" size="icon-sm" aria-label={dark ? "Light mode" : "Dark mode"} onClick={(event) => reveal(event, () => setDark(!dark))}>{dark ? <SunIcon /> : <MoonIcon />}</Button>
          </div>
        </nav>
      </header>
      {view === "home" ? <Landing dark={dark} /> : null}
      {view === "components" ? <Gallery /> : null}
      {view === "table" ? <TableBuilder /> : null}
      {view === "blocks" ? <Blocks name={name} /> : null}
      {view === "mobile" ? <Mobile dark={dark} /> : null}
      {view === "ai" ? <Ai /> : null}
      <Toaster />
    </>
  )
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>)
