"use client"

import * as React from "react"
import { ArrowTopRightOnSquareIcon, ShareIcon } from "@heroicons/react/16/solid"

import { Button } from "./button"
import { Switch } from "./choice"
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { CopyInput } from "./input"
import { toast } from "./toast"

type ShareSettings = { active: boolean; comments: boolean }

export function DialogShare({ trigger = <Button><ShareIcon />Share</Button>, title = "Share this offer", url = "https://studio.app/offer/2026-114", defaultValue = { active: true, comments: false }, onChange }: { trigger?: React.ReactNode; title?: string; url?: string; defaultValue?: ShareSettings; onChange?: (settings: ShareSettings) => void }) {
  const [settings, setSettings] = React.useState(defaultValue)
  const set = (part: Partial<ShareSettings>) => { const next = { ...settings, ...part }; setSettings(next); onChange?.(next) }
  const row = "flex cursor-pointer items-center justify-between gap-4"
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title}>
        <DialogBody className="gap-5">
          <label className={row}><span><span className="block">Anyone with the link can see it</span><span className="block text-sm text-subtle-foreground">Turn it off and the link stops working.</span></span><Switch checked={settings.active} onCheckedChange={(active) => set({ active })} /></label>
          {settings.active ? (
            <>
              <label className={row}><span>Allow comments</span><Switch checked={settings.comments} onCheckedChange={(comments) => set({ comments })} /></label>
              <Field label="Link"><CopyInput value={url} copyLabel="Copy link" onCopied={() => toast.success("Link copied")} /></Field>
            </>
          ) : null}
        </DialogBody>
        {settings.active ? <DialogFooter><Button asChild><a href={url} target="_blank" rel="noreferrer"><ArrowTopRightOnSquareIcon />Open</a></Button></DialogFooter> : null}
      </DialogContent>
    </Dialog>
  )
}
