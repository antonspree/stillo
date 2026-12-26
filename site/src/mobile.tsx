import * as React from "react"

import registry from "../../registry.json"
import { CodeBlock } from "../../components/code-block"
import { Segment, SegmentItem } from "../../components/segment"
import { Command } from "./command"

const items = Object.entries(registry.native.items as Record<string, { about: string; exports: string[]; type: string }>).filter(([, item]) => item.type === "component")
const starts = [["today", "Day"], ["projects", "Projects"], ["project", "Details"], ["chat", "Chat"], ["new", "Sheet"], ["me", "Settings"]]
const code = `import { SafeAreaProvider } from "react-native-safe-area-context"
import { AppWorkshop } from "./components/stillo/app-workshop"
import { StilloProvider } from "./components/stillo/theme"

export default function App() {
  return (
    <SafeAreaProvider>
      <StilloProvider>
        <AppWorkshop />
      </StilloProvider>
    </SafeAreaProvider>
  )
}`

export function Mobile({ dark }: { dark: boolean }) {
  const [start, setStart] = React.useState("today")
  return (
    <main className="mx-auto w-full max-w-[1136px] px-4 pb-24 sm:px-6">
      <section className="grid items-center gap-x-18 gap-y-12 pt-16 pb-24 max-sm:pt-10 max-sm:pb-16 lg:grid-cols-[minmax(0,1fr)_430px]">
        <div className="grid min-w-0 justify-items-start gap-6">
          <h1 className="text-[68px] leading-none font-semibold tracking-[-0.045em] text-balance max-sm:text-[44px]">Quiet on the phone, too</h1>
          <p className="max-w-[46ch] text-[19px] leading-[29px] text-pretty text-muted-foreground max-sm:text-[17px] max-sm:leading-[26px]">The same look for React Native and Expo. The dock floats where your thumb is, times are pulled along a ruler, and a swipe ticks things off.</p>
          <Command>npx stillo init</Command>
          <div className="grid max-w-full justify-items-start gap-3 pt-2"><p id="look-at" className="text-sm text-subtle-foreground">This app is real. Try it, or jump to a view:</p><Segment value={start} onValueChange={setStart} aria-labelledby="look-at" className="max-w-full overflow-x-auto [scrollbar-width:none]">{starts.map(([value, name]) => <SegmentItem key={value} value={value} className="px-3">{name}</SegmentItem>)}</Segment></div>
        </div>
        <div className="justify-self-center rounded-[58px] bg-[#0b0c0e] p-3 shadow-dialog [corner-shape:squircle] dark:shadow-[0_0_0_1px_var(--border),var(--elevation-dialog)] max-sm:rounded-[44px] max-sm:p-2">
          <iframe key={start + dark} title="Sample app for phones" src={`#phone/${start}${dark ? "/dark" : ""}`} className="block h-[812px] w-[390px] rounded-[46px] border-0 bg-background [corner-shape:squircle] max-sm:h-[720px] max-sm:w-[calc(100vw-48px)] max-sm:rounded-[36px]" />
        </div>
      </section>
      <section aria-labelledby="parts">
        <div className="grid items-end gap-x-18 gap-y-4 pb-10 lg:grid-cols-2"><h2 id="parts" className="text-[38px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance max-sm:text-title">{items.length} files, all yours</h2><p className="text-[19px] leading-[29px] text-muted-foreground max-sm:text-lg">Plain React Native without an animation library. In an Expo project <code className="font-mono text-[0.85em]">npx stillo</code> notices by itself what it has to copy.</p></div>
        <ul className="grid border-b border-border md:grid-cols-2 md:gap-x-18">{items.map(([name, item]) => <li key={name} className="grid content-start gap-1 border-t border-border py-4.5"><h3 className="font-mono">{name}</h3><p className="text-muted-foreground">{item.about}</p></li>)}</ul>
      </section>
      <section className="grid items-start gap-x-18 grid-cols-[minmax(0,1fr)] gap-y-8 pt-24 max-sm:pt-16 lg:grid-cols-2">
        <div className="min-w-0"><h2 className="text-[38px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance max-sm:text-title">See it on your own phone</h2><ol className="mt-6 grid gap-5">{[["npx create-expo-app@latest studio --template blank-typescript", "Makes an app"], ["npx stillo init && npx stillo add app-workshop", "Inside its folder, brings Stillo along"], ["npx expo start", "Scan the code with Expo Go"]].map(([command, text]) => <li key={command} className="grid min-w-0 grid-cols-[minmax(0,1fr)] justify-items-start gap-2"><p className="font-strong">{text}</p><Command>{command}</Command></li>)}</ol></div>
        <div className="min-w-0"><CodeBlock title="App.tsx" code={code} /></div>
      </section>
    </main>
  )
}
