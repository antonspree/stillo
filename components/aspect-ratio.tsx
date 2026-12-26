import * as React from "react"

import { cn } from "./cn"

type AspectRatioProps = React.ComponentProps<"div"> & {
  /** Width divided by height, for example 16 / 9. */
  ratio?: number
}

/** Holds a picture, a video or a map in a fixed shape, so nothing jumps while it loads. */
function AspectRatio({ ratio = 16 / 9, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      className={cn("relative w-full overflow-hidden bg-accent squircle-lg [&>:is(img,video,iframe)]:absolute [&>:is(img,video,iframe)]:inset-0 [&>:is(img,video,iframe)]:size-full [&>:is(img,video)]:object-cover", className)}
      style={{ aspectRatio: ratio, ...style }}
      {...props}
    />
  )
}

export { AspectRatio }
