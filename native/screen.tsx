import * as React from "react"
import { Animated, KeyboardAvoidingView, Platform, View } from "react-native"
import { ChevronLeftIcon } from "react-native-heroicons/mini"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IconButton } from "./button"
import { Text } from "./text"
import { useCalm, useTheme } from "./theme"

type ScreenProps = {
  /** Large at the top, small in the bar once the page moves up. */
  title: string
  /** A quiet line above the title, for example the date. */
  above?: string
  /** Draw the head of the page yourself. The title then only shows in the bar. */
  header?: React.ReactNode
  /** Fills the top edge to edge, for example a picture. Goes with onBack. */
  cover?: React.ReactNode
  coverHeight?: number
  onBack?: () => void
  backLabel?: string
  /** On the right in the bar, one IconButton. */
  action?: React.ReactNode
  /** Stays at the bottom: the one primary Button. */
  footer?: React.ReactNode
  /** Leaves room for a Dock. */
  dock?: boolean
  children: React.ReactNode
}

/** The frame of every view. */
function Screen({ title, above, header, cover, coverHeight = 330, onBack, backLabel = "Back", action, footer, dock, children }: ScreenProps) {
  const { colors } = useTheme(), edge = useSafeAreaInsets(), calm = useCalm()
  const [up, setUp] = React.useState(false), show = React.useRef(new Animated.Value(0)).current, enter = React.useRef(new Animated.Value(0)).current
  const top = Math.max(edge.top, 20), bottom = Math.max(edge.bottom, 16), turn = cover ? coverHeight - top - 76 : 44
  React.useEffect(() => { Animated.timing(show, { toValue: up ? 1 : 0, duration: calm ? 0 : 180, useNativeDriver: true }).start() }, [show, up, calm])
  React.useEffect(() => { Animated.timing(enter, { toValue: 1, duration: calm ? 0 : 280, useNativeDriver: true }).start() }, [enter, calm])
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <Animated.ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) => { const next = event.nativeEvent.contentOffset.y > turn; if (next !== up) setUp(next) }}
        contentContainerStyle={{ paddingTop: cover ? 0 : top + (onBack ? 60 : 20), paddingBottom: bottom + (dock || footer ? 100 : 24) }}
        style={{ flex: 1, opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }] }}
      >
        {cover ? <View style={{ height: coverHeight, overflow: "hidden" }}>{cover}</View> : null}
        <View style={[{ paddingHorizontal: 20 }, cover ? { marginTop: -28, paddingTop: 26, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderCurve: "continuous", backgroundColor: colors.background } : null]}>
          {header ?? <View style={{ paddingBottom: 20 }}>{above ? <Text tone="muted">{above}</Text> : null}<Text variant={cover ? "title" : "display"}>{title}</Text></View>}
          {children}
        </View>
      </Animated.ScrollView>

      <View pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: top + 52, paddingTop: top, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Animated.View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: show, backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border }} />
        {onBack ? <IconButton icon={ChevronLeftIcon} label={backLabel} variant="floating" size={44} onPress={onBack} /> : <View style={{ width: 44 }} />}
        <Animated.View aria-hidden={!up} style={{ flex: 1, opacity: show, transform: [{ translateY: show.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}><Text variant="item" center numberOfLines={1}>{title}</Text></Animated.View>
        <View style={{ minWidth: 44, alignItems: "flex-end" }}>{action}</View>
      </View>

      {footer ? <View style={{ position: "absolute", left: 20, right: 20, bottom: bottom + 4 }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  )
}

/** A titled part of a screen. */
function ScreenSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={{ paddingTop: 28, gap: 12 }}><Text variant="heading" accessibilityRole="header">{title}</Text>{children}</View>
}

export { Screen, ScreenSection }
export type { ScreenProps }
