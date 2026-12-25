"use client"

import * as React from "react"

import { Button } from "./button"
import { Dropzone, FileItem, FileList, type DropzoneProps } from "./dropzone"

type Upload = { id: string; file: File; status: "uploading" | "done" | "error"; progress: number }
type Send = (file: File, tools: { signal: AbortSignal; onProgress: (percent: number) => void }) => Promise<void>

/** Stands in for your server. Files with "fail" in the name do not arrive. */
const pretend: Send = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
  let percent = 0
  const timer = setInterval(() => {
    percent += 4 + Math.random() * 9
    if (signal.aborted) { clearInterval(timer); reject(signal.reason) }
    else if (percent > 60 && /fail/i.test(file.name)) { clearInterval(timer); reject(new Error("fail")) }
    else if (percent >= 100) { clearInterval(timer); resolve() }
    else onProgress(percent)
  }, 140)
})

type UploadFilesProps = Pick<DropzoneProps, "accept" | "maxSize" | "maxFiles" | "size" | "title" | "hint"> & {
  /** Sends one file and reports how far it is. */
  send?: Send
  onChange?: (files: File[]) => void
}

/** Takes files, uploads them and shows what is running and what is finished. */
export function UploadFiles({ send = pretend, onChange, maxSize = 20 * 1024 * 1024, maxFiles, hint = "Photos, plans and PDF up to 20 MB", ...props }: UploadFilesProps) {
  const [uploads, setUploads] = React.useState<Upload[]>([])
  const runs = React.useRef(new Map<string, AbortController>())
  const change = React.useRef(onChange)
  React.useEffect(() => { change.current = onChange })
  React.useEffect(() => { change.current?.(uploads.filter((upload) => upload.status === "done").map((upload) => upload.file)) }, [uploads])
  React.useEffect(() => { const all = runs.current; return () => all.forEach((run) => run.abort()) }, [])

  const patch = (id: string, part: Partial<Upload>) => setUploads((now) => now.map((upload) => upload.id === id ? { ...upload, ...part } : upload))
  function start(id: string, file: File) {
    const run = new AbortController()
    runs.current.set(id, run)
    patch(id, { status: "uploading", progress: 0 })
    send(file, { signal: run.signal, onProgress: (progress) => patch(id, { progress }) })
      .then(() => patch(id, { status: "done", progress: 100 }), () => { if (!run.signal.aborted) patch(id, { status: "error" }) })
  }
  const add = (files: File[]) => {
    const next = files.map((file) => ({ id: crypto.randomUUID(), file, status: "uploading" as const, progress: 0 }))
    setUploads((now) => [...now, ...next])
    next.forEach(({ id, file }) => start(id, file))
  }
  const remove = (id: string) => { runs.current.get(id)?.abort(); setUploads((now) => now.filter((upload) => upload.id !== id)) }

  const running = uploads.filter((upload) => upload.status !== "done"), finished = uploads.filter((upload) => upload.status === "done")
  const list = (title: string, items: Upload[], action?: React.ReactNode) => items.length ? (
    <section>
      <div className="mb-2 flex min-h-8 items-center justify-between"><h3 className="text-sm font-strong text-muted-foreground">{title} <span className="font-normal text-subtle-foreground">{items.length}</span></h3>{action}</div>
      <FileList>{items.map((upload) => <FileItem key={upload.id} name={upload.file.name} size={upload.file.size} progress={upload.progress} status={upload.status} error="Did not arrive. Check your connection." onRemove={() => remove(upload.id)} onRetry={() => start(upload.id, upload.file)} />)}</FileList>
    </section>
  ) : null
  return (
    <div className="mx-auto grid w-full max-w-panel gap-5">
      <Dropzone onFiles={add} maxSize={maxSize} maxFiles={maxFiles === undefined ? undefined : Math.max(0, maxFiles - uploads.length)} hint={hint} {...props} />
      {list("Uploading", running)}
      {list("Finished", finished, <Button variant="ghost" size="sm" onClick={() => setUploads(running)}>Clear</Button>)}
    </div>
  )
}
