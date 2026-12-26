import * as React from "react"
import { AccessibilityInfo, Animated, Pressable, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Text } from "./text"
import { corner, radius, useCalm, useTheme } from "./theme"

type ToastMessage = { text: string; /** Takes it back or opens it. */ action?: { label: string; onPress: () => void } }
const Context = React.createContext<(message: string | ToastMessage) => void>(() => {})

/** Says briefly that something happened. Put it once around the app, inside StilloProvider. */
function ToastProvider({ children, lift = 80 }: { children: React.ReactNode; /** Room for the Dock below. */ lift?: number }) {
  const { colors, shadow } = useTheme(), edge = useSafeAreaInsets(), calm = useCalm()
  const [now, setNow] = React.useState<(ToastMessage & { key: number }) | null>(null), show = React.useRef(new Animated.Value(0)).current
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined), count = React.useRef(0)
  const hide = React.useCallback(() => { clearTimeout(timer.current); Animated.timing(show, { toValue: 0, duration: 140, useNativeDriver: true }).start(({ finished }) => { if (finished) setNow(null) }) }, [show])
  const toast = React.useCallback((message: string | ToastMessage) => {
    const next = typeof message === "string" ? { text: message } : message
    clearTimeout(timer.current)
    setNow({ ...next, key: ++count.current })
    AccessibilityInfo.announceForAccessibility(next.text)
    show.setValue(0)
    Animated.spring(show, { toValue: 1, speed: calm ? 1000 : 20, bounciness: calm ? 0 : 5, useNativeDriver: true }).start()
    timer.current = setTimeout(hide, next.action ? 6000 : 3000)
  }, [calm, hide, show])
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <Context value={toast}>
      {children}
      {now ? (
        <Animated.View key={now.key} pointerEvents="box-none" style={{ position: "absolute", left: 20, right: 20, bottom: Math.max(edge.bottom, 16) + lift, opacity: show, transform: [{ translateY: show.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
          <View style={[{ minHeight: 54, flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 18, paddingRight: 8, paddingVertical: 5, backgroundColor: colors.popover, borderWidth: 1, borderColor: colors.border }, corner(radius.lg), shadow]}>
            <Text strong style={{ flex: 1 }}>{now.text}</Text>
            {now.action ? <Pressable accessibilityRole="button" onPress={() => { now.action?.onPress(); hide() }} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 12 }}><Text strong tone="brand">{now.action.label}</Text></Pressable> : null}
          </View>
        </Animated.View>
      ) : null}
    </Context>
  )
}

/** toast("Saved") or toast({ text: "Done", action: { label: "Undo", onPress } }) */
const useToast = () => React.useContext(Context)

export { ToastProvider, useToast }
export type { ToastMessage }
