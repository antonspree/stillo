import * as React from "react"
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native"

import { useCalm } from "./theme"

type PressProps = Omit<PressableProps, "style" | "children"> & { children?: React.ReactNode; style?: StyleProp<ViewStyle>; /** How small it gets under a finger. 1 stands still. */ scale?: number }

/** Gives way a little under a finger. The base of everything that can be tapped. */
function Press({ children, style, scale = 0.97, disabled, onPressIn, onPressOut, ...props }: PressProps) {
  const size = React.useRef(new Animated.Value(1)).current, calm = useCalm()
  const to = (value: number) => Animated.spring(size, { toValue: calm ? 1 : value, speed: 40, bounciness: 4, useNativeDriver: true }).start()
  return (
    <Animated.View style={[{ transform: [{ scale: size }] }, disabled ? { opacity: 0.45 } : null, style]}>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPressIn={(event) => { to(scale); onPressIn?.(event) }} onPressOut={(event) => { to(1); onPressOut?.(event) }} style={{ flexGrow: 1 }} {...props}>{children}</Pressable>
    </Animated.View>
  )
}

export { Press }
export type { PressProps }
