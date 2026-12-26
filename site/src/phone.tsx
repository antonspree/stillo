import { SafeAreaProvider } from "react-native-safe-area-context"

import { AppWorkshop } from "../../native/app-workshop"
import { StilloProvider } from "../../native/theme"

type Start = NonNullable<React.ComponentProps<typeof AppWorkshop>["start"]>

/** The sample app alone. The website shows it inside a frame, so its sheets stay on the phone. */
export default function Phone({ start, dark }: { start: string; dark: boolean }) {
  return (
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: innerWidth, height: innerHeight }, insets: { top: 28, right: 0, bottom: 10, left: 0 } }} style={{ height: "100svh" }}>
      <StilloProvider scheme={dark ? "dark" : "light"} font="Geist Variable"><AppWorkshop start={start as Start} /></StilloProvider>
    </SafeAreaProvider>
  )
}
