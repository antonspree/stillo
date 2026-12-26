"use client"

import * as React from "react"
import { RadioGroup } from "radix-ui"
import { ArrowLeftIcon, ArrowPathIcon, CheckCircleIcon, LockClosedIcon, MinusIcon, PlusIcon, ShoppingBagIcon, TruckIcon, WrenchScrewdriverIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { cn } from "./cn"
import { EmptyState } from "./empty-state"
import { Field } from "./field"
import { Input } from "./input"
import { SidePanel, SidePanelClose, SidePanelContent } from "./side-panel"
import { Spinner } from "./spinner"

type Variant = { id: string; name: string; image: string; /** Color of the dot. */ color?: string; /** Added to the price. */ extra?: number }
type Product = { id: string; name: string; price: number; category: string; text: string; description?: string; alt: string; variants: Variant[] }
type Line = { product: string; variant: string; amount: number }
type Shipping = { id: string; name: string; text: string; price: number }
type Payment = { id: string; name: string; text: string }
type Address = { email: string; first: string; last: string; street: string; zip: string; city: string }
type Order = { lines: Line[]; shipping: string; payment: string; address: Address; total: number }
type View = "list" | "product" | "checkout" | "done"

const wood = (name: string, price: number): Variant[] => [
  { id: "oak", name: "Oak", color: "#d6a565", image: `https://stilloui.com/samples/${name}-oak.svg` },
  { id: "ash", name: "Ash", color: "#e6d2b0", image: `https://stilloui.com/samples/${name}-ash.svg` },
  { id: "walnut", name: "Walnut", color: "#80563a", extra: Math.round(price * 0.15), image: `https://stilloui.com/samples/${name}-walnut.svg` },
]
const promise = "Every piece gets a number and the name of the person who built it."
const samples: Product[] = [
  { id: "stool", name: "Stool Anna", price: 189, category: "Sitting", text: "Stands firm, even on old floorboards.", description: promise, alt: "Round stool with four legs", variants: wood("stool", 189) },
  { id: "table", name: "Table for eight", price: 1480, category: "Tables", text: "A top from a single trunk, 2.40 m long.", description: promise, alt: "Long table with a bowl of fruit", variants: wood("table", 1480) },
  { id: "bench", name: "Hallway bench", price: 640, category: "Sitting", text: "Sit above, shoes below.", description: promise, alt: "Bench with two cushions", variants: wood("bench", 640) },
  { id: "shelf", name: "Shelf Page by Page", price: 920, category: "Storage", text: "Room for all you still want to read.", description: promise, alt: "Shelf with books and two boxes", variants: wood("shelf", 920) },
  { id: "lamp", name: "Lamp Supper", price: 240, category: "Small things", text: "Turned foot, linen shade.", description: promise, alt: "Table lamp with a light shade", variants: wood("lamp", 240) },
  { id: "board", name: "Cutting board", price: 58, category: "Small things", text: "End grain, already oiled by us.", description: promise, alt: "Cutting board with a leaf on it", variants: wood("board", 58) },
]
const sampleShipping: Shipping[] = [{ id: "room", name: "Into the room", text: "We carry and set up", price: 49 }, { id: "pickup", name: "Pick up", text: "At the workshop, with coffee", price: 0 }]
const samplePayments: Payment[] = [{ id: "invoice", name: "Invoice", text: "You pay when everything is in place" }, { id: "card", name: "Card", text: "We ask for the details in the next step" }, { id: "transfer", name: "Bank transfer", text: "We build as soon as the money is here" }]
const promises = [[<TruckIcon />, "Delivered in four weeks, into the room"], [<ArrowPathIcon />, "30 days to return it, we pick it up"], [<WrenchScrewdriverIcon />, "Repaired for a lifetime"]] as const

type PageShopProps = {
  brand?: React.ReactNode
  title?: string
  description?: string
  products?: Product[]
  shipping?: Shipping[]
  payments?: Payment[]
  currency?: string
  language?: string
  /** What is in the cart at the start. */
  defaultLines?: Line[]
  /** Where the page starts. For real addresses use one page per view. */
  view?: View
  /** Creates the order on your server. Check prices there again. Return a text to show an error. */
  onOrder?: (order: Order) => string | void | Promise<string | void>
}

export function PageShop({ brand = "Zollstock", title = "Furniture that stays", description = "Built in our workshop, mostly from oak. It stands in your home four weeks after you order.", products = samples, shipping = sampleShipping, payments = samplePayments, currency = "EUR", language = "en-IE", defaultLines = [], view: firstView = "list", onOrder }: PageShopProps) {
  const [view, setView] = React.useState<View>(firstView)
  const [category, setCategory] = React.useState("")
  const [id, setId] = React.useState(products[0]?.id)
  const [picked, setPicked] = React.useState<string>()
  const [lines, setLines] = React.useState(defaultLines)
  const [cart, setCart] = React.useState(false)
  const [way, setWay] = React.useState(shipping[0]?.id ?? "")
  const [payment, setPayment] = React.useState(payments[0]?.id ?? "")
  const [errors, setErrors] = React.useState<Partial<Record<keyof Address, string>>>({})
  const [failed, setFailed] = React.useState<string>()
  const [busy, setBusy] = React.useState(false)
  const [buyer, setBuyer] = React.useState<Address>()
  const top = React.useRef<HTMLDivElement>(null), first = React.useRef(true)
  React.useEffect(() => { if (first.current) first.current = false; else top.current?.scrollIntoView() }, [view, id])

  const money = (value: number) => new Intl.NumberFormat(language, { style: "currency", currency, minimumFractionDigits: value % 1 ? 2 : 0 }).format(value)
  const product = products.find((entry) => entry.id === id) ?? products[0], variant = product?.variants.find((entry) => entry.id === picked) ?? product?.variants[0]
  const full = lines.flatMap((line) => { const item = products.find((entry) => entry.id === line.product), kind = item?.variants.find((entry) => entry.id === line.variant); return item && kind ? [{ ...line, item, kind, each: item.price + (kind.extra ?? 0) }] : [] })
  const count = full.reduce((sum, line) => sum + line.amount, 0), goods = full.reduce((sum, line) => sum + line.amount * line.each, 0)
  const sending = shipping.find((entry) => entry.id === way)?.price ?? 0, total = goods + sending
  const categories = [...new Set(products.map((entry) => entry.category))], shown = category ? products.filter((entry) => entry.category === category) : products

  const show = (next: Product) => { setId(next.id); setPicked(undefined); setView("product"); setCart(false) }
  const add = () => {
    if (!product || !variant) return
    const same = (line: Line) => line.product === product.id && line.variant === variant.id
    setLines(lines.some(same) ? lines.map((line) => (same(line) ? { ...line, amount: line.amount + 1 } : line)) : [...lines, { product: product.id, variant: variant.id, amount: 1 }])
    setCart(true)
  }
  const change = (at: Line, by: number) => setLines(lines.map((line) => (line.product === at.product && line.variant === at.variant ? { ...line, amount: line.amount + by } : line)).filter((line) => line.amount > 0))

  async function order(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const address = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, String(value).trim()])) as Address
    const wrong: typeof errors = {}
    if (!/^\S+@\S+\.\S+$/.test(address.email)) wrong.email = "Enter your email, for example anna@example.com."
    for (const [key, text] of [["first", "Enter your first name."], ["last", "Enter your last name."], ["street", "Enter street and number."], ["zip", "Enter the postcode."], ["city", "Enter the city."]] as const) if (!address[key]) wrong[key] = text
    setErrors(wrong)
    setFailed(undefined)
    const [bad] = Object.keys(wrong)
    if (bad) return (event.currentTarget.elements.namedItem(bad) as HTMLElement | null)?.focus()
    setBusy(true)
    try {
      const problem = await onOrder?.({ lines, shipping: way, payment, address, total })
      if (problem) return setFailed(problem)
      setBuyer(address)
      setView("done")
    } catch {
      setFailed("The order did not go through. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const sums = <dl className="grid grid-cols-[1fr_auto] gap-y-2 tabular-nums [&>dd]:text-right"><dt className="text-muted-foreground">Subtotal</dt><dd>{money(goods)}</dd><dt className="text-muted-foreground">Delivery</dt><dd>{sending ? money(sending) : "Free"}</dd><dt className="pt-1.5 text-item font-semibold">Total</dt><dd className="pt-1.5 text-item font-semibold">{money(total)}</dd></dl>
  const summary = <ul className="grid gap-4">{full.map((line) => <li key={line.product + line.variant} className="flex items-center gap-3.5"><img src={line.kind.image} alt="" className="h-15 w-18 shrink-0 bg-muted object-cover squircle-md" /><span className="min-w-0 flex-1"><span className="block font-strong">{line.item.name}</span><span className="block text-sm text-muted-foreground">{line.kind.name}</span></span><span className="text-right tabular-nums">{money(line.amount * line.each)}{line.amount > 1 ? <span className="block text-sm text-subtle-foreground">{line.amount} × {money(line.each)}</span> : null}</span></li>)}</ul>
  const field = (name: keyof Address, label: string, more: React.ComponentProps<"input">, className = "") => <Field label={label} error={errors[name]} className={cn("col-span-6", className)}><Input name={name} defaultValue={buyer?.[name]} onChange={() => errors[name] && setErrors({ ...errors, [name]: undefined })} {...more} /></Field>
  const headline = "text-[36px] leading-[42px] font-semibold tracking-[-0.03em] text-balance max-sm:text-title"

  return (
    <div ref={top} className="mx-auto w-full max-w-[1088px] scroll-mt-24 pb-16">
      <header className="flex min-h-18 flex-wrap items-center gap-x-7 gap-y-1 py-3">
        <button type="button" onClick={() => { if (view === "done") setLines([]); setView("list"); setCategory("") }} className="rounded-sm text-item font-semibold tracking-[-0.02em] outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">{brand}</button>
        {view === "checkout" ? <span className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground"><LockClosedIcon className="size-4" />Safe checkout</span> : view === "done" ? null : (
          <>
            <nav aria-label="Categories" className="flex gap-5 overflow-x-auto [scrollbar-width:none] max-sm:order-1 max-sm:w-full">{["", ...categories].map((entry) => <button key={entry} type="button" aria-current={view === "list" && category === entry ? "page" : undefined} onClick={() => { setCategory(entry); setView("list") }} className="rounded-sm py-1 font-strong whitespace-nowrap text-subtle-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-[current=page]:text-foreground">{entry || "All"}</button>)}</nav>
            <Button className="ml-auto" aria-label={`Cart, ${count} ${count === 1 ? "piece" : "pieces"}`} onClick={() => setCart(true)}><ShoppingBagIcon /><span className="tabular-nums">{count}</span></Button>
          </>
        )}
      </header>

      {view === "list" ? (
        <main>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 pt-10 pb-10 max-sm:pt-6 max-sm:pb-7"><h1 className="text-[56px] leading-[1.04] font-semibold tracking-[-0.04em] text-balance max-sm:text-display">{title}</h1><p className="max-w-[380px] text-pretty text-muted-foreground">{description}</p></div>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-6 gap-y-10">
            {shown.map((entry) => (
              <li key={entry.id}>
                <button type="button" onClick={() => show(entry)} className="group/product block w-full text-left outline-ring focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-6">
                  <span className="block aspect-4/3 overflow-hidden bg-muted squircle-xl"><img src={entry.variants[0].image} alt={entry.alt} className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/product:scale-103 motion-reduce:transition-none" /></span>
                  <span className="flex justify-between gap-3 px-1 pt-3.5 font-strong"><span>{entry.name}</span><span className="tabular-nums">{money(entry.price)}</span></span>
                  <span className="block px-1 text-sm text-muted-foreground">{entry.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </main>
      ) : null}

      {view === "product" && product && variant ? (
        <main className="pt-4">
          <Button variant="ghost" size="sm" className="mb-4 -ml-3" onClick={() => setView("list")}><ArrowLeftIcon />All furniture</Button>
          <div className="grid items-start gap-x-14 gap-y-8 md:grid-cols-[3fr_2fr]">
            <img src={variant.image} alt={`${product.alt}, ${variant.name}`} className="aspect-4/3 w-full bg-muted object-cover squircle-xl" />
            <div className="grid gap-6 pt-3 max-md:pt-0">
              <div><h1 className={headline}>{product.name}</h1><p aria-live="polite" className="mt-1 text-heading font-normal tabular-nums">{money(product.price + (variant.extra ?? 0))}</p></div>
              <p className="text-pretty text-muted-foreground">{product.text} {product.description}</p>
              {product.variants.length > 1 ? (
                <div>
                  <p id="shop-kind" className="pb-2 font-strong">Wood</p>
                  <RadioGroup.Root value={variant.id} onValueChange={setPicked} aria-labelledby="shop-kind" className="flex flex-wrap gap-2">
                    {product.variants.map((entry) => <RadioGroup.Item key={entry.id} value={entry.id} className="flex h-11 items-center gap-2 border border-input pr-4 pl-2.5 font-strong outline-ring transition-[border-color,box-shadow] squircle-lg hover:border-control focus-visible:outline-2 focus-visible:outline-offset-2 data-[state=checked]:border-foreground data-[state=checked]:shadow-[inset_0_0_0_1px_var(--foreground)]"><span aria-hidden className="size-6 rounded-full" style={{ background: entry.color }} />{entry.name}</RadioGroup.Item>)}
                  </RadioGroup.Root>
                </div>
              ) : null}
              <Button variant="primary" className="h-12" onClick={add}>Add to cart</Button>
              <ul className="grid gap-2.5 text-muted-foreground [&_svg]:size-4">{promises.map(([icon, text]) => <li key={text} className="flex items-center gap-2.5">{icon}{text}</li>)}</ul>
            </div>
          </div>
        </main>
      ) : null}

      {view === "checkout" ? (
        <main className="pt-7">
          {full.length ? (
            <form noValidate onSubmit={order} className="grid items-start gap-x-18 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div className="grid gap-10">
                <h1 className={headline}>Where may we deliver?</h1>
                <section aria-label="Address" className="grid grid-cols-6 gap-4">
                  {field("email", "Email", { type: "email", autoComplete: "email" })}
                  {field("first", "First name", { autoComplete: "given-name" }, "sm:col-span-3")}
                  {field("last", "Last name", { autoComplete: "family-name" }, "sm:col-span-3")}
                  {field("street", "Street and number", { autoComplete: "street-address" })}
                  {field("zip", "Postcode", { autoComplete: "postal-code" }, "sm:col-span-2")}
                  {field("city", "City", { autoComplete: "address-level2" }, "sm:col-span-4")}
                </section>
                <Choices title="Delivery" value={way} onChange={setWay} options={shipping.map((entry) => ({ ...entry, end: entry.price ? money(entry.price) : "Free" }))} />
                <Choices title="Payment" value={payment} onChange={setPayment} options={payments} />
              </div>
              <aside aria-label="Order" className="grid gap-6 border border-border bg-card p-6 shadow-hover squircle-xl lg:sticky lg:top-6">
                {summary}
                <div className="border-t border-border pt-5">{sums}</div>
                {failed ? <p role="alert" className="text-sm text-destructive">{failed}</p> : null}
                <Button type="submit" variant="primary" className="h-12" disabled={busy} aria-busy={busy}>{busy ? <><Spinner />One moment</> : `Order for ${money(total)}`}</Button>
                <p className="text-center text-sm text-subtle-foreground">Including VAT</p>
              </aside>
            </form>
          ) : <EmptyState icon={<ShoppingBagIcon className="size-6" />} title="Your cart is empty" description="Pick something first, then we can deliver it." action={<Button onClick={() => setView("list")}>Look at the furniture</Button>} />}
        </main>
      ) : null}

      {view === "done" ? (
        <main className="mx-auto grid max-w-[520px] gap-7 py-14">
          <div role="status"><CheckCircleIcon className="size-10 text-success" /><h1 className={cn(headline, "mt-4")}>Thank you, {buyer?.first}. We get going.</h1><p className="mt-2.5 text-muted-foreground">The confirmation is on its way to {buyer?.email}. As soon as your wood is cut we send you a photo.</p></div>
          <div className="grid gap-5 border border-border bg-card p-6 squircle-xl">{summary}<div className="border-t border-border pt-5">{sums}</div></div>
          <Button onClick={() => { setLines([]); setView("list") }}>Keep browsing</Button>
        </main>
      ) : null}

      <SidePanel open={cart} onOpenChange={setCart}>
        <SidePanelContent title="Cart" className="max-w-[440px]">
          {full.length ? (
            <div className="grid gap-6">
              <ul className="grid gap-5">
                {full.map((line) => (
                  <li key={line.product + line.variant} className="flex gap-3.5">
                    <img src={line.kind.image} alt="" className="h-20 w-24 shrink-0 bg-muted object-cover squircle-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="flex justify-between gap-2 font-strong"><span>{line.item.name}</span><span className="font-normal tabular-nums">{money(line.amount * line.each)}</span></p>
                      <p className="text-sm text-muted-foreground">{line.kind.name}</p>
                      <span className="mt-1.5 inline-flex items-center rounded-md bg-secondary [&_button]:grid [&_button]:size-8 [&_button]:place-items-center [&_button]:rounded-md [&_button]:outline-ring [&_button]:transition-colors [&_button]:hover:bg-accent [&_button]:focus-visible:outline-2 [&_svg]:size-4">
                        <button type="button" aria-label={`Less: ${line.item.name}`} onClick={() => change(line, -1)}><MinusIcon /></button><span aria-live="polite" className="min-w-6 text-center tabular-nums">{line.amount}</span><button type="button" aria-label={`More: ${line.item.name}`} onClick={() => change(line, 1)}><PlusIcon /></button>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="grid gap-5 border-t border-border pt-5">{sums}<SidePanelClose asChild><Button variant="primary" className="h-12" onClick={() => setView("checkout")}>Go to checkout</Button></SidePanelClose></div>
            </div>
          ) : <div className="grid justify-items-center gap-5 py-14 text-center"><div><p className="font-strong">Nothing in here yet</p><p className="text-muted-foreground">Start small.{products[0] ? ` ${products[0].name} fits everywhere.` : ""}</p></div>{products[0] ? <Button onClick={() => show(products[0])}>Look at {products[0].name}</Button> : null}</div>}
        </SidePanelContent>
      </SidePanel>
    </div>
  )
}

function Choices({ title, value, onChange, options }: { title: string; value: string; onChange: (value: string) => void; options: { id: string; name: string; text: string; end?: string }[] }) {
  const label = React.useId()
  return (
    <section>
      <h2 id={label} className="pb-3 text-item">{title}</h2>
      <RadioGroup.Root value={value} onValueChange={onChange} aria-labelledby={label} className="grid gap-2">
        {options.map((option) => (
          <RadioGroup.Item key={option.id} value={option.id} className="group/way grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 border border-input bg-card px-4 py-3 text-left outline-ring transition-[border-color,box-shadow] squircle-lg hover:border-control focus-visible:outline-2 focus-visible:outline-offset-2 data-[state=checked]:border-foreground data-[state=checked]:shadow-[inset_0_0_0_1px_var(--foreground)]">
            <span aria-hidden className="size-5 rounded-full border-[1.5px] border-control group-data-[state=checked]/way:border-[6px] group-data-[state=checked]/way:border-primary" />
            <span><span className="block font-strong">{option.name}</span><span className="block text-sm text-muted-foreground">{option.text}</span></span>
            {option.end ? <span className="tabular-nums">{option.end}</span> : null}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </section>
  )
}
