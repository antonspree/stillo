"use client"

import * as React from "react"

import { Button } from "./button"
import { cn } from "./cn"

type CodeBlockProps = Omit<React.ComponentProps<"figure">, "children" | "title"> & {
  code: string
  /** In the bar at the top, for example the name of the file. */
  title?: React.ReactNode
  /** Colors JavaScript, TypeScript, JSON, CSS and shell in a light way. text leaves it plain. */
  language?: "code" | "shell" | "text"
  numbers?: boolean
  /** Lines with a tinted ground, counted from 1. */
  highlight?: number[]
  copyLabel?: string
  copiedLabel?: string
  /** For full highlighting: gets the text of one line and returns it colored. */
  renderLine?: (line: string, index: number) => React.ReactNode
}

const words = "import|from|export|default|const|let|var|function|return|if|else|for|while|of|in|new|async|await|class|extends|type|interface|try|catch|throw|switch|case|break|continue|typeof|as"
const patterns = {
  code: new RegExp(`(?<note>\\/\\*[\\s\\S]*?(?:\\*\\/|$)|(?<!:)\\/\\/[^\\n]*)|(?<text>"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|(?<word>\\b(?:${words})\\b(?!\\s*[:=]))|(?<name>(?<=<\\/?)[A-Z][\\w.]*|\\b[A-Za-z_$][\\w$]*(?=\\())`, "g"),
  shell: /(?<note>(?<=^|\s)#[^\n]*)|(?<text>"(?:[^"\\]|\\.)*"|'[^']*')|(?<name>(?<=^\s*)[\w./-]+)|(?<word>(?<=\s)--?[\w-]+)/gm,
}
const looks: Record<string, string> = { note: "text-subtle-foreground italic", text: "text-brand", word: "text-subtle-foreground", name: "font-semibold" }

/** Splits into lines of colored parts. Strings and comments may span several lines. */
function parts(code: string, language: "code" | "shell" | "text") {
  const lines: { text: string; look?: string }[][] = [[]]
  const add = (text: string, look?: string) => text.split("\n").forEach((piece, index) => { if (index) lines.push([]); if (piece) lines.at(-1)!.push({ text: piece, look }) })
  if (language === "text") add(code)
  else {
    let last = 0
    for (const match of code.matchAll(patterns[language])) {
      add(code.slice(last, match.index))
      add(match[0], looks[Object.keys(match.groups!).find((kind) => match.groups![kind] !== undefined)!])
      last = match.index + match[0].length
    }
    add(code.slice(last))
  }
  return lines
}

function CodeBlock({ code, title, language = "code", numbers = true, highlight, copyLabel = "Copy", copiedLabel = "Copied", renderLine, className, ...props }: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(timer) }, [copied])
  const source = code.replace(/\n+$/, "")
  const lines = React.useMemo(() => parts(source, language), [source, language])
  const plain = renderLine ? source.split("\n") : null
  const copy = <Button variant="ghost" size="sm" aria-live="polite" onClick={async () => { try { await navigator.clipboard.writeText(source); setCopied(true) } catch {} }} className={cn(copied && "text-success hover:text-success")}>{copied ? copiedLabel : copyLabel}</Button>
  return (
    <figure data-slot="code-block" className={cn("group/code relative min-w-0 overflow-hidden border border-border bg-card text-card-foreground squircle-lg", className)} {...props}>
      {title ? <figcaption className="flex h-11 items-center justify-between gap-3 border-b border-border pr-1.5 pl-4 font-mono text-sm text-muted-foreground"><span className="truncate">{title}</span><span className="shrink-0 font-sans">{copy}</span></figcaption> : null}
      <pre tabIndex={0} className="overflow-x-auto py-3 font-mono text-[13.5px] leading-[22px] outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
        <code className="grid w-max min-w-full">
          {lines.map((line, index) => (
            <span key={index} data-line={index + 1} className={cn("block pr-5", numbers ? "pl-0" : "pl-4", highlight?.includes(index + 1) && "bg-brand-subtle")}>
              {numbers ? <span aria-hidden className="mr-4 inline-block w-7 text-right text-subtle-foreground/75 select-none">{index + 1}</span> : null}
              {plain ? renderLine!(plain[index] ?? "", index) : line.length ? line.map((part, place) => part.look ? <span key={place} className={part.look}>{part.text}</span> : part.text) : "\u200b"}
            </span>
          ))}
        </code>
      </pre>
      {title ? null : <span className="absolute top-1.5 right-1.5 rounded-md bg-card opacity-0 transition-opacity group-focus-within/code:opacity-100 group-hover/code:opacity-100 pointer-coarse:opacity-100">{copy}</span>}
    </figure>
  )
}

export { CodeBlock, type CodeBlockProps }
