"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { Cog6ToothIcon } from "@heroicons/react/24/outline"

import { cn } from "./cn"
import { Menu, MenuCheckboxItem, MenuContent, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "./menu"

type DockPosition = "bottom" | "left" | "right"
type DockSettingsValue = { position: DockPosition; magnify: boolean; autoHide: boolean }

type DockContextValue = DockSettingsValue & {
  change: (next: Partial<DockSettingsValue>) => void
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void
}
const DockContext = React.createContext<DockContextValue | null>(null)
function useDock() {
  const dock = React.useContext(DockContext)
  if (!dock) throw new Error("DockItem and DockSettings belong inside Dock")
  return dock
}

const calmQuery = "(prefers-reduced-motion: reduce)"

const outer: Record<DockPosition, string> = {
  bottom: "inset-x-0 bottom-0 justify-center pb-[max(16px,env(safe-area-inset-bottom))] data-[away]:translate-y-full",
  left: "inset-y-0 left-0 items-center pl-4 data-[away]:-translate-x-full",
  right: "inset-y-0 right-0 items-center pr-4 data-[away]:translate-x-full",
}
const tray: Record<DockPosition, string> = {
  bottom: "items-end px-2.5 pt-[9px] pb-[13px]",
  left: "flex-col items-center px-[11px] py-2.5",
  right: "flex-col items-center px-[11px] py-2.5",
}
const slot: Record<DockPosition, string> = {
  bottom: "h-12 w-[calc(48px*var(--dock-scale,1))]",
  left: "w-12 h-[calc(48px*var(--dock-scale,1))]",
  right: "w-12 h-[calc(48px*var(--dock-scale,1))]",
}
const tile: Record<DockPosition, string> = {
  bottom: "bottom-0 left-1/2 -ml-6 origin-bottom",
  left: "left-0 top-1/2 -mt-6 origin-left",
  right: "right-0 top-1/2 -mt-6 origin-right",
}
const mark: Record<DockPosition, string> = {
  bottom: "-bottom-2 left-1/2 -ml-[7px] h-[3px] w-3.5",
  left: "-left-[7px] top-1/2 -mt-[7px] h-3.5 w-[3px]",
  right: "-right-[7px] top-1/2 -mt-[7px] h-3.5 w-[3px]",
}
const label: Record<DockPosition, string> = {
  bottom: "left-1/2 bottom-[calc(48px*var(--dock-scale,1)+12px)] -translate-x-1/2 translate-y-[3px] group-data-[near]/item:translate-y-0",
  left: "top-1/2 left-[calc(48px*var(--dock-scale,1)+16px)] -translate-y-1/2 -translate-x-[3px] group-data-[near]/item:translate-x-0",
  right: "top-1/2 right-[calc(48px*var(--dock-scale,1)+16px)] -translate-y-1/2 translate-x-[3px] group-data-[near]/item:translate-x-0",
}

type DockProps = React.ComponentProps<"nav"> & {
  /** Where the dock starts. People can move it with DockSettings. */
  position?: DockPosition
  /** Icons grow under the pointer. */
  magnify?: boolean
  /** The dock leaves the window until the pointer touches its edge. */
  autoHide?: boolean
  /** How large an icon gets under the pointer. */
  scale?: number
  /** Keeps position, magnify and autoHide in this browser under the given name. */
  remember?: string
  /** container places the dock inside the nearest positioned parent instead of the window. */
  attach?: "window" | "container"
}

function Dock({ position = "bottom", magnify = true, autoHide = false, scale = 1.55, remember, attach = "window", className, children, ...props }: DockProps) {
  const [settings, setSettings] = React.useState<DockSettingsValue>({ position, magnify, autoHide })
  const [away, setAway] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const root = React.useRef<HTMLElement>(null)
  const pointer = React.useRef<number | null>(null)
  const frame = React.useRef(0)
  const motion = React.useRef(new WeakMap<Element, { at: number; speed: number }>())

  React.useEffect(() => setSettings((now) => ({ ...now, position, magnify, autoHide })), [position, magnify, autoHide])
  React.useEffect(() => {
    if (!remember) return
    try {
      const saved = JSON.parse(localStorage.getItem(remember) ?? "null")
      if (saved && ["bottom", "left", "right"].includes(saved.position)) setSettings({ position: saved.position, magnify: saved.magnify !== false, autoHide: saved.autoHide === true })
    } catch {}
  }, [remember])

  const change = React.useCallback((next: Partial<DockSettingsValue>) => {
    setSettings((now) => {
      const all = { ...now, ...next }
      if (remember) try { localStorage.setItem(remember, JSON.stringify(all)) } catch {}
      return all
    })
  }, [remember])

  const vertical = settings.position !== "bottom"
  const lens = settings.magnify && !menuOpen

  // One spring per icon, written straight to the element. React does not render while the pointer moves.
  const tick = React.useCallback(() => {
    frame.current = 0
    const items = [...(root.current?.querySelectorAll<HTMLElement>("[data-slot=dock-item]") ?? [])]
    const centers = items.map((item) => {
      const box = item.getBoundingClientRect()
      return vertical ? box.top + box.height / 2 : box.left + box.width / 2
    })
    const at = pointer.current
    const calm = matchMedia(calmQuery).matches
    let nearest = -1
    if (at !== null && !menuOpen) centers.forEach((center, i) => { if (nearest < 0 || Math.abs(center - at) < Math.abs(centers[nearest] - at)) nearest = i })
    let moving = false
    items.forEach((item, i) => {
      const far = at === null ? 1 : Math.abs(centers[i] - at) / 150
      const goal = lens && far < 1 ? 1 + (scale - 1) * (0.5 + 0.5 * Math.cos(Math.PI * far)) : 1
      const now = motion.current.get(item) ?? { at: 1, speed: 0 }
      let speed = (now.speed + (goal - now.at) * 0.2) * 0.62
      let next = now.at + speed
      if (calm || (Math.abs(goal - next) < 0.002 && Math.abs(speed) < 0.002)) { next = goal; speed = 0 } else moving = true
      motion.current.set(item, { at: next, speed })
      item.style.setProperty("--dock-scale", next.toFixed(4))
      item.toggleAttribute("data-near", i === nearest)
    })
    if (moving) frame.current = requestAnimationFrame(tick)
  }, [lens, menuOpen, scale, vertical])
  const run = React.useCallback(() => { cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(tick) }, [tick])
  React.useEffect(() => { run(); return () => cancelAnimationFrame(frame.current) }, [run])

  React.useEffect(() => {
    if (!settings.autoHide) { setAway(false); return }
    const area = attach === "window" ? null : root.current?.offsetParent
    const follow = (event: PointerEvent) => {
      const box = area?.getBoundingClientRect() ?? { left: 0, right: innerWidth, bottom: innerHeight }
      const gap = settings.position === "left" ? event.clientX - box.left : settings.position === "right" ? box.right - event.clientX : box.bottom - event.clientY
      setAway((was) => !menuOpen && gap > (was ? 12 : 130))
    }
    document.addEventListener("pointermove", follow)
    document.addEventListener("pointerdown", follow)
    return () => { document.removeEventListener("pointermove", follow); document.removeEventListener("pointerdown", follow) }
  }, [attach, menuOpen, settings.autoHide, settings.position])

  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-slot=dock-button]")].filter((item) => item.offsetParent)
    const from = all.indexOf(event.target as HTMLElement)
    if (!step || from < 0) return
    event.preventDefault()
    all[(from + step + all.length) % all.length].focus()
  }

  return (
    <DockContext.Provider value={{ ...settings, change, menuOpen, setMenuOpen }}>
      <nav
        ref={root}
        data-slot="dock"
        data-position={settings.position}
        data-away={away ? "" : undefined}
        onKeyDown={onKeyDown}
        onFocus={() => setAway(false)}
        className={cn(
          "pointer-events-none z-40 flex transition-transform duration-[420ms] ease-[cubic-bezier(0.2,0.9,0.25,1)] motion-reduce:transition-none",
          attach === "window" ? "fixed" : "absolute",
          outer[settings.position],
          className
        )}
        {...props}
      >
        <div
          data-slot="dock-tray"
          onPointerMove={(event) => { if (event.pointerType === "touch") return; pointer.current = vertical ? event.clientY : event.clientX; if (!frame.current) run() }}
          onPointerLeave={() => { pointer.current = null; run() }}
          onContextMenu={(event) => { if (!event.currentTarget.querySelector("[data-dock-settings]")) return; event.preventDefault(); setMenuOpen(true) }}
          className={cn(
            "pointer-events-auto flex gap-1 rounded-[26px] glass",
            tray[settings.position]
          )}
        >
          {children}
        </div>
      </nav>
    </DockContext.Provider>
  )
}

type DockItemProps = Omit<React.ComponentProps<"button">, "children"> & {
  /** The name of the area. Shows above the icon and is read out. */
  label: string
  /** An outline icon, or a DockDocument. */
  children: React.ReactNode
  active?: boolean
  /** A count or a short word. */
  badge?: React.ReactNode
  /** Turns the item into a link. */
  href?: string
  /** Use your own link, for example from a router: render={<Link to="/orders" />} */
  render?: React.ReactElement
}

function DockItem({ label: name, children, active, badge, href, render, className, onClick, ref, ...props }: DockItemProps) {
  const { position } = useDock()
  const Tag = (render ? Slot.Root : href ? "a" : "button") as "button"

  function press(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (active || event.defaultPrevented || event.currentTarget.hasAttribute("aria-haspopup") || matchMedia(calmQuery).matches) return
    const to = (by: number) => (position === "left" ? `${by}px 0` : position === "right" ? `${-by}px 0` : `0 ${-by}px`)
    event.currentTarget.animate(
      [{ translate: "0 0" }, { translate: to(14), offset: 0.35, easing: "cubic-bezier(.5,0,.7,.4)" }, { translate: "0 0", offset: 0.7 }, { translate: to(3), offset: 0.84 }, { translate: "0 0" }],
      { duration: 520, easing: "cubic-bezier(.2,.7,.4,1)" }
    )
  }

  const content = (
    <>
      {children}
      {badge ? <span className="absolute top-[3px] right-[3px] grid h-[17px] min-w-[17px] place-items-center rounded-full bg-destructive px-1 text-[11px] leading-none font-semibold text-destructive-foreground">{badge}</span> : null}
    </>
  )
  return (
    <span data-slot="dock-item" className={cn("group/item relative shrink-0", slot[position], className)}>
      <Tag
        ref={ref}
        data-slot="dock-button"
        aria-label={typeof badge === "string" || typeof badge === "number" ? `${name}, ${badge}` : name}
        aria-current={active ? "page" : undefined}
        onClick={press}
        {...(render ? {} : href ? { href } : { type: "button" as const })}
        {...props}
        className={cn(
          "absolute grid size-12 scale-(--dock-scale,1) place-items-center rounded-[14px] text-muted-foreground outline-ring transition-[background-color,color,box-shadow] [corner-shape:squircle] focus-visible:outline-2 focus-visible:outline-offset-2 supports-[corner-shape:squircle]:rounded-[19px] [&>svg]:size-6 [&>svg]:transition-[scale] active:[&>svg]:scale-[0.88]",
          "aria-expanded:bg-accent aria-expanded:text-foreground group-data-[near]/item:text-foreground",
          active ? "bg-card text-foreground shadow-[var(--elevation-raised),0_0_0_1px_var(--border)]" : "group-data-[near]/item:not-has-data-[slot=dock-document]:bg-accent",
          tile[position]
        )}
      >
        {render ? React.cloneElement(render, undefined, content) : content}
      </Tag>
      {active ? <span aria-hidden className={cn("absolute rounded-full bg-brand", mark[position])} /> : null}
      <span aria-hidden className={cn("pointer-events-none absolute rounded-[8px] bg-primary px-2.5 py-[5px] text-caption font-strong whitespace-nowrap text-primary-foreground opacity-0 transition-[opacity,translate] duration-150 group-data-[near]/item:opacity-100 group-has-focus-visible/item:opacity-100", label[position])}>{name}</span>
    </span>
  )
}

function DockSeparator({ className, ...props }: React.ComponentProps<"span">) {
  const { position } = useDock()
  return <span role="separator" aria-orientation={position === "bottom" ? "vertical" : "horizontal"} className={cn("shrink-0 bg-border", position === "bottom" ? "mx-1.5 mb-[9px] h-[30px] w-px" : "my-1.5 h-px w-[30px]", className)} {...props} />
}

const tones = { neutral: "bg-control", brand: "bg-brand", success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" }

/** A small sheet of paper for something that is open, for example an invoice. */
function DockDocument({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span aria-hidden data-slot="dock-document" className={cn("flex h-[37px] w-[29px] flex-col gap-[3px] rounded-[5px] bg-card px-[5px] py-1.5 shadow-[var(--elevation-raised),0_0_0_1px_var(--border)]", className)} {...props}>
      <i className="h-[3px] w-3 rounded-full bg-foreground" />
      <i className="h-0.5 rounded-full bg-border" /><i className="h-0.5 rounded-full bg-border" /><i className="h-0.5 w-3 rounded-full bg-border" />
      <i className={cn("mt-auto h-1 w-2 self-end rounded-[2px]", tones[tone])} />
    </span>
  )
}

const english = { title: "Dock settings", bottom: "Bottom", left: "Left", right: "Right", magnify: "Magnify", autoHide: "Hide automatically" }

/** The gear at the end. Also opens with a right click anywhere on the dock. */
function DockSettings({ labels }: { labels?: Partial<typeof english> }) {
  const { position, magnify, autoHide, change, menuOpen, setMenuOpen } = useDock()
  const text = { ...english, ...labels }
  return (
    <Menu open={menuOpen} onOpenChange={setMenuOpen}>
      <DockSettingsTrigger label={text.title} />
      <MenuContent side={position === "bottom" ? "top" : position === "left" ? "right" : "left"} align="end" sideOffset={16} className="rounded-[13px]">
        <MenuRadioGroup value={position} onValueChange={(value) => change({ position: value as DockPosition })}>
          <MenuRadioItem value="bottom">{text.bottom}</MenuRadioItem>
          <MenuRadioItem value="left">{text.left}</MenuRadioItem>
          <MenuRadioItem value="right">{text.right}</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuCheckboxItem checked={magnify} onCheckedChange={(on) => change({ magnify: on === true })}>{text.magnify}</MenuCheckboxItem>
        <MenuCheckboxItem checked={autoHide} onCheckedChange={(on) => change({ autoHide: on === true })}>{text.autoHide}</MenuCheckboxItem>
      </MenuContent>
    </Menu>
  )
}

function DockSettingsTrigger({ label }: { label: string }) {
  return (
    <MenuTrigger asChild>
      <DockItem label={label} data-dock-settings=""><Cog6ToothIcon /></DockItem>
    </MenuTrigger>
  )
}

export { Dock, DockItem, DockSeparator, DockDocument, DockSettings }
