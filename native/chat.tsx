import * as React from "react"
import { Animated, FlatList, Image, KeyboardAvoidingView, Platform, TextInput, View } from "react-native"
import { ArrowUpIcon, ChevronLeftIcon } from "react-native-heroicons/mini"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Avatar } from "./avatar"
import { IconButton } from "./button"
import { Text } from "./text"
import { corner, radius, useCalm, useTheme } from "./theme"

type ChatMessage = { id: string; text?: string; mine?: boolean; image?: string; imageLabel?: string; /** Below the message, for example “Read”. */ note?: string }
type ChatProps = {
  name: string
  about?: string
  photo?: string
  /** The oldest first. */
  messages: ChatMessage[]
  onSend: (text: string) => void
  /** The other side is writing. */
  typing?: boolean
  onBack?: () => void
  /** On the right at the top, for example a call. */
  action?: React.ReactNode
  /** Left of the field, for example a camera. */
  attach?: React.ReactNode
  labels?: { placeholder?: string; send?: string; back?: string; typing?: string; picture?: string }
}

/** A talk between two people, as a whole screen. */
function Chat({ name, about, photo, messages, onSend, typing, onBack, action, attach, labels }: ChatProps) {
  const { colors, shadow, font } = useTheme(), edge = useSafeAreaInsets(), [draft, setDraft] = React.useState("")
  const say = { placeholder: "Message", send: "Send", back: "Back", typing: `${name} is writing`, picture: "Picture", ...labels }, top = Math.max(edge.top, 20), empty = !draft.trim()
  const send = () => { if (empty) return; onSend(draft.trim()); setDraft("") }
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingTop: top, paddingBottom: 10, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        {onBack ? <IconButton icon={ChevronLeftIcon} label={say.back} variant="floating" size={44} onPress={onBack} /> : null}
        <Avatar name={name} src={photo} size={38} />
        <View style={{ flex: 1 }}><Text variant="item" numberOfLines={1} accessibilityRole="header">{name}</Text>{about ? <Text variant="caption" tone="muted" numberOfLines={1}>{about}</Text> : null}</View>
        {action}
      </View>
      {/* Upside down, so it opens at the newest message and stays there. */}
      <FlatList
        inverted
        data={[...messages].reverse()}
        keyExtractor={(message) => message.id}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 6, paddingVertical: 16, paddingHorizontal: 16 }}
        ListHeaderComponent={typing ? <Typing label={say.typing} /> : undefined}
        renderItem={({ item }) => (
          <View style={{ alignItems: item.mine ? "flex-end" : "flex-start", gap: 6 }}>
            {item.image ? <Image accessibilityLabel={item.imageLabel ?? say.picture} source={{ uri: item.image }} style={[{ width: 240, height: 180, backgroundColor: colors.muted }, corner(radius.xl - 2)]} /> : null}
            {item.text ? <View style={[{ maxWidth: "80%", paddingVertical: 11, paddingHorizontal: 16, borderWidth: 1 }, corner(radius.xl - 2), item.mine ? { backgroundColor: colors.primary, borderColor: "transparent" } : { backgroundColor: colors.card, borderColor: colors.border }]}><Text tone={item.mine ? "inverse" : "default"} selectable>{item.text}</Text></View> : null}
            {item.note ? <Text variant="caption" tone="subtle" style={{ paddingHorizontal: 8, paddingBottom: 6 }}>{item.note}</Text> : null}
          </View>
        )}
      />
      <View style={[{ flexDirection: "row", alignItems: "flex-end", gap: 4, margin: 12, marginTop: 0, marginBottom: Math.max(edge.bottom, 12), padding: 6, paddingLeft: attach ? 6 : 16, backgroundColor: colors.popover, borderWidth: 1, borderColor: colors.border }, corner(radius.xl), shadow]}>
        {attach}
        <TextInput accessibilityLabel={say.placeholder} placeholder={say.placeholder} placeholderTextColor={colors.subtleForeground} selectionColor={colors.brand} value={draft} onChangeText={setDraft} multiline submitBehavior="submit" returnKeyType="send" onSubmitEditing={send} style={[{ flex: 1, minHeight: 44, maxHeight: 130, paddingTop: 11, paddingBottom: 11, fontSize: 17, lineHeight: 22, color: colors.foreground, fontFamily: font }, { outlineStyle: "none" } as object]} />
        <IconButton icon={ArrowUpIcon} label={say.send} size={44} variant="primary" disabled={empty} onPress={send} />
      </View>
    </KeyboardAvoidingView>
  )
}

function Typing({ label }: { label: string }) {
  const { colors } = useTheme(), calm = useCalm(), beat = React.useRef(new Animated.Value(0)).current
  React.useEffect(() => {
    if (calm) return
    const loop = Animated.loop(Animated.timing(beat, { toValue: 1, duration: 1100, useNativeDriver: true }))
    loop.start()
    return () => loop.stop()
  }, [beat, calm])
  return <View accessible accessibilityLabel={label} accessibilityLiveRegion="polite" style={[{ flexDirection: "row", alignSelf: "flex-start", gap: 5, paddingVertical: 18, paddingHorizontal: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }, corner(radius.xl - 2)]}>{[0, 1, 2].map((dot) => <Animated.View key={dot} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.subtleForeground, opacity: beat.interpolate({ inputRange: [0, 0.15 + dot * 0.15, 0.3 + dot * 0.15, 0.6 + dot * 0.1, 1], outputRange: [0.35, 0.35, 1, 0.35, 0.35] }) }} />)}</View>
}

export { Chat }
export type { ChatMessage, ChatProps }
