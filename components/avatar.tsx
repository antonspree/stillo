"use client"

import * as React from "react"
import { Avatar as Primitive } from "radix-ui"

import { cn } from "./cn"

type AvatarProps = Omit<React.ComponentProps<typeof Primitive.Root>, "children"> & {
  name: string
  src?: string
  size?: "sm" | "md" | "lg"
}

const sizes = { sm: "size-6 text-[10px]", md: "size-8 text-xs", lg: "size-12 text-[17px]" }

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase()
}

function Avatar({ name, src, size = "md", className, ...props }: AvatarProps) {
  return (
    <Primitive.Root
      role="img"
      aria-label={name}
      title={name}
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-semibold text-primary-foreground",
        sizes[size],
        className
      )}
      {...props}
    >
      {src ? <Primitive.Image src={src} alt="" className="size-full object-cover" /> : null}
      <Primitive.Fallback>{initials(name)}</Primitive.Fallback>
    </Primitive.Root>
  )
}

/** Overlaps up to three avatars and counts the rest. */
function AvatarGroup({ people, max = 3, size = "sm", className }: { people: { name: string; src?: string }[]; max?: number; size?: AvatarProps["size"]; className?: string }) {
  const rest = people.length - max
  return (
    <span className={cn("inline-flex items-center", className)}>
      {people.slice(0, max).map((person, index) => (
        <Avatar key={person.name + index} {...person} size={size} className={cn("ring-2 ring-card", index > 0 && "-ml-1")} />
      ))}
      {rest > 0 ? <span className="ml-2 text-caption text-subtle-foreground">+{rest}</span> : null}
    </span>
  )
}

export { Avatar, AvatarGroup, type AvatarProps }
