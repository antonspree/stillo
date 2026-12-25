# Stillo

Quiet React components you own. One clear action per view, details without page changes.

**[See it live](https://antonspree.github.io/stillo/)** · [Table builder](https://antonspree.github.io/stillo/#table) · [Changelog](CHANGELOG.md)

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
| `npx stillo add --all` | Copies all components and starter pages |
| `npx stillo list` | Shows what is available |
| `npx stillo docs <name>` | Shows usage and an example |

Files you have changed are never replaced unless you pass `--overwrite`.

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

`command` adds a search with ⌘K to each of them.

## Icons

Stillo uses [Heroicons](https://heroicons.com): solid at 16px in buttons and menus, outline from 20px up.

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

Built on ideas from [shadcn/ui](https://ui.shadcn.com) and on [Radix Primitives](https://www.radix-ui.com). Stillo is an independent project and not affiliated with either. See [NOTICE.md](NOTICE.md).

MIT licensed.
