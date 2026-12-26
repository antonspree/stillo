import * as React from "react"

import { Button } from "./button"

type Point = [number, number]
const four: Point[] = [[140, 290], [140, 20], [10, 205], [205, 205]]
const zero: Point[] = [[60, 20], [10, 85], [10, 225], [60, 290], [130, 290], [180, 225], [180, 85], [130, 20], [60, 20]]

/** A folding ruler laid out along the points. */
function Folded({ points, x }: { points: Point[]; x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {points.slice(1).map(([toX, toY], index) => {
        const [fromX, fromY] = points[index], length = Math.hypot(toX - fromX, toY - fromY), turn = (Math.atan2(toY - fromY, toX - fromX) * 180) / Math.PI
        return (
          <g key={index} transform={`translate(${fromX} ${fromY}) rotate(${turn.toFixed(2)})`}>
            <g className="animate-[stillo-lay_700ms_cubic-bezier(0.3,1.3,0.5,1)_both] [transform-origin:0_0] motion-reduce:animate-none" style={{ animationDelay: `${index * 70}ms` }}>
              <rect x="-15" y="-15" width={length + 30} height="30" rx="15" fill={index % 2 ? "#f7d264" : "#f3c33c"} />
              {Array.from({ length: Math.max(0, Math.floor(length / 9) - 3) }, (_, mark) => <rect key={mark} x={(mark + 2) * 9 - 0.8} y="-14" width="1.6" height={(mark + 2) % 5 ? 7 : 13} fill="#5b4300" />)}
            </g>
          </g>
        )
      })}
      {points.slice(0, -1).map(([px, py], index) => <g key={index}><circle cx={px} cy={py} r="6.5" fill="#8d9197" /><circle cx={px} cy={py} r="2.5" fill="#d9dbde" /></g>)}
    </g>
  )
}

type PageNotFoundProps = { title?: string; description?: string; homeHref?: string; homeLabel?: string; /** A second way out, for example help or search. */ action?: React.ReactNode }

export function PageNotFound({ title = "We measured wrong", description = "This page does not exist, or not any more.", homeHref = "/", homeLabel = "Go to the start page", action }: PageNotFoundProps) {
  return (
    <main className="flex min-h-[min(100svh,720px)] flex-col items-center justify-center gap-9 px-5 py-14 text-center">
      <style>{"@keyframes stillo-lay { from { opacity: 0; transform: rotate(-70deg); } }"}</style>
      <svg role="img" aria-label="404, laid out with folding rulers" viewBox="0 0 740 320" className="h-auto w-full max-w-[620px] overflow-visible"><Folded points={four} x={10} /><Folded points={zero} x={270} /><Folded points={four} x={510} /></svg>
      <div><h1 className="text-[52px] leading-[1.06] font-semibold tracking-[-0.035em] text-balance max-sm:text-display">{title}</h1><p className="mt-3.5 text-lg text-balance text-muted-foreground">{description}</p></div>
      <div className="flex flex-wrap justify-center gap-2"><Button variant="primary" asChild><a href={homeHref}>{homeLabel}</a></Button>{action}</div>
    </main>
  )
}
