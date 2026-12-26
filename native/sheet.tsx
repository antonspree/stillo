import * as React from "react"
import { Animated, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, View, useWindowDimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Text } from "./text"
import { corner, radius, useCalm, useTheme } from "./theme"

type SheetProps = { open: boolean; onClose: () => void; title: string; children: React.ReactNode; closeLabel?: string }

/** Comes up from below for one short task. Pull it down, tap beside it or go back to close. */
function Sheet({ open, onClose, title, children, closeLabel = "Close" }: SheetProps) {
  const { colors, shadow } = useTheme(), edge = useSafeAreaInsets(), calm = useCalm(), { height } = useWindowDimensions()
  const [shown, setShown] = React.useState(open), y = React.useRef(new Animated.Value(height)).current
  const close = React.useRef(onClose)
  close.current = onClose
  React.useEffect(() => {
    if (open) { setShown(true); y.setValue(calm ? 0 : height); Animated.spring(y, { toValue: 0, speed: calm ? 1000 : 14, bounciness: calm ? 0 : 3, useNativeDriver: true }).start() }
    else Animated.timing(y, { toValue: height, duration: calm ? 0 : 200, useNativeDriver: true }).start(() => setShown(false))
  }, [open, calm, height, y])
  const pan = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, move) => move.dy > 4,
    onPanResponderMove: (_, move) => y.setValue(Math.max(0, move.dy)),
    onPanResponderRelease: (_, move) => { if (move.dy > 110 || move.vy > 1) close.current(); else Animated.spring(y, { toValue: 0, speed: 20, bounciness: 3, useNativeDriver: true }).start() },
    onPanResponderTerminate: () => Animated.spring(y, { toValue: 0, useNativeDriver: true }).start(),
  }), [y])
  return (
    <Modal visible={shown} transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: colors.overlay, opacity: y.interpolate({ inputRange: [0, height * 0.6], outputRange: [1, 0], extrapolate: "clamp" }) }}><Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={{ flex: 1 }} /></Animated.View>
        <Animated.View accessibilityViewIsModal role="dialog" aria-label={title} style={[{ margin: 8, marginBottom: Math.max(8, edge.bottom / 2), paddingHorizontal: 20, paddingBottom: 20, backgroundColor: colors.card, transform: [{ translateY: y }] }, corner(radius.sheet), shadow]}>
          <View {...pan.panHandlers} style={{ paddingBottom: 14 }}><View style={{ height: 28, alignItems: "center", justifyContent: "center" }}><View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.input }} /></View><Text variant="heading" accessibilityRole="header" style={{ fontSize: 24, lineHeight: 32 }}>{title}</Text></View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

export { Sheet }
export type { SheetProps }
