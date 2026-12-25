"use client"

import * as React from "react"
import { ArrowPathIcon, CheckIcon, DocumentIcon, PhotoIcon, PlusIcon, XMarkIcon } from "@heroicons/react/16/solid"
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { cn } from "./cn"
import { Progress } from "./progress"

/** 3250586 becomes "3.1 MB". */
function formatBytes(bytes: number, locale?: string) {
  const units = ["B", "KB", "MB", "GB", "TB"]
  const step = bytes > 0 ? Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024))) : 0
  return `${(bytes / 1024 ** step).toLocaleString(locale, { maximumFractionDigits: step > 1 ? 1 : 0 })} ${units[step]}`
}

/** The same rules as the accept attribute, also for files that are dropped. */
function accepts(file: File, accept?: string) {
  if (!accept) return true
  return accept.split(",").map((rule) => rule.trim().toLowerCase()).some((rule) =>
    rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule)
}

type DropzoneRejection = { file: File; reason: "type" | "size" | "count" }

type DropzoneProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  onFiles: (files: File[]) => void
  /** Called with what did not fit. Without it the reason shows below. */
  onReject?: (files: DropzoneRejection[]) => void
  /** Like the attribute of an input: ".csv,.xlsx" or "image/*". */
  accept?: string
  /** In bytes, for one file. */
  maxSize?: number
  /** How many files may still be added. 1 turns off multiple selection. */
  maxFiles?: number
  disabled?: boolean
  /** sm is a slim row, lg a large area. */
  size?: "sm" | "lg"
  icon?: React.ReactNode
  title?: React.ReactNode
  /** Says which files and how large. */
  hint?: React.ReactNode
  name?: string
  id?: string
  labels?: { type?: (file: File) => string; size?: (file: File, max: string) => string; count?: (max: number) => string }
}

/** Takes files by click, by drop and with the keyboard. */
function Dropzone({ onFiles, onReject, accept, maxSize, maxFiles, disabled, size = "lg", icon, title = <>Drop files here or <u className="decoration-control underline-offset-4">choose them</u></>, hint, name, id, labels, className, "aria-describedby": describedBy, ...props }: DropzoneProps) {
  const auto = React.useId()
  const field = id ?? auto
  const input = React.useRef<HTMLInputElement>(null)
  const depth = React.useRef(0)
  const [over, setOver] = React.useState(false)
  const [problem, setProblem] = React.useState<string>()

  function take(list: FileList | null) {
    if (!list?.length || disabled) return
    const good: File[] = [], bad: DropzoneRejection[] = []
    for (const file of list) {
      const reason = !accepts(file, accept) ? "type" : maxSize && file.size > maxSize ? "size" : maxFiles !== undefined && good.length >= maxFiles ? "count" : null
      if (reason) bad.push({ file, reason }); else good.push(file)
    }
    setProblem(undefined)
    if (bad.length) {
      if (onReject) onReject(bad)
      else {
        const { file, reason } = bad[0]
        setProblem(reason === "type" ? labels?.type?.(file) ?? `“${file.name}” has the wrong type.` : reason === "size" ? labels?.size?.(file, formatBytes(maxSize!)) ?? `“${file.name}” is larger than ${formatBytes(maxSize!)}.` : labels?.count?.(maxFiles!) ?? `Only ${maxFiles} ${maxFiles === 1 ? "file fits" : "files fit"} here.`)
      }
    }
    if (good.length) onFiles(good)
    if (input.current) input.current.value = ""
  }

  return (
    <div className={cn("grid gap-1.5", className)}>
      <div
        data-slot="dropzone"
        data-over={over || undefined}
        onDragEnter={(event) => { event.preventDefault(); depth.current++; if (!disabled) setOver(true) }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => { depth.current--; if (depth.current <= 0) { depth.current = 0; setOver(false) } }}
        onDrop={(event) => { event.preventDefault(); depth.current = 0; setOver(false); take(event.dataTransfer.files) }}
        className={cn(
          "relative border-[1.5px] border-dashed border-input bg-card transition-[border-color,background-color] squircle-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          disabled ? "opacity-45" : "hover:border-control data-over:border-brand data-over:bg-brand-subtle",
          problem && "border-destructive"
        )}
        {...props}
      >
        <label htmlFor={field} className={cn("flex items-center gap-3", !disabled && "cursor-pointer", size === "lg" ? "flex-col gap-1.5 px-6 py-9 text-center" : "px-4 py-3.5")}>
          <span aria-hidden className={cn("grid shrink-0 place-items-center text-subtle-foreground transition-transform [&_svg]:size-5", size === "lg" && "mb-1.5 size-12 rounded-full bg-muted [&_svg]:size-[22px]", over && "-translate-y-0.5 text-brand")}>{icon ?? <ArrowUpTrayIcon />}</span>
          <span className="min-w-0">
            <span className="block font-strong">{title}</span>
            {hint ? <span id={`${field}-hint`} className="block text-sm text-subtle-foreground">{hint}</span> : null}
          </span>
        </label>
        <input ref={input} id={field} name={name} type="file" className="sr-only" accept={accept} multiple={maxFiles !== 1} disabled={disabled} aria-describedby={describedBy ?? (hint ? `${field}-hint` : undefined)} onChange={(event) => take(event.target.files)} />
      </div>
      <p role="alert" className="text-caption font-normal text-destructive empty:hidden">{problem}</p>
    </div>
  )
}

function FileList({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="file-list" className={cn("divide-y divide-border overflow-hidden border border-border bg-card squircle-lg", className)} {...props} />
}

type FileItemProps = Omit<React.ComponentProps<"li">, "children"> & {
  name: string
  /** In bytes. */
  size?: number
  /** Address of a small picture. */
  preview?: string
  /** 0 to 100 while it uploads. */
  progress?: number
  status?: "waiting" | "uploading" | "done" | "error"
  /** Says what went wrong. */
  error?: React.ReactNode
  onRemove?: () => void
  onRetry?: () => void
  labels?: { waiting?: string; done?: string; remove?: string; retry?: string }
}

function FileItem({ name, size, preview, progress, status = progress === undefined ? "done" : progress >= 100 ? "done" : "uploading", error, onRemove, onRetry, labels, className, ...props }: FileItemProps) {
  const words = { waiting: "Waiting", done: "Uploaded", remove: "Remove", retry: "Try again", ...labels }
  const picture = /\.(png|jpe?g|gif|webp|avif|heic|svg)$/i.test(name)
  return (
    <li data-slot="file-item" data-status={status} className={cn("flex items-center gap-3 px-3.5 py-3", className)} {...props}>
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-sm bg-muted text-muted-foreground [&_svg]:size-4">
        {preview ? <img src={preview} alt="" className="size-full object-cover" /> : picture ? <PhotoIcon /> : <DocumentIcon />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-strong" title={name}>{name}</p>
        {status === "uploading" ? (
          <div className="mt-1.5 flex items-center gap-3"><Progress size="sm" value={progress} label={name} /><span className="w-9 text-right text-caption text-subtle-foreground tabular-nums">{Math.round(progress ?? 0)}%</span></div>
        ) : (
          <p className={cn("flex items-center gap-1 text-caption font-normal text-subtle-foreground", status === "error" && "text-destructive")}>
            {status === "error" ? error ?? "Upload failed." : <>{size !== undefined ? `${formatBytes(size)} · ` : null}{status === "done" ? <><CheckIcon className="size-3.5 text-success" />{words.done}</> : words.waiting}</>}
          </p>
        )}
      </div>
      <div className="-mr-1.5 flex shrink-0">
        {status === "error" && onRetry ? <Button variant="ghost" size="icon-sm" aria-label={`${words.retry}: ${name}`} onClick={onRetry}><ArrowPathIcon /></Button> : null}
        {onRemove ? <Button variant="ghost" size="icon-sm" aria-label={`${words.remove}: ${name}`} onClick={onRemove}><XMarkIcon /></Button> : null}
      </div>
    </li>
  )
}

type ImageInputProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** Whose picture it is. Shows the initials until there is one. */
  name: string
  src?: string
  onFile: (file: File, preview: string) => void
  /** In bytes. */
  maxSize?: number
  label?: string
  hint?: React.ReactNode
}

/** Picks the picture of a person or a team and shows it right away. */
function ImageInput({ name, src, onFile, maxSize = 1024 * 1024, label = "Change picture", hint = `Up to ${formatBytes(maxSize)}`, className, ...props }: ImageInputProps) {
  const [preview, setPreview] = React.useState<string>()
  const [problem, setProblem] = React.useState<string>()
  React.useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  return (
    <div data-slot="image-input" className={cn("flex items-center gap-4", className)} {...props}>
      <label className="group/image relative shrink-0 cursor-pointer rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
        <Avatar name={name || "?"} src={preview ?? src} className="size-16 text-xl" />
        <span aria-hidden className="absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full bg-card text-muted-foreground shadow-[var(--elevation-raised),0_0_0_1px_var(--border)] transition-colors group-hover/image:text-foreground"><PlusIcon className="size-4" /></span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={label}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (!file) return
            if (!file.type.startsWith("image/")) return setProblem("This is not a picture.")
            if (file.size > maxSize) return setProblem(`The picture is larger than ${formatBytes(maxSize)}.`)
            setProblem(undefined)
            const url = URL.createObjectURL(file)
            setPreview(url)
            onFile(file, url)
          }}
        />
      </label>
      <div className="min-w-0 text-sm">
        <p className="font-strong">{label}</p>
        <p role={problem ? "alert" : undefined} className={problem ? "text-destructive" : "text-subtle-foreground"}>{problem ?? hint}</p>
      </div>
    </div>
  )
}

export { Dropzone, FileItem, FileList, ImageInput, accepts, formatBytes, type DropzoneProps, type DropzoneRejection, type FileItemProps }
