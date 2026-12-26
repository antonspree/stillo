<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/antonspree/stillo/main/site/public/brand/stillo-logo-white.svg" />
    <img src="https://raw.githubusercontent.com/antonspree/stillo/main/site/public/brand/stillo-logo.svg" alt="Stillo" height="44" />
  </picture>
</h1>

Quiet React components and blocks you own. One clear action per view, details without page changes.

**[See it live](https://stilloui.com/)** · [Blocks](https://stilloui.com/#blocks) · [Table builder](https://stilloui.com/#table) · [Changelog](CHANGELOG.md)

```bash
npx stillo init
npx stillo add button page
```

Stillo copies the source into your project, so you can change everything. You need React 19 and Tailwind CSS 4, or React Native.

## Commands

| Command | What it does |
| --- | --- |
| `npx stillo init` | Sets up the theme and writes the rules for AI tools |
| `npx stillo add <names>` | Copies components and everything they need |
| `npx stillo add --all` | Copies all components and blocks |
| `npx stillo list` | Shows what is available |
| `npx stillo docs <name>` | Shows usage and an example |
| `npx stillo mcp` | Connects Stillo to an AI assistant |

`add` updates files from an older version that you have not touched. Files you have changed are never replaced unless you pass `--overwrite`.

## Use it

```tsx
import { Button } from "./components/stillo/button"
import { Page, PageHeader } from "./components/stillo/page"

export function Orders() {
  return (
    <Page>
      <PageHeader title="Orders" actions={<Button variant="primary" size="sm">New order</Button>} />
    </Page>
  )
}
```

## Blocks

Blocks are whole screens and dialogs with sample data. Copy one and replace what is inside.

| For | Blocks |
| --- | --- |
| Apps | `dashboard`, `chat-page`, `inbox`, `sidebar-app`, `sidebar-areas` |
| Website | `page-landing`, `page-pricing`, `page-shop`, `page-blog`, `page-help`, `page-status`, `page-not-found`, `emails` |
| Pages | `page-calendar`, `page-invoice`, `page-profile`, `page-list`, `page-settings`, `usage` |
| Sign in | `sign-in`, `sign-up` |
| First steps | `onboarding`, `dialog-setup`, `pipeline` |
| Assistant | `chat-start`, `chat-widget` |
| Forms | `form-profile`, `form-plan`, `upload-files` |
| Dialogs | `dialog-create`, `dialog-delete`, `dialog-invite`, `dialog-profile`, `dialog-schedule`, `dialog-share`, `dialog-success` |
| Find and follow | `search`, `activity` |

```tsx
import { SignIn } from "./components/stillo/sign-in"

<SignIn methods={["password", "sso"]} onSubmit={async (data) => (await signIn(data)) ? undefined : "Email or password is wrong."} />
```

## Chat

`chat` and `prompt` work with any model. Your server answers, `useChat` holds the messages.

```tsx
const chat = useChat({
  async *reply(entries, { signal }) {
    const answer = await fetch("/api/chat", { method: "POST", body: JSON.stringify(entries), signal })
    const reader = answer.body!.pipeThrough(new TextDecoderStream()).getReader()
    for (let part = await reader.read(); !part.done; part = await reader.read()) yield part.value
  },
})
```

While the assistant works, `trace` shows its steps. `questionnaire` lets it ask back before it starts:

```tsx
<Questionnaire
  questions={[{ id: "wood", question: "Which wood should I price?", options: [{ value: "oak", label: "Oak" }, { value: "ash", label: "Ash" }] }]}
  onDone={(answers) => chat.send(JSON.stringify(answers))}
/>
```

## Table

```tsx
import { DataTable, type DataTableColumn } from "./components/stillo/data-table"

const columns: DataTableColumn<Order>[] = [
  { id: "customer", label: "Customer", type: "person", sub: (order) => order.email, pin: "left" },
  { id: "status", label: "Status", type: "status", tones: { Waiting: "warning", Confirmed: "success" } },
  { id: "amount", label: "Amount", type: "currency", total: "sum" },
  { id: "date", label: "Date", type: "date" },
]

<DataTable data={orders} columns={columns} title="Orders" selectable exportName="orders" />
```

The type of a column decides its format, filter and alignment. Everything else is a prop. The [table builder](https://stilloui.com/#table) shows them all and writes the code for you.

## React Native

In a React Native or Expo project the same commands bring the components for phones: a floating dock, screens with large titles, sheets, rows to swipe, a ruler for times, chat and more.

```bash
npx stillo init
npx stillo add app-workshop   # a whole sample app to try on your phone
```

```tsx
<SafeAreaProvider>
  <StilloProvider><AppWorkshop /></StilloProvider>
</SafeAreaProvider>
```

They need `react-native-safe-area-context`, `react-native-svg` and `react-native-heroicons`, `init` installs them in the version your Expo expects. [Try the sample app in the browser](https://stilloui.com/#mobile).

## Emails

`email` holds the parts for mails that work in every mail program, the block `emails` five ready texts. Render them on your server:

```tsx
import { renderToStaticMarkup } from "react-dom/server"
import { Email, EmailCode, EmailTitle } from "./components/stillo/email"

const html = "<!doctype html>" + renderToStaticMarkup(
  <Email preview="It works for ten minutes." footer="Studio, Werkhof 4, Leipzig">
    <EmailTitle>Your code to sign in</EmailTitle>
    <EmailCode>482 915</EmailCode>
  </Email>
)
```

## Navigation

| Component | When |
| --- | --- |
| `topbar` | Three to six areas, wide content |
| `sidebar` | Many areas, long sessions |
| `dock` | The content should fill the window |

`command` adds a search with ⌘K to each of them. For websites there is `navigation-menu`, with `drawer` for the same links on phones.

## Icons

Stillo uses [Heroicons](https://heroicons.com): solid at 16px in buttons and menus, outline from 20px up.

## Logo

The logo as SVG and PNG is in [`site/public/brand`](site/public/brand): one view with one action. Keep space around it as wide as the button in the mark, and use it in ink, white or blue only.

## Dark mode

Set `class="dark"` or `data-theme="dark"` on the `html` element.

## Built for AI tools

Connect your assistant and it searches Stillo itself, reads examples and adds what fits:

```bash
claude mcp add stillo -- npx -y stillo mcp
codex mcp add stillo -- npx -y stillo mcp
```

Cursor and VS Code read a file instead, [stilloui.com/#ai](https://stilloui.com/#ai) shows both. Four of the five tools only read. `add_components` does the same as `npx stillo add` and never replaces files you changed.

`init` writes a section into `AGENTS.md` with the components and the design rules. Claude Code, Cursor, Codex and others read it on their own. Your own text in that file stays as it is. The section is updated with every `add`.

## Change the look

All colors, radii, shadows and text sizes are in `stillo.css`, inside your component folder.

## Development

```bash
npm install
npm run site       # preview of all components
npm run registry   # after changing a component
npm run typecheck
npm test
```

`tokens.json` holds the design values. `npm run theme` turns them into `components/stillo.css`.

## Credits

Built on ideas from [shadcn/ui](https://ui.shadcn.com) and on [Radix Primitives](https://www.radix-ui.com). Many blocks are adapted from [blocks.so](https://blocks.so) by Ephraim Duncan. Stillo is an independent project and not affiliated with any of them. See [NOTICE.md](NOTICE.md).

MIT licensed.
