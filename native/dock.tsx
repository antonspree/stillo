import * as React from "react"
import { Animated, Pressable, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IconButton, type Icon } from "./button"
import { Text } from "./text"
import { corner, radius, useCalm, useTheme } from "./theme"

type DockItem<Value extends string = string> = { value: Value; label: string; icon: Icon }
type DockProps<Value extends string> = {
  /** Three or four, with one short word each. */
  items: DockItem<Value>[]
  value: Value
  onValueChange: (value: Value) => void
  /** The one thing people make here, on the right. */
  action?: { label: string; icon: Icon; onPress: () => void }
}

/** The areas of an app, floating where the thumb is. Only the current one shows its name. */
function Dock<Value extends string>({ items, value, onValueChange, action }: DockProps<Value>) {
  const { colors, shadow } = useTheme(), edge = useSafeAreaInsets()
  const shell = { backgroundColor: colors.popover, borderWidth: 1, borderColor: colors.border, ...corner(radius.xl - 2), ...shadow }
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 20, right: 20, bottom: Math.max(edge.bottom, 16) + 4, flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
      <View accessibilityRole="tablist" style={[shell, { flexDirection: "row", gap: 2, padding: 5 }]}>{items.map((item) => <DockTab key={item.value} item={item} on={item.value === value} onPress={() => onValueChange(item.value)} />)}</View>
      {action ? <IconButton icon={action.icon} label={action.label} size={60} variant="floating" onPress={action.onPress} style={corner(radius.xl - 2)} /> : null}
    </View>
  )
}

function DockTab({ item: { label, icon: Icon }, on, onPress }: { item: DockItem; on: boolean; onPress: () => void }) {
  const { colors } = useTheme(), calm = useCalm(), small = useWindowDimensions().width < 375, open = React.useRef(new Animated.Value(on ? 1 : 0)).current, [width, setWidth] = React.useState(0)
  // Width cannot run on the native driver, but it is one small view.
  React.useEffect(() => { Animated.spring(open, { toValue: on ? 1 : 0, speed: calm ? 1000 : 18, bounciness: calm ? 0 : 4, useNativeDriver: false }).start() }, [open, on, calm])
  return (
    <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress} style={[{ height: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: small ? (on ? 10 : 7) : on ? 14 : 11 }, corner(radius.lg - 1), on ? { backgroundColor: colors.primary } : null]}>
      <Icon size={24} color={on ? colors.primaryForeground : colors.mutedForeground} />
      <Animated.View style={{ overflow: "hidden", opacity: open, width: width ? open.interpolate({ inputRange: [0, 1], outputRange: [0, width + 8], extrapolate: "clamp" }) : on ? undefined : 0 }}>
        {/* Laid out freely once to know how long the word is. */}
        <Text variant="small" strong numberOfLines={1} maxFontSizeMultiplier={1.2} onLayout={(event) => { const next = Math.ceil(event.nativeEvent.layout.width); if (next && next !== width) setWidth(next) }} style={{ position: width ? "absolute" : "relative", left: 8, color: on ? colors.primaryForeground : colors.mutedForeground }}>{label}</Text>
        <Text variant="small" aria-hidden style={{ opacity: 0 }}> </Text>
      </Animated.View>
    </Pressable>
  )
}

export { Dock }
export type { DockItem, DockProps }
