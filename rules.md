## User interface: Stillo

This project uses Stillo. The components are in `{dir}` and belong to this project.

### Before you build

1. Look for a component below. If its file is missing in `{dir}`, run `npx stillo add <name>`.
2. Run `npx stillo docs <name>` before you use it. It shows when to use it, what to avoid and an example.
3. Look at the blocks before you build a screen: sign in, dashboard, shop, blog, help, chat, inbox, forms, dialogs, mails. Take the closest one and replace the sample data. Every other screen starts from `page-list` or `page-settings`.
4. Only build something new when nothing fits, and say why.

### Rules

- One `primary` button per view. Everything else is `secondary` or `ghost`.
- Color means something: `brand` for links and selection, `success`, `warning` and `destructive` for states, always with a word or an icon. Surfaces and buttons stay neutral.
- Clicking an object opens `SidePanel`. `Dialog` is for short forms, `Confirm` for things that cannot be undone.
- Build hierarchy with text tone, not size: `text-foreground`, `text-muted-foreground`, `text-subtle-foreground`.
- Use theme classes only (`bg-card`, `border-border`, `text-title`, `squircle-lg`). No hex values, no `bg-gray-100`.
- Settings change in place: a row shows the current value and opens a menu right there.
- Content sits in `Page` (800px). Use `wide` (960px) only for tables or a side column.
- `chart-1` to `chart-5` are for data only, in this order and always with a name next to them. A number that changed needs the period it is compared with.
- Every view has four states: loaded, empty (`EmptyState`), loading (`Skeleton`) and error.
- Every input sits in `Field` with a visible label. An error says what is wrong and how to fix it.
- Buttons name the result ("Send invoice"). The toast repeats the words ("Invoice sent").
- Pick one navigation: `Topbar` for three to six areas, `Sidebar` for many, `Dock` when the content should fill the window. `CommandDialog` goes with each of them.
- Icons are Heroicons only: `@heroicons/react/16/solid` at 16px in buttons, menus and badges, `@heroicons/react/24/outline` from 20px up. A button with only an icon needs `aria-label`.
- Change the look in `{dir}/stillo.css`, not in single components.
- Check each view in light and dark, at 390px and 1280px.
