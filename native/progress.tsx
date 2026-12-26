import { View } from "react-native"

import { useTheme } from "./theme"

function Progress({ value, label }: { /** 0 to 100. */ value: number; label: string }) {
  const { colors } = useTheme(), now = Math.min(100, Math.max(0, value))
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now }} style={{ height: 6, borderRadius: 3, overflow: "hidden", backgroundColor: colors.accent }}><View style={{ width: `${now}%`, height: 6, borderRadius: 3, backgroundColor: colors.foreground }} /></View>
}

export { Progress }
