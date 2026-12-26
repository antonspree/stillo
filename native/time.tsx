import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { Text } from "./text"
import { corner, radius, useTheme } from "./theme"

const STEP = 12
type TimeRulerProps = {
  /** Minutes since midnight, 10:30 is 630. */
  value: number
  onValueChange: (value: number) => void
  /** First and last hour. */
  hours?: [number, number]
  /** Minutes between two marks. */
  step?: 5 | 10 | 15 | 30
  label?: string
  /** "de-DE" writes 14:15, "en-US" 2:15 PM. */
  language?: string
}

/** A time to pull into place like on a ruler. */
function TimeRuler({ value, onValueChange, hours: [from, to] = [7, 18], step = 15, label = "Time", language = "en-GB" }: TimeRulerProps) {
  const { colors } = useTheme(), [width, setWidth] = React.useState(0), list = React.useRef<React.ComponentRef<typeof ScrollView>>(null)
  const marks = Math.round(((to - from) * 60) / step), at = Math.min(marks, Math.max(0, Math.round((value - from * 60) / step))), last = React.useRef(-1)
  const say = (mark: number, short = false) => new Intl.DateTimeFormat(language, short ? { hour: "numeric" } : { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, 0, from * 60 + mark * step)).replace(/^0(?=\d)/, "")
  const change = (mark: number) => { const next = Math.min(marks, Math.max(0, mark)); if (next !== at) onValueChange(from * 60 + next * step) }
  // Follows a value from outside, but does not fight a finger.
  React.useEffect(() => { if (width && last.current !== at) { last.current = at; list.current?.scrollTo({ x: at * STEP, animated: false }) } }, [at, width])
  return (
    <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: say(at) }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(event) => { last.current = -1; change(at + (event.nativeEvent.actionName === "increment" ? 1 : -1)) }}>
      <Text variant="display" center maxFontSizeMultiplier={1.2} style={{ fontSize: 40, lineHeight: 46, paddingBottom: 10, fontVariant: ["tabular-nums"] }}>{say(at)}</Text>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ height: 58 }}>
        {width ? (
          <ScrollView ref={list} horizontal showsHorizontalScrollIndicator={false} snapToInterval={STEP} decelerationRate="fast" scrollEventThrottle={16} contentOffset={{ x: at * STEP, y: 0 }}
            onScroll={(event) => { const mark = Math.min(marks, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / STEP))); if (mark !== last.current) { last.current = mark; change(mark) } }}
            contentContainerStyle={{ paddingHorizontal: width / 2 - STEP / 2 }}>
            {Array.from({ length: marks + 1 }, (_, mark) => { const hour = (mark * step) % 60 === 0; return <View key={mark} style={{ width: STEP, height: 58, alignItems: "center" }}><View style={{ width: 1.5, height: hour ? 24 : 13, borderRadius: 1, backgroundColor: hour ? colors.foreground : colors.control }} />{hour ? <Text variant="caption" tone="muted" center maxFontSizeMultiplier={1.1} style={{ position: "absolute", top: 32, width: 60 }}>{say(mark, true)}</Text> : null}</View> })}
          </ScrollView>
        ) : null}
        <View pointerEvents="none" style={{ position: "absolute", top: -4, left: width / 2 - 1.5, width: 3, height: 34, borderRadius: 2, backgroundColor: colors.brand }} />
      </View>
    </View>
  )
}

/** The next days in a row. */
function DayStrip({ days, value, onValueChange, language = "en-GB" }: { /** Five to seven fit on a phone. */ days: Date[]; value: Date; onValueChange: (day: Date) => void; language?: string }) {
  const { colors } = useTheme(), same = (one: Date, two: Date) => one.toDateString() === two.toDateString()
  const short = new Intl.DateTimeFormat(language, { weekday: "short" }), long = new Intl.DateTimeFormat(language, { weekday: "long", day: "numeric", month: "long" })
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 2, marginHorizontal: -6 }}>
      {days.map((day) => { const on = same(day, value), ink = on ? { color: colors.primaryForeground } : null; return <Pressable key={day.toDateString()} accessibilityRole="radio" accessibilityLabel={long.format(day)} accessibilityState={{ checked: on }} onPress={() => onValueChange(day)} style={[{ flex: 1, height: 60, alignItems: "center", justifyContent: "center" }, corner(radius.lg), on ? { backgroundColor: colors.primary } : null]}><Text variant="caption" tone="muted" maxFontSizeMultiplier={1.2} style={ink}>{short.format(day)}</Text><Text variant="item" maxFontSizeMultiplier={1.2} style={ink}>{day.getDate()}</Text></Pressable> })}
    </View>
  )
}

export { DayStrip, TimeRuler }
export type { TimeRulerProps }
