import * as React from "react"
import { Image, Pressable, View } from "react-native"
import { CalendarDaysIcon, CameraIcon, ChatBubbleLeftRightIcon, FingerPrintIcon, LanguageIcon, LifebuoyIcon, PhoneIcon, PlusIcon, RectangleStackIcon, UserCircleIcon } from "react-native-heroicons/outline"
import { ChatBubbleLeftIcon, MapPinIcon, MoonIcon, SunIcon } from "react-native-heroicons/mini"

import { Avatar } from "./avatar"
import { Button, IconButton } from "./button"
import { Card } from "./card"
import { Chat, type ChatMessage } from "./chat"
import { Checkbox, Chip, Segment, Switch } from "./choice"
import { Dock } from "./dock"
import { Input, SearchInput } from "./input"
import { List, ListRow, SwipeRow } from "./list"
import { Progress } from "./progress"
import { Screen, ScreenSection } from "./screen"
import { Sheet } from "./sheet"
import { Text } from "./text"
import { corner, radius, useTheme } from "./theme"
import { DayStrip, TimeRuler } from "./time"
import { ToastProvider, useToast } from "./toast"

type Job = { id: string; at: number; title: string; place: string; done: boolean }
type Project = { id: string; name: string; state: string; progress: number; image: string; alt: string; steps: [string, string][] }
type Tab = "today" | "projects" | "chats" | "me"

const picture = (name: string) => `https://stilloui.com/samples/native/${name}.png`
const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`
const jobsToday: Job[] = [
  { id: "1", at: 480, title: "Sand the counter", place: "Café Linde", done: true }, { id: "2", at: 750, title: "Set up the shelf", place: "Bookshop, with Mara", done: false },
  { id: "3", at: 840, title: "Measure the front desk", place: "Practice Dr. Seidel", done: false }, { id: "4", at: 930, title: "Call Lena Kurz back", place: "About the kind of wood", done: false },
]
const projects: Project[] = [
  { id: "linde", name: "Café Linde", state: "Opens on 12 February", progress: 62, image: picture("counter"), alt: "Counter made of oak below three lamps", steps: [["Sand the counter", "Today"], ["First coat of oil", "Thu"], ["Cut the shelves", "Fri"]] },
  { id: "books", name: "Bookshop", state: "Set up today at 12:30", progress: 88, image: picture("shelf"), alt: "Shelf with books", steps: [["Load the shelf", "11:30"], ["Set it up", "12:30"], ["Handover with a photo", "16:00"]] },
  { id: "seidel", name: "Practice Dr. Seidel", state: "Waits for measuring", progress: 12, image: picture("bench"), alt: "Bench with two cushions", steps: [["Measuring", "14:00"], ["Draw a draft", "Fri"]] },
  { id: "kurz", name: "Family Kurz", state: "Call back about the wood", progress: 30, image: picture("table"), alt: "Long table with a bowl of fruit", steps: [["Call Lena back", "15:30"], ["Send samples", "Thu"]] },
]
const talks = [["Lena Kurz", "Do three lamps fit above it?", "9:12"], ["Mara Vogt", "The van is loaded.", "8:47"], ["Tuana Sari", "The plan is uploaded.", "Tue"]]
const firstMessages: ChatMessage[] = [{ id: "a", text: "Good morning! How far are you with the counter?" }, { id: "b", mine: true, image: picture("counter"), imageLabel: "The counter, almost done", text: "The body stands. Tomorrow it gets its first coat of oil.", note: "Read" }, { id: "c", text: "Oh, it turned out beautiful! Do three lamps fit above it?" }]
const today = new Date(2027, 0, 20), days = [0, 1, 2, 5, 6, 7].map((day) => new Date(2027, 0, 20 + day))
const left = (count: number) => (count === 0 ? "All done for today" : count === 1 ? "One more thing" : `${count} more things`)

type AppWorkshopProps = { /** Where the sample starts. */ start?: Tab | "project" | "chat" | "new" }

/** A complete sample app for a workshop. Replace the data, then put its parts into the screens of your router. */
export function AppWorkshop(props: AppWorkshopProps) {
  return <ToastProvider><Workshop {...props} /></ToastProvider>
}

function Workshop({ start = "today" }: AppWorkshopProps) {
  const { colors, scheme, setScheme } = useTheme(), toast = useToast()
  const [tab, setTab] = React.useState<Tab>(start === "project" ? "projects" : start === "chat" ? "chats" : start === "new" ? "today" : start)
  const [inside, setInside] = React.useState<string | null>(start === "project" ? "linde" : start === "chat" ? "chat" : null)
  const [jobs, setJobs] = React.useState(jobsToday), [ticked, setTicked] = React.useState<string[]>([]), [search, setSearch] = React.useState("")
  const [messages, setMessages] = React.useState(firstMessages), [typing, setTyping] = React.useState(false), [bells, setBells] = React.useState({ dates: true, messages: true, week: false })
  const [sheet, setSheet] = React.useState(start === "new"), [name, setName] = React.useState(start === "new" ? "Hang the lamps" : ""), [day, setDay] = React.useState(days[1]), [time, setTime] = React.useState(630), [who, setWho] = React.useState("Me")
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const mark = (id: string, done: boolean) => setJobs((list) => list.map((job) => (job.id === id ? { ...job, done } : job)))
  const finish = (job: Job) => { mark(job.id, !job.done); if (!job.done) toast({ text: "Done", action: { label: "Undo", onPress: () => mark(job.id, false) } }) }
  const demo = () => toast("This is a demo")
  const send = (text: string) => {
    setMessages((list) => [...list, { id: `${Date.now()}`, text, mine: true }])
    timers.current.push(setTimeout(() => setTyping(true), 700), setTimeout(() => { setTyping(false); setMessages((list) => [...list, { id: `${Date.now()}-back`, text: "Perfect, then I order them today." }]) }, 2300))
  }
  const save = () => {
    const now = day.toDateString() === today.toDateString()
    if (now) setJobs((list) => [...list, { id: `${Date.now()}`, at: time, title: name.trim(), place: who === "Me" ? "Only you" : `With ${who}`, done: false }].sort((a, b) => a.at - b.at))
    setSheet(false)
    setInside(null)
    if (now) setTab("today")
    toast(`Added for ${now ? "today" : new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(day)}, ${clock(time)}`)
  }

  const project = projects.find((entry) => entry.id === inside)
  if (inside === "chat") return <Chat name="Lena Kurz" about="Café Linde" messages={messages} typing={typing} onSend={send} onBack={() => { setInside(null); setTab("chats") }} action={<IconButton icon={PhoneIcon} label="Call" onPress={demo} />} attach={<IconButton icon={CameraIcon} label="Add a photo" size={44} onPress={demo} />} />
  if (project) return (
    <Screen title={project.name} cover={<Image source={{ uri: project.image }} accessibilityLabel={project.alt} resizeMode="cover" style={{ width: "100%", height: 330 }} />} onBack={() => setInside(null)} footer={<Button variant="primary" icon={ChatBubbleLeftIcon} onPress={() => setInside("chat")}>Message Lena</Button>}
      header={<View><Text variant="title">{project.name}</Text><Text tone="muted" style={{ paddingTop: 2, paddingBottom: 16 }}>{project.state}</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}><View style={{ flex: 1 }}><Progress value={project.progress} label="Progress" /></View><Text strong>{project.progress} %</Text></View></View>}>
      <ScreenSection title="What comes next"><List inset={64}>{project.steps.map(([title, when]) => { const key = project.id + title, on = ticked.includes(key); return <ListRow key={key} title={title} value={when} done={on} start={<Checkbox label={title} value={on} onValueChange={() => setTicked(on ? ticked.filter((entry) => entry !== key) : [...ticked, key])} />} /> })}</List></ScreenSection>
      <ScreenSection title="Who is in"><View style={{ flexDirection: "row", gap: 18 }}>{["Jonas Reil", "Mara Vogt", "Lena Kurz"].map((person) => <View key={person} style={{ alignItems: "center", gap: 6 }}><Avatar name={person} size={56} /><Text variant="small" tone="muted">{person.split(" ")[0]}</Text></View>)}</View></ScreenSection>
    </Screen>
  )

  const found = projects.filter((entry) => entry.name.toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {tab === "today" ? (
        <Screen key="today" title="Today" above="Wednesday, 20 January" dock>
          {jobs.some((job) => job.id === "2" && !job.done) ? (
            <Card raised flush>
              <Image source={{ uri: picture("shelf") }} accessibilityLabel="Shelf with books" resizeMode="cover" style={{ width: "100%", height: 168 }} />
              <View style={{ padding: 18 }}><Text variant="heading">Set up the shelf in the bookshop</Text><Text tone="muted" style={{ paddingTop: 4, paddingBottom: 16 }}>At 12:30, 20 minutes away</Text><View style={{ flexDirection: "row", gap: 8 }}><Button variant="primary" icon={MapPinIcon} onPress={demo} style={{ flex: 1 }}>Start driving</Button><IconButton icon={PhoneIcon} label="Call the bookshop" variant="secondary" size={54} onPress={demo} style={corner(radius.lg)} /></View></View>
            </Card>
          ) : null}
          <ScreenSection title={left(jobs.filter((job) => !job.done).length)}>
            <List inset={70}>{jobs.map((job) => <SwipeRow key={job.id} disabled={job.done} onSwipe={() => finish(job)}><ListRow title={job.title} description={job.place} value={clock(job.at)} done={job.done} start={<Checkbox label={job.title} value={job.done} onValueChange={() => finish(job)} />} /></SwipeRow>)}</List>
          </ScreenSection>
        </Screen>
      ) : null}
      {tab === "projects" ? (
        <Screen key="projects" title="Projects" dock>
          <View style={{ gap: 14 }}>
            <SearchInput value={search} onChangeText={setSearch} />
            {found.map((entry) => (
              <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`${entry.name}, ${entry.state}`} onPress={() => setInside(entry.id)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
                <Card style={{ padding: 12, flexDirection: "row", alignItems: "center", gap: 16 }}><Image source={{ uri: entry.image }} resizeMode="cover" style={[{ width: 96, height: 84 }, corner(radius.lg - 2)]} /><View style={{ flex: 1, paddingRight: 6 }}><Text variant="item">{entry.name}</Text><Text variant="small" tone="muted" numberOfLines={1} style={{ paddingBottom: 10 }}>{entry.state}</Text><Progress value={entry.progress} label={`${entry.name}, progress`} /></View></Card>
              </Pressable>
            ))}
            {found.length ? null : <Text tone="muted" center style={{ paddingVertical: 32 }}>No project has that name.</Text>}
          </View>
        </Screen>
      ) : null}
      {tab === "chats" ? <Screen key="chats" title="Chats" dock><List inset={66}>{talks.map(([person, last, when], index) => <ListRow key={person} title={person} description={index ? last : messages[messages.length - 1].text} value={when} end={<View />} start={<View style={{ paddingLeft: 6 }}><Avatar name={person} /></View>} onPress={() => (index ? demo() : setInside("chat"))} />)}</List></Screen> : null}
      {tab === "me" ? (
        <Screen key="me" title="Jonas Reil" dock header={<View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}><Avatar name="Jonas Reil" size={72} /><View style={{ flex: 1 }}><Text variant="title">Jonas Reil</Text><Text tone="muted">Carpenter, here since 2016</Text></View></View>}>
          <ScreenSection title="Tell me"><List>{([["dates", "When a date changes", "Right away, on weekends too"], ["messages", "About new messages", "Only between 7 and 18"], ["week", "The plan for the week", "Sundays at 18:00"]] as const).map(([key, title, text]) => <ListRow key={key} title={title} description={text} end={<Switch label={title} value={bells[key]} onValueChange={(on) => setBells({ ...bells, [key]: on })} />} />)}</List></ScreenSection>
          <ScreenSection title="Look"><Segment label="Look" value={scheme} onValueChange={setScheme} options={[{ value: "light", label: "Light", icon: SunIcon }, { value: "dark", label: "Dark", icon: MoonIcon }]} /></ScreenSection>
          <View style={{ paddingTop: 28, gap: 14 }}><List inset={52}><ListRow icon={LanguageIcon} title="Language" value="English" onPress={demo} /><ListRow icon={FingerPrintIcon} title="Unlock" value="Face" onPress={demo} /><ListRow icon={LifebuoyIcon} title="Help" onPress={demo} /></List><Button variant="destructive" onPress={demo}>Sign out</Button></View>
        </Screen>
      ) : null}
      <Dock value={tab} onValueChange={setTab} items={[{ value: "today", label: "Today", icon: CalendarDaysIcon }, { value: "projects", label: "Projects", icon: RectangleStackIcon }, { value: "chats", label: "Chats", icon: ChatBubbleLeftRightIcon }, { value: "me", label: "Me", icon: UserCircleIcon }]} action={{ label: "Add a date", icon: PlusIcon, onPress: () => { setName(""); setSheet(true) } }} />
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Add a date">
        <View style={{ gap: 18 }}>
          <Input placeholder="What is coming up?" value={name} onChangeText={setName} />
          <DayStrip days={days} value={day} onValueChange={setDay} />
          <View style={{ marginHorizontal: -20 }}><TimeRuler value={time} onValueChange={setTime} /></View>
          <View style={{ flexDirection: "row", gap: 6 }}>{[["Me", "Jonas Reil"], ["Mara", "Mara Vogt"], ["Tuana", "Tuana Sari"]].map(([short, person]) => <Chip key={short} person={person} selected={who === short} onPress={() => setWho(short)}>{short}</Chip>)}</View>
          <Button variant="primary" disabled={!name.trim()} onPress={save}>Add</Button>
        </View>
      </Sheet>
    </View>
  )
}
