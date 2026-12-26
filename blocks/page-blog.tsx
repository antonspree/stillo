"use client"

import * as React from "react"
import { ArrowLeftIcon, CheckIcon, LinkIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { Segment, SegmentItem } from "./segment"

type Post = { id: string; title: string; intro: string; topic: string; date: Date; minutes: number; author: string; image: string; alt: string; content: React.ReactNode }

const picture = (name: string) => `https://stilloui.com/samples/${name}.svg`
const samples: Post[] = [
  { id: "dovetails", title: "Why we still cut dovetails by hand", intro: "The machine is faster. But it does not see where the knot sits.", topic: "Craft", date: new Date(2026, 11, 18), minutes: 6, author: "Jonas Reil", image: picture("joint"), alt: "Two boards joined by dovetails", content: <><p>A dovetail holds two boards together without a screw and almost without glue. You cut slanted pins into one board and the matching gaps into the other. Once they are pushed together, a pull no longer gets them apart.</p><p>The router does that in four minutes. Jonas needs a good hour. We still tried both, for two years, on the same drawers.</p><h2>Wood is not the same everywhere</h2><p>The router sets every pin at the same distance. If a knot sits there, it breaks out sooner or later. By hand you simply move a little further. You hardly see that later, but you notice it after ten years.</p><h2>When we use the router anyway</h2><p>For boxes in the workshop that nobody sees and that may look different next year. To be honest, that is most of them.</p></> },
  { id: "linde", title: "A counter for Café Linde", intro: "3.12 m of oak, three lamps and an opening that cannot wait.", topic: "Projects", date: new Date(2026, 11, 11), minutes: 4, author: "Mara Vogt", image: picture("counter"), alt: "Counter made of oak below three lamps", content: <><p>Lena Kurz came with a sketch on a napkin. She wanted a counter where two people can work without standing in each other’s way. And she had a date: on 12 February the door opens.</p><h2>First measure, then talk</h2><p>On site we found a water pipe that was in no plan. Now the sink sits on the left instead of the right. That cost us a day and saves Lena many steps.</p></> },
  { id: "oil", title: "How to look after oiled wood", intro: "A cloth, some oil and ten minutes of patience. That is all.", topic: "Care", date: new Date(2026, 11, 2), minutes: 3, author: "Tuana Sari", image: picture("board-oak"), alt: "Cutting board with a leaf on it", content: <><p>Oiled wood tells you when it needs something: water no longer pearls off but soaks in. With a board that happens after a few months, with a table after a year.</p><h2>This is how</h2><p>Wipe the wood and let it dry. Spread a spoon of oil thinly with a cloth, wait ten minutes, take off the rest. Hang the cloth up to dry spread out, because a crumpled one can catch fire by itself.</p></> },
  { id: "bench", title: "New workbench, old vices", intro: "What we kept after 28 years and what finally had to go.", topic: "Workshop", date: new Date(2026, 10, 20), minutes: 5, author: "Jonas Reil", image: picture("workshop"), alt: "Workbench below a window", content: <><p>The old workbench had a dent in which the screws always disappeared. The new one is wider, straight and finally stands below the window.</p><h2>What was allowed to stay</h2><p>The vices. They are heavier than anything you can buy today and run like on the first day. We only gave them new jaws made of beech.</p></> },
  { id: "eight", title: "Eight people, one table", intro: "How much room do you really need to eat? We measured.", topic: "Projects", date: new Date(2026, 10, 6), minutes: 4, author: "Mara Vogt", image: picture("table-oak"), alt: "Long table with a bowl of fruit", content: <><p>We invited eight people, cooked pasta and marked with tape who takes how much room. The result: 60 cm each are enough. Unless Jonas eats with you.</p><h2>The corners decide</h2><p>At a table with its legs right at the outside nobody likes to sit at the ends. That is why ours stand at an angle and a little further in. Eight people fit at 2.40 m.</p></> },
]

type PageBlogProps = { title?: string; posts?: Post[]; language?: string; /** The post that is open. Leave it out and the page keeps track itself. */ defaultPost?: string; /** Runs with the id, or null for the list. Change the address here. */ onOpen?: (id: string | null) => void }

export function PageBlog({ title = "From the workshop", posts = samples, language = "en-GB", defaultPost, onOpen }: PageBlogProps) {
  const [open, setOpen] = React.useState<string | null>(defaultPost ?? null)
  const [topic, setTopic] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const top = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(timer) }, [copied])
  const day = new Intl.DateTimeFormat(language, { day: "numeric", month: "long" })
  const meta = (post: Post) => `${day.format(post.date)}, ${post.minutes} minutes`
  const go = (id: string | null) => { setOpen(id); onOpen?.(id); setTimeout(() => top.current?.scrollIntoView()) }
  const topics = [...new Set(posts.map((post) => post.topic))], shown = topic ? posts.filter((post) => post.topic === topic) : posts, post = posts.find((entry) => entry.id === open)
  const zoom = "size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/post:scale-103 motion-reduce:transition-none"
  const button = "group/post w-full text-left outline-ring focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-6"

  if (post) return (
    <article ref={top} className="mx-auto w-full max-w-[1088px] scroll-mt-24 pt-8 pb-16">
      <header className="mx-auto max-w-[780px] pb-9 text-center">
        <h1 className="text-[52px] leading-[1.06] font-semibold tracking-[-0.035em] text-balance max-sm:text-[36px]">{post.title}</h1>
        <p className="mt-4.5 text-[21px] leading-[31px] text-balance text-muted-foreground max-sm:text-lg">{post.intro}</p>
        <p className="mt-3.5 text-sm text-subtle-foreground">{post.author}, {meta(post)}</p>
      </header>
      <img src={post.image} alt={post.alt} className="aspect-2/1 w-full bg-muted object-cover squircle-xl max-sm:aspect-4/3" />
      <div className="mx-auto max-w-[660px] pt-12 text-[19px] leading-[31px] max-sm:pt-8 max-sm:text-[17px] max-sm:leading-7 [&_h2]:mt-10 [&_h2]:mb-2.5 [&_h2]:text-[26px] [&_h2]:leading-[34px] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_p]:mb-5.5 [&_p]:text-pretty">{post.content}</div>
      <footer className="mx-auto flex max-w-[660px] flex-wrap justify-between gap-3 pt-7">
        <Button onClick={() => go(null)}><ArrowLeftIcon />All posts</Button>
        <Button onClick={() => { void navigator.clipboard?.writeText(location.href).then(() => setCopied(true), () => {}) }}>{copied ? <CheckIcon /> : <LinkIcon />}<span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span></Button>
      </footer>
    </article>
  )
  const [first, ...rest] = shown
  return (
    <div ref={top} className="mx-auto w-full max-w-[1088px] scroll-mt-24 pt-8 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-5 pb-9">
        <h1 className="text-[52px] leading-[1.06] font-semibold tracking-[-0.035em] text-balance max-sm:text-display">{title}</h1>
        {topics.length > 1 ? <Segment value={topic} onValueChange={setTopic} aria-label="Topic" className="max-w-full overflow-x-auto [scrollbar-width:none]"><SegmentItem value="">All</SegmentItem>{topics.map((entry) => <SegmentItem key={entry} value={entry}>{entry}</SegmentItem>)}</Segment> : null}
      </header>
      {first ? (
        <button type="button" onClick={() => go(first.id)} className={`${button} grid items-center gap-x-12 gap-y-6 pb-12 md:grid-cols-[3fr_2fr]`}>
          <span className="block aspect-3/2 overflow-hidden bg-muted squircle-xl"><img src={first.image} alt="" className={zoom} /></span>
          <span><span className="block text-[34px] leading-10 font-semibold tracking-[-0.03em] text-balance max-sm:text-title">{first.title}</span><span className="mt-3 mb-4 block text-lg text-pretty text-muted-foreground">{first.intro}</span><span className="text-sm text-subtle-foreground">{meta(first)}</span></span>
        </button>
      ) : null}
      <ul>
        {rest.map((entry) => (
          <li key={entry.id} className="border-t border-border py-6">
            <button type="button" onClick={() => go(entry.id)} className={`${button} grid grid-cols-[minmax(0,1fr)_200px] items-center gap-8 max-sm:grid-cols-[minmax(0,1fr)_104px] max-sm:gap-4`}>
              <span><span className="block text-[23px] leading-[30px] font-semibold tracking-[-0.02em] text-balance max-sm:text-item">{entry.title}</span><span className="mt-1.5 mb-2.5 block text-pretty text-muted-foreground max-sm:text-sm">{entry.intro}</span><span className="text-sm text-subtle-foreground">{meta(entry)}</span></span>
              <span className="block aspect-4/3 overflow-hidden bg-muted squircle-lg"><img src={entry.image} alt="" loading="lazy" className={zoom} /></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
