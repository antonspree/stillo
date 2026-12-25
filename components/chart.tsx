"use client"

import * as React from "react"

import { cn } from "./cn"

const tones = {
  neutral: "text-control",
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  "chart-1": "text-chart-1",
  "chart-2": "text-chart-2",
  "chart-3": "text-chart-3",
  "chart-4": "text-chart-4",
  "chart-5": "text-chart-5",
}
type ChartTone = keyof typeof tones
const order: ChartTone[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]

type ChartSeries<Row> = { key: keyof Row & string; label: string; tone?: ChartTone }

type ChartProps<Row> = Omit<React.ComponentProps<"figure">, "children"> & {
  data: Row[]
  /** The property for the horizontal axis. */
  x: keyof Row & string
  /** At most five. Use neutral for the period before. */
  series: ChartSeries<Row>[]
  type?: "area" | "line" | "bar"
  /** Puts bars on top of each other. */
  stacked?: boolean
  height?: number
  /** Text for numbers in the tooltip and on the axis. */
  format?: (value: number) => string
  /** Short text on the axis. Default is format. */
  formatAxis?: (value: number) => string
  formatX?: (value: Row[keyof Row & string]) => string
  /** Hide it when the text around the chart names the series. */
  legend?: boolean
  /** What the chart shows, for screen readers. */
  label: string
}

/** Round numbers from zero (or the lowest negative value) to the top. */
function scale(low: number, high: number) {
  const span = high - low || 1
  const rough = span / 3
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough
  const from = Math.floor(low / step) * step
  const ticks: number[] = []
  for (let tick = from; tick < high + step * 0.999 || ticks.length < 2; tick += step) ticks.push(Number(tick.toPrecision(12)))
  return ticks
}

/** Lines, areas or bars. Hover, touch or the arrow keys read single values. */
function Chart<Row extends object>({ data, x, series, type = "area", stacked, height = 220, format = (value) => value.toLocaleString(), formatAxis = format, formatX = String, legend = series.length > 1, label, className, ...props }: ChartProps<Row>) {
  const box = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  const [at, setAt] = React.useState<number | null>(null)
  React.useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])

  const lines = series.map((item, index) => ({ ...item, tone: item.tone ?? order[index % order.length] }))
  const read = (row: Row, key: keyof Row) => Number(row[key]) || 0
  const totals = data.map((row) => lines.reduce((sum, line) => sum + read(row, line.key), 0))
  const values = stacked ? totals : data.flatMap((row) => lines.map((line) => read(row, line.key)))
  const ticks = scale(Math.min(0, ...values), Math.max(0, ...values))
  const low = ticks[0], high = ticks.at(-1)!

  const left = Math.max(...ticks.map((tick) => formatAxis(tick).length)) * 7 + 12
  const top = 8, bottom = 26, right = type === "bar" ? 0 : 6
  const inner = Math.max(0, width - left - right), tall = height - top - bottom
  const band = inner / Math.max(1, data.length)
  const px = (index: number) => type === "bar" ? left + band * (index + 0.5) : left + (data.length > 1 ? (inner * index) / (data.length - 1) : inner / 2)
  const py = (value: number) => top + tall * (1 - (value - low) / (high - low || 1))

  const names = data.map((row) => formatX(row[x]))
  const every = Math.max(1, Math.ceil((Math.max(...names.map((name) => name.length), 1) * 7 + 14) * data.length / Math.max(1, inner)))
  const near = (clientX: number) => {
    const place = clientX - box.current!.getBoundingClientRect().left - left
    const index = type === "bar" ? Math.floor(place / band) : Math.round((place / (inner || 1)) * (data.length - 1))
    setAt(Math.min(data.length - 1, Math.max(0, index)))
  }
  const press = (event: React.KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (event.key === "Escape") return setAt(null)
    if (!move) return
    event.preventDefault()
    setAt((now) => now === null ? (move > 0 ? 0 : data.length - 1) : Math.min(data.length - 1, Math.max(0, now + move)))
  }
  const active = at !== null && data[at] ? at : null
  const thick = Math.min(24, stacked ? band * 0.6 : (band * 0.7 - (lines.length - 1) * 2) / lines.length)

  return (
    <figure data-slot="chart" className={cn("min-w-0", className)} {...props}>
      {legend ? (
        <figcaption className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {lines.map((line) => <span key={line.key} className="inline-flex items-center gap-1.5"><span aria-hidden className={cn("bg-current", type === "bar" ? "size-2.5 rounded-[3px]" : "h-0.5 w-3 rounded-full", tones[line.tone])} />{line.label}</span>)}
        </figcaption>
      ) : null}
      <div
        ref={box}
        tabIndex={0}
        role="group"
        aria-label={label}
        className="relative rounded-md outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"
        style={{ height }}
        onPointerMove={(event) => near(event.clientX)}
        onPointerDown={(event) => near(event.clientX)}
        onPointerLeave={() => setAt(null)}
        onKeyDown={press}
        onBlur={() => setAt(null)}
      >
        {width ? (
          <svg aria-hidden width={width} height={height} className="absolute inset-0 touch-pan-y overflow-visible text-[12px]">
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={left} x2={width} y1={Math.round(py(tick)) + 0.5} y2={Math.round(py(tick)) + 0.5} className="stroke-border" />
                <text x={left - 10} y={py(tick) + 4} textAnchor="end" className="fill-subtle-foreground tabular-nums">{formatAxis(tick)}</text>
              </g>
            ))}
            {names.map((name, index) => index % every === 0 ? <text key={index} x={px(index)} y={height - 6} textAnchor={type !== "bar" && index === 0 && data.length > 1 ? "start" : type !== "bar" && index === data.length - 1 ? "end" : "middle"} className="fill-subtle-foreground">{name}</text> : null)}
            {active !== null ? type === "bar" ? <rect x={left + band * active} y={top} width={band} height={tall} rx={6} className="fill-muted" /> : <line x1={px(active)} x2={px(active)} y1={top} y2={top + tall} className="stroke-control" /> : null}

            {type === "bar" ? data.map((row, index) => {
              let sum = 0
              return lines.map((line, place) => {
                const value = read(row, line.key)
                if (!value) return null
                const from = stacked ? sum : 0
                sum += value
                const y1 = py(from), y2 = py(from + value)
                const start = stacked ? px(index) - thick / 2 : px(index) - (lines.length * thick + (lines.length - 1) * 2) / 2 + place * (thick + 2)
                const last = !stacked || lines.slice(place + 1).every((other) => !read(row, other.key))
                const gap = stacked && place > 0 ? 2 : 0
                const tallness = Math.max(1, Math.abs(y1 - y2) - gap), r = last ? Math.min(4, tallness, thick / 2) : 0
                const up = value >= 0, edge = up ? y1 - gap - tallness : y1 + tallness, base = up ? y1 - gap : y1, bend = up ? r : -r
                return <path key={line.key} className={cn("fill-current", tones[line.tone])} d={`M${start},${base}V${edge + bend}Q${start},${edge} ${start + r},${edge}H${start + thick - r}Q${start + thick},${edge} ${start + thick},${edge + bend}V${base}Z`} />
              })
            }) : [...lines].reverse().map((line) => {
              const path = data.map((row, index) => `${index ? "L" : "M"}${px(index).toFixed(1)},${py(read(row, line.key)).toFixed(1)}`).join("")
              return (
                <g key={line.key} className={tones[line.tone]}>
                  {type === "area" && line.tone !== "neutral" ? <path d={`${path}L${px(data.length - 1)},${py(0)}L${px(0)},${py(0)}Z`} className="fill-current opacity-10" /> : null}
                  <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  {active !== null ? <circle cx={px(active)} cy={py(read(data[active], line.key))} r={4.5} strokeWidth={2} className="fill-current stroke-card" /> : null}
                </g>
              )
            })}
          </svg>
        ) : null}
        {active !== null ? (
          <div
            role="status"
            className={cn("pointer-events-none absolute top-1 z-10 grid min-w-32 gap-1 rounded-md border border-border bg-popover px-3 py-2 text-sm whitespace-nowrap shadow-popover backdrop-blur-lg", px(active) > width / 2 && "-translate-x-full")}
            style={{ left: px(active) + (px(active) > width / 2 ? -12 : 12) }}
          >
            <span className="text-caption text-subtle-foreground">{names[active]}</span>
            {lines.map((line) => <span key={line.key} className="flex items-center gap-2"><span aria-hidden className={cn("h-0.5 w-2.5 rounded-full bg-current", tones[line.tone])} /><span className="text-muted-foreground">{line.label}</span><span className="ml-auto pl-3 font-strong tabular-nums">{format(read(data[active], line.key))}</span></span>)}
          </div>
        ) : null}
        <table className="sr-only">
          <caption>{label}</caption>
          <thead><tr><td />{lines.map((line) => <th key={line.key} scope="col">{line.label}</th>)}</tr></thead>
          <tbody>{data.map((row, index) => <tr key={index}><th scope="row">{names[index]}</th>{lines.map((line) => <td key={line.key}>{format(read(row, line.key))}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}

type SparklineProps = Omit<React.ComponentProps<"div">, "children"> & {
  data: number[]
  tone?: ChartTone
  /** Adds a light area below the line. */
  fill?: boolean
  label?: string
}

/** A tiny line without axes, next to a number that is written out. */
function Sparkline({ data, tone = "neutral", fill, label, className, ...props }: SparklineProps) {
  const low = Math.min(...data), span = Math.max(...data) - low || 1
  const points = data.map((value, index) => [data.length > 1 ? (index / (data.length - 1)) * 100 : 50, 8 + (1 - (value - low) / span) * 84] as const)
  const path = points.map(([px, py], index) => `${index ? "L" : "M"}${px.toFixed(2)},${py.toFixed(2)}`).join("")
  return (
    <div data-slot="sparkline" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("relative h-10 w-full", tones[tone], className)} {...props}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        {fill ? <path d={`${path}V100H0Z`} className="fill-current opacity-10" /> : null}
        <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

export { Chart, Sparkline, type ChartProps, type ChartSeries, type ChartTone }
