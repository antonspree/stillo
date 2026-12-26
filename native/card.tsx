import { View, type ViewProps } from "react-native"

import { corner, radius, useTheme } from "./theme"

/** Holds one thing. raised lifts the single most important one. */
function Card({ raised, flush, style, ...props }: ViewProps & { raised?: boolean; /** Without inner space, for pictures and rows. */ flush?: boolean }) {
  const { colors, shadow } = useTheme()
  return <View style={[{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, ...corner(radius.xl) }, raised ? shadow : null, flush ? { overflow: "hidden" } : { padding: 18 }, style]} {...props} />
}

export { Card }
