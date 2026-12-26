import * as React from "react"
import { AccessibilityInfo, useColorScheme, type TextStyle, type ViewStyle } from "react-native"

/** Stillo for React Native. Change the look of every component here. */
const light = {
  background: "#f5f6f7", foreground: "#17191d", card: "#ffffff", popover: "#ffffff",
  primary: "#25282e", primaryForeground: "#ffffff",
  secondary: "rgba(23,25,29,0.06)", muted: "rgba(23,25,29,0.05)", accent: "rgba(23,25,29,0.07)",
  mutedForeground: "rgba(23,25,29,0.72)", subtleForeground: "rgba(23,25,29,0.64)",
  border: "rgba(23,25,29,0.1)", input: "rgba(23,25,29,0.18)", control: "rgba(23,25,29,0.52)",
  brand: "#2456e6", brandForeground: "#ffffff", brandSubtle: "rgba(36,86,230,0.09)",
  success: "#17713d", successSubtle: "rgba(23,113,61,0.10)", warning: "#855300", warningSubtle: "rgba(180,115,0,0.11)",
  destructive: "#bf2d27", destructiveSubtle: "rgba(191,45,39,0.09)", overlay: "rgba(16,18,22,0.36)",
}
const dark: typeof light = {
  background: "#121316", foreground: "#f4f5f6", card: "#1b1d21", popover: "#25272c",
  primary: "#f4f5f6", primaryForeground: "#17191d",
  secondary: "rgba(255,255,255,0.09)", muted: "rgba(255,255,255,0.07)", accent: "rgba(255,255,255,0.1)",
  mutedForeground: "rgba(255,255,255,0.72)", subtleForeground: "rgba(255,255,255,0.62)",
  border: "rgba(255,255,255,0.12)", input: "rgba(255,255,255,0.22)", control: "rgba(255,255,255,0.48)",
  brand: "#8caaff", brandForeground: "#0e1630", brandSubtle: "rgba(140,170,255,0.15)",
  success: "#62d391", successSubtle: "rgba(98,211,145,0.14)", warning: "#f2bd55", warningSubtle: "rgba(242,189,85,0.14)",
  destructive: "#ff9088", destructiveSubtle: "rgba(255,144,136,0.14)", overlay: "rgba(0,0,0,0.6)",
}

type Colors = typeof light
type Scheme = "light" | "dark"

const text = {
  display: { fontSize: 38, lineHeight: 44, fontWeight: "600", letterSpacing: -1.2 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: "600", letterSpacing: -0.6 },
  heading: { fontSize: 21, lineHeight: 28, fontWeight: "600", letterSpacing: -0.4 },
  item: { fontSize: 17, lineHeight: 23, fontWeight: "600", letterSpacing: -0.1 },
  body: { fontSize: 17, lineHeight: 24, fontWeight: "400" },
  small: { fontSize: 15, lineHeight: 20, fontWeight: "400" },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
} satisfies Record<string, TextStyle>

/** The soft corners of Stillo. iOS draws them as a superellipse. */
const corner = (radius: number) => ({ borderRadius: radius, borderCurve: "continuous" }) as const
const radius = { sm: 10, md: 14, lg: 18, xl: 24, sheet: 36 }

const shadow = (scheme: Scheme): ViewStyle => ({ boxShadow: scheme === "dark" ? "0 2px 6px rgba(0,0,0,0.35), 0 8px 28px rgba(0,0,0,0.5)" : "0 2px 6px rgba(23,25,29,0.05), 0 8px 28px rgba(23,25,29,0.12)" })

type Theme = { scheme: Scheme; colors: Colors; /** For example "Geist", once you loaded it with expo-font. */ font?: string; shadow: ViewStyle; setScheme: (scheme: Scheme | null) => void }
const Context = React.createContext<Theme>({ scheme: "light", colors: light, shadow: shadow("light"), setScheme: () => {} })

type StilloProviderProps = {
  children: React.ReactNode
  /** Fixes light or dark. Otherwise it follows the phone. */
  scheme?: Scheme | null
  font?: string
  /** Your own colors on top, for example { light: { brand: "#0a7d5a" } }. */
  colors?: { light?: Partial<Colors>; dark?: Partial<Colors> }
}

/** Once at the root of the app, inside SafeAreaProvider. */
function StilloProvider({ children, scheme: fixed = null, font, colors }: StilloProviderProps) {
  const phone = useColorScheme() === "dark" ? "dark" : "light"
  const [picked, setPicked] = React.useState<Scheme | null>(fixed)
  React.useEffect(() => setPicked(fixed), [fixed])
  const scheme = picked ?? phone
  const theme = React.useMemo<Theme>(() => ({ scheme, font, shadow: shadow(scheme), setScheme: setPicked, colors: { ...(scheme === "dark" ? dark : light), ...colors?.[scheme] } }), [scheme, font, colors])
  return <Context value={theme}>{children}</Context>
}

const useTheme = () => React.useContext(Context)

/** True when someone asked the phone for less motion. */
function useCalm() {
  const [calm, setCalm] = React.useState(false)
  React.useEffect(() => {
    let gone = false
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (!gone) setCalm(on) }, () => {})
    const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", setCalm)
    return () => { gone = true; listener.remove() }
  }, [])
  return calm
}

export { corner, radius, StilloProvider, text, useCalm, useTheme }
export type { Colors, Scheme, Theme }
