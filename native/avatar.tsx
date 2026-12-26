import { Image, View } from "react-native"

import { Text } from "./text"
import { useTheme } from "./theme"

function Avatar({ name, src, size = 44 }: { name: string; src?: string; size?: number }) {
  const { colors } = useTheme(), parts = name.trim().split(/\s+/), letters = ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
  const frame = { width: size, height: size, borderRadius: size / 2 }
  if (src) return <Image accessibilityLabel={name} source={{ uri: src }} style={frame} />
  return <View accessible accessibilityRole="image" accessibilityLabel={name} style={[frame, { alignItems: "center", justifyContent: "center", backgroundColor: colors.primary }]}><Text maxFontSizeMultiplier={1} tone="inverse" strong style={{ fontSize: size * 0.35, lineHeight: size * 0.5 }}>{letters}</Text></View>
}

export { Avatar }
