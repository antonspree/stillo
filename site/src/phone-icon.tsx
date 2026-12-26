import * as React from "react"

type Web = React.ComponentType<{ width?: number; height?: number; style?: React.CSSProperties }>

/** Gives a Heroicon for the browser the props it has on a phone. */
export const phoneIcon = (Icon: Web) => function PhoneIcon({ size = 24, color }: { size?: number; color?: string }) {
  return <Icon width={size} height={size} style={{ color, flexShrink: 0 }} />
}
