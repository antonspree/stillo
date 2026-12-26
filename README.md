<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/antonspree/stillo/main/site/public/brand/stillo-logo-white.svg" />
    <img src="https://raw.githubusercontent.com/antonspree/stillo/main/site/public/brand/stillo-logo.svg" alt="Stillo" height="44" />
  </picture>
</h1>

Quiet React components and blocks you own. One clear action per view, details without page changes.

**[See it live](https://antonspree.github.io/stillo/)** · [Blocks](https://antonspree.github.io/stillo/#blocks) · [Table builder](https://antonspree.github.io/stillo/#table) · [Changelog](CHANGELOG.md)

```bash
npx stillo init
npx stillo add button page
```

Stillo copies the source into your project, so you can change everything. You need React 19 and Tailwind CSS 4.

## Commands

| Command | What it does |
| --- | --- |
| `npx stillo init` | Sets up the theme and writes the rules for AI tools |
| `npx stillo add <names>` | Copies components and everything they need |
| `npx stillo add --all` | Copies all components and blocks |
| `npx stillo list` | Shows what is available |
| `npx stillo docs <name>` | Shows usage and an example |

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
| Pages | `page-list`, `page-settings`, `usage` |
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

The type of a column decides its format, filter and alignment. Everything else is a prop. The [table builder](https://antonspree.github.io/stillo/#table) shows them all and writes the code for you.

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
