import { View } from "react-native"

import type { Icon } from "./button"
import { Text } from "./text"
import { corner, useTheme } from "./theme"

/** A state in one or two words. Colors always come with an icon or a clear word. */
function Badge({ children, tone = "neutral", icon: Icon }: { children: string; tone?: "neutral" | "brand" | "success" | "warning" | "destructive"; icon?: Icon }) {
  const { colors } = useTheme()
  const [ink, ground] = { neutral: [colors.mutedForeground, colors.accent], brand: [colors.brand, colors.brandSubtle], success: [colors.success, colors.successSubtle], warning: [colors.warning, colors.warningSubtle], destructive: [colors.destructive, colors.destructiveSubtle] }[tone]
  return <View style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, minHeight: 26, paddingHorizontal: 10, backgroundColor: ground, ...corner(9) }}>{Icon ? <Icon size={14} color={ink} /> : null}<Text variant="caption" strong style={{ color: ink }}>{children}</Text></View>
}

export { Badge }
