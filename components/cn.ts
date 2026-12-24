import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "title", "heading", "item", "caption"],
      shadow: ["raised", "hover", "popover", "dialog"],
      "font-weight": ["strong"],
      container: ["page", "wide", "panel", "dialog", "alert"],
    },
    classGroups: { rounded: [{ squircle: ["sm", "md", "lg", "xl"] }] },
  },
})

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs))
}
