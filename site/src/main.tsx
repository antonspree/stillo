import * as React from "react"
import { createRoot } from "react-dom/client"
import { MoonIcon, SunIcon } from "@heroicons/react/16/solid"

import "./index.css"
import { PageList } from "../../blocks/page-list"
import { PageSettings } from "../../blocks/page-settings"
import { Button } from "../../components/button"
import { TabNavLink } from "../../components/tabs"
import { Toaster } from "../../components/toast"
import { Gallery } from "./gallery"
import { Landing } from "./landing"
import { reveal } from "./reveal"
import { TableBuilder } from "./table"

const views: Record<string, { label: string; short?: string }> = {
  components: { label: "Components" },
  table: { label: "Table" },
  "page-list": { label: "Overview page", short: "Overview" },
  "page-settings": { label: "Settings page", short: "Settings" },
}

function App() {
  const read = () => (views[location.hash.slice(1)] ? location.hash.slice(1) : "home")
  const [view, setView] = React.useState(read)
  const [dark, setDark] = React.useState(() => {
    const set = document.documentElement.dataset.theme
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

  return (
    <>
      <header className="sticky top-0 z-45 border-b border-border bg-background/82 backdrop-blur-lg">
        <nav aria-label="Stillo" className="flex h-14 items-center gap-5 px-4 sm:px-6">
          <a data-home href="#" className="text-lg font-[650] tracking-[-0.04em] text-foreground outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">stillo</a>
          <div className="flex min-w-0 gap-4 overflow-x-auto text-sm font-strong sm:gap-5">
            {Object.entries(views).map(([id, { label, short }]) => <TabNavLink key={id} href={`#${id}`} active={view === id} className="py-[18px]"><span className={short ? "max-sm:hidden" : undefined}>{label}</span>{short ? <span className="sm:hidden">{short}</span> : null}</TabNavLink>)}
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
      {view === "page-list" ? <PageList /> : null}
      {view === "page-settings" ? <PageSettings /> : null}
      <Toaster />
    </>
  )
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>)
