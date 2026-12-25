import { Square2StackIcon } from "@heroicons/react/16/solid"

import { Button } from "../../components/button"
import { toast } from "../../components/toast"

export function copy(text: string, done = "Command copied") {
  const failed = () => toast.error("Copying is blocked here. Select the text instead.")
  if (!navigator.clipboard) return failed()
  navigator.clipboard.writeText(text).then(() => toast.success(done), failed)
}

export function Command({ children }: { children: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-md bg-muted py-1 pr-1 pl-3 font-mono text-sm">
      <span className="truncate">{children}</span>
      <Button variant="ghost" size="icon-sm" aria-label={`Copy ${children}`} onClick={() => copy(children)}><Square2StackIcon /></Button>
    </span>
  )
}
