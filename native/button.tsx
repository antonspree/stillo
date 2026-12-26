import * as React from "react"
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from "react-native"

import { Press, type PressProps } from "./press"
import { Text } from "./text"
import { corner, radius, useTheme } from "./theme"

/** Heroicons take size and color. */
type Icon = React.ComponentType<{ size?: number; color?: string }>

type ButtonProps = Omit<PressProps, "children" | "style"> & { children: string; variant?: "primary" | "secondary" | "ghost" | "destructive"; icon?: Icon; /** Shows a wheel and takes no taps. */ busy?: boolean; /** As wide as its text. */ inline?: boolean; style?: StyleProp<ViewStyle> }

/** One primary per screen, at the bottom where the thumb is. */
function Button({ children, variant = "secondary", icon: Icon, busy, inline, disabled, style, ...props }: ButtonProps) {
  const { colors } = useTheme()
  const ink = { primary: colors.primaryForeground, secondary: colors.foreground, ghost: colors.foreground, destructive: colors.destructive }[variant]
  const ground = { primary: colors.primary, secondary: colors.secondary, ghost: "transparent", destructive: colors.destructiveSubtle }[variant]
  return (
    <Press disabled={disabled || busy} style={[{ minHeight: 54, backgroundColor: ground, ...corner(radius.lg) }, inline ? { alignSelf: "flex-start" } : null, style]} {...props}>
      <View style={{ flex: 1, minHeight: 54, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, paddingHorizontal: 20 }}>
        {busy ? <ActivityIndicator color={ink} /> : Icon ? <Icon size={18} color={ink} /> : null}
        <Text variant="item" numberOfLines={1} style={{ color: ink }}>{children}</Text>
      </View>
    </Press>
  )
}

type IconButtonProps = Omit<PressProps, "children"> & { icon: Icon; /** Says what it does, for screen readers. */ label: string; variant?: "primary" | "secondary" | "ghost" | "floating"; size?: number }

function IconButton({ icon: Icon, label, variant = "ghost", size = 48, style, ...props }: IconButtonProps) {
  const { colors, shadow } = useTheme()
  const ground: ViewStyle = { primary: { backgroundColor: colors.primary }, secondary: { backgroundColor: colors.secondary }, ghost: {}, floating: { backgroundColor: colors.popover, borderWidth: 1, borderColor: colors.border, ...shadow } }[variant]
  return <Press accessibilityLabel={label} hitSlop={Math.max(0, (48 - size) / 2)} scale={0.94} style={[{ width: size, height: size, ...corner(size * 0.3) }, ground, style]} {...props}><View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Icon size={size > 44 ? 22 : 18} color={variant === "primary" ? colors.primaryForeground : colors.foreground} /></View></Press>
}

export { Button, IconButton }
export type { ButtonProps, Icon, IconButtonProps }
