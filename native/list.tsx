import * as React from "react"
import { Animated, PanResponder, Pressable, View } from "react-native"
import { CheckIcon, ChevronRightIcon } from "react-native-heroicons/micro"

import type { Icon } from "./button"
import { Card } from "./card"
import { Text } from "./text"
import { useCalm, useTheme } from "./theme"

/** Rows in one card with lines between them. inset is where the lines start. */
function List({ children, inset = 16 }: { children: React.ReactNode; inset?: number }) {
  const { colors } = useTheme(), rows = React.Children.toArray(children)
  return <Card flush>{rows.map((row, index) => <React.Fragment key={React.isValidElement(row) ? row.key : index}>{index ? <View style={{ height: 1, marginLeft: inset, backgroundColor: colors.border }} /> : null}{row}</React.Fragment>)}</Card>
}

type ListRowProps = {
  title: string
  description?: string
  /** In front of the text: an Avatar or a Checkbox. */
  start?: React.ReactNode
  icon?: Icon
  /** On the right in quiet text. */
  value?: string
  /** On the right: a Switch or a Badge. */
  end?: React.ReactNode
  onPress?: () => void
  /** Struck through and quiet. */
  done?: boolean
  destructive?: boolean
}

/** With onPress the whole row can be tapped and shows an arrow. */
function ListRow({ title, description, start, icon: Icon, value, end, onPress, done, destructive }: ListRowProps) {
  const { colors } = useTheme()
  const inside = (
    <>
      {start}
      {Icon ? <Icon size={22} color={destructive ? colors.destructive : colors.subtleForeground} /> : null}
      <View style={{ flex: 1, gap: 1, paddingVertical: 11 }}>
        <Text strong numberOfLines={2} tone={destructive ? "destructive" : done ? "subtle" : "default"} style={done ? { textDecorationLine: "line-through" } : null}>{title}</Text>
        {description ? <Text variant="small" tone="muted" numberOfLines={2}>{description}</Text> : null}
      </View>
      {value ? <Text tone="muted" style={{ fontVariant: ["tabular-nums"] }}>{value}</Text> : null}
      {end}
      {onPress && !end && !destructive ? <ChevronRightIcon size={16} color={colors.subtleForeground} /> : null}
    </>
  )
  const row = { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 14, paddingLeft: start ? 8 : 16, paddingRight: 16, backgroundColor: colors.card } as const
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [row, pressed ? { opacity: 0.6 } : null]}>{inside}</Pressable> : <View style={row}>{inside}</View>
}

type SwipeRowProps = { children: React.ReactNode; onSwipe: () => void; label?: string; icon?: Icon; disabled?: boolean }

/** Pull to the right to finish something. The same action needs a button in the row as well. */
function SwipeRow({ children, onSwipe, label = "Done", icon: Icon = CheckIcon, disabled }: SwipeRowProps) {
  const { colors } = useTheme(), calm = useCalm(), x = React.useRef(new Animated.Value(0)).current
  const now = React.useRef({ onSwipe, disabled, calm })
  now.current = { onSwipe, disabled, calm }
  const pan = React.useMemo(() => {
    const home = () => Animated.spring(x, { toValue: 0, speed: now.current.calm ? 1000 : 16, bounciness: 3, useNativeDriver: true }).start()
    return PanResponder.create({
      // Only when a finger clearly moves sideways, so scrolling stays free.
      onMoveShouldSetPanResponder: (_, move) => !now.current.disabled && move.dx > 8 && Math.abs(move.dx) > Math.abs(move.dy) * 1.6,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, move) => x.setValue(Math.max(0, move.dx > 150 ? 150 + (move.dx - 150) / 4 : move.dx)),
      onPanResponderRelease: (_, move) => { home(); if (move.dx > 110 || (move.dx > 50 && move.vx > 0.8)) now.current.onSwipe() },
      onPanResponderTerminate: home,
    })
  }, [x])
  return (
    <View accessibilityActions={disabled ? [] : [{ name: "activate", label }]} onAccessibilityAction={() => onSwipe()} style={{ overflow: "hidden" }}>
      <Animated.View aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 22, backgroundColor: colors.success, opacity: x.interpolate({ inputRange: [0, 4], outputRange: [0, 1], extrapolate: "clamp" }) }}><Icon size={18} color={colors.background} /><Text strong style={{ color: colors.background }}>{label}</Text></Animated.View>
      <Animated.View {...pan.panHandlers} style={[{ transform: [{ translateX: x }] }, { userSelect: "none" } as object]}>{children}</Animated.View>
    </View>
  )
}

export { List, ListRow, SwipeRow }
export type { ListRowProps, SwipeRowProps }
