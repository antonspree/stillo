import * as React from "react"
import { TextInput, View, type TextInputProps } from "react-native"
import { MagnifyingGlassIcon } from "react-native-heroicons/outline"

import { Text } from "./text"
import { corner, radius, useTheme } from "./theme"

type InputProps = TextInputProps & { /** Stays visible above the field. */ label?: string; hint?: string; /** Says what is wrong and how to fix it. */ error?: string; icon?: React.ComponentType<{ size?: number; color?: string }> }

function Input({ label, hint, error, icon: Icon, style, onFocus, onBlur, ...props }: InputProps) {
  const { colors, font } = useTheme(), [focus, setFocus] = React.useState(false), message = error ?? hint
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text variant="small" strong tone="muted">{label}</Text> : null}
      <View style={{ justifyContent: "center" }}>
        {Icon ? <View pointerEvents="none" style={{ position: "absolute", left: 16, zIndex: 1 }}><Icon size={20} color={colors.subtleForeground} /></View> : null}
        <TextInput
          accessibilityLabel={label ?? props.placeholder}
          accessibilityHint={message}
          placeholderTextColor={colors.subtleForeground}
          selectionColor={colors.brand}
          onFocus={(event) => { setFocus(true); onFocus?.(event) }}
          onBlur={(event) => { setFocus(false); onBlur?.(event) }}
          style={[{ minHeight: 52, paddingVertical: 12, paddingRight: 16, paddingLeft: Icon ? 46 : 16, fontSize: 17, color: colors.foreground, fontFamily: font, backgroundColor: colors.muted, borderWidth: 2, borderColor: error ? colors.destructive : focus ? colors.brand : "transparent", ...corner(radius.lg) }, { outlineStyle: "none" } as object, style]}
          {...props}
        />
      </View>
      {message ? <Text variant="caption" tone={error ? "destructive" : "subtle"} accessibilityLiveRegion="polite">{message}</Text> : null}
    </View>
  )
}

const SearchInput = (props: Omit<InputProps, "icon" | "label">) => <Input icon={MagnifyingGlassIcon} placeholder="Search" returnKeyType="search" autoCorrect={false} clearButtonMode="while-editing" {...props} />

export { Input, SearchInput }
export type { InputProps }
