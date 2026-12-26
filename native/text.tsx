import { Text as Native, type TextProps as NativeProps } from "react-native"

import { text, useTheme } from "./theme"

type Tone = "default" | "muted" | "subtle" | "brand" | "success" | "warning" | "destructive" | "inverse"
type TextProps = NativeProps & { variant?: keyof typeof text; tone?: Tone; /** A bit stronger than the rest. */ strong?: boolean; center?: boolean }

const tones = { default: "foreground", muted: "mutedForeground", subtle: "subtleForeground", brand: "brand", success: "success", warning: "warning", destructive: "destructive", inverse: "primaryForeground" } as const

/** All text of an app. Grows with the text size of the phone. */
function Text({ variant = "body", tone = "default", strong, center, style, ...props }: TextProps) {
  const { colors, font } = useTheme(), big = variant === "display" || variant === "title"
  return <Native accessibilityRole={big ? "header" : undefined} maxFontSizeMultiplier={big ? 1.4 : 2} style={[text[variant], { color: colors[tones[tone]] }, font ? { fontFamily: font } : null, strong ? { fontWeight: "600" } : null, center ? { textAlign: "center" } : null, style]} {...props} />
}

export { Text }
export type { TextProps }
