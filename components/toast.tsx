"use client"

import * as React from "react"
import { CheckCircleIcon, ExclamationCircleIcon } from "@heroicons/react/16/solid"
import { Toaster as Sonner, toast } from "sonner"

/** Place it once at the root of your app, then call toast("Invoice sent"). */
function Toaster(props: React.ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      position="bottom-center"
      duration={5000}
      icons={{ success: <CheckCircleIcon className="size-4" />, error: <ExclamationCircleIcon className="size-4 text-destructive" /> }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-2.5 border border-border bg-popover py-3 pr-2.5 pl-3.5 text-sm text-popover-foreground shadow-popover backdrop-blur-lg squircle-lg",
          content: "min-w-0 flex-1",
          description: "text-subtle-foreground",
          actionButton: "h-8 shrink-0 rounded-[8px] px-[11px] font-strong text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster, toast }
