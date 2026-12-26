import * as React from "react"
import { Animated, Pressable, View } from "react-native"
import { CheckIcon } from "react-native-heroicons/micro"

import { Avatar } from "./avatar"
import { Press } from "./press"
import { Text } from "./text"
import { corner, radius, useCalm, useTheme } from "./theme"

type OnOff = { value: boolean; onValueChange: (value: boolean) => void; label: string; disabled?: boolean }

/** Works right away, without a save button. */
function Switch({ value, onValueChange, label, disabled }: OnOff) {
  const { colors, scheme } = useTheme(), calm = useCalm()
  const at = React.useRef(new Animated.Value(value ? 1 : 0)).current
  React.useEffect(() => { Animated.spring(at, { toValue: value ? 1 : 0, speed: calm ? 1000 : 22, bounciness: calm ? 0 : 7, useNativeDriver: true }).start() }, [at, value, calm])
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value, disabled }} disabled={disabled} hitSlop={8} onPress={() => onValueChange(!value)} style={{ width: 52, height: 32, borderRadius: 16, padding: 3, opacity: disabled ? 0.45 : 1, backgroundColor: value ? colors.primary : colors.input }}>
      <Animated.View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: value && scheme === "dark" ? colors.primaryForeground : "#ffffff", boxShadow: "0 1px 4px rgba(0,0,0,0.25)", transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }} />
    </Pressable>
  )
}

/** A round one, for things to tick off. */
function Checkbox({ value, onValueChange, label, disabled }: OnOff) {
  const { colors } = useTheme()
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: value, disabled }} disabled={disabled} onPress={() => onValueChange(!value)} style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.45 : 1 }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center", borderWidth: value ? 0 : 1.75, borderColor: colors.control, backgroundColor: value ? colors.primary : "transparent" }}>{value ? <CheckIcon size={16} color={colors.primaryForeground} /> : null}</View>
    </Pressable>
  )
}

/** Two to four views of the same thing. */
function Segment<Value extends string>({ options, value, onValueChange, label }: { options: { value: Value; label: string; icon?: React.ComponentType<{ size?: number; color?: string }> }[]; value: Value; onValueChange: (value: Value) => void; label: string }) {
  const { colors, scheme } = useTheme()
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", gap: 2, padding: 4, backgroundColor: colors.muted, ...corner(radius.lg) }}>
      {options.map(({ value: one, label: name, icon: Icon }) => {
        const on = one === value, ink = on ? colors.foreground : colors.subtleForeground
        return <Pressable key={one} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onValueChange(one)} style={[{ flex: 1, height: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, ...corner(radius.md) }, on ? { backgroundColor: scheme === "dark" ? "#3a3d44" : colors.card, boxShadow: "0 1px 3px rgba(23,25,29,0.12)" } : null]}>{Icon ? <Icon size={16} color={ink} /> : null}<Text variant="small" strong numberOfLines={1} style={{ color: ink }}>{name}</Text></Pressable>
      })}
    </View>
  )
}

/** Picks a person, or any short word when person is off. */
function Chip({ children, selected, onPress, person }: { children: string; selected: boolean; onPress: () => void; person?: string }) {
  const { colors } = useTheme()
  return <Press accessibilityState={{ selected }} onPress={onPress} style={{ borderWidth: selected ? 2 : 1, margin: selected ? 0 : 1, borderColor: selected ? colors.foreground : colors.input, ...corner(radius.md) }}><View style={{ height: 42, flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: person ? 6 : 14, paddingRight: 14 }}>{person ? <Avatar name={person} size={30} /> : null}<Text variant="small" strong>{children}</Text></View></Press>
}

export { Checkbox, Chip, Segment, Switch }
