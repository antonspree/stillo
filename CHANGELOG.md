# Changelog

## 0.4.0

New

- Input: `slider` (one value, a range, or flat as `SliderField`), `input-otp`, `toggle`, `button-group` and `spinner`.
- Menus: `context-menu`, `menubar`, `hover-card` and `drawer`, which closes with a pull.
- Navigation: `navigation-menu`, `breadcrumb` and `pagination`.
- Dates: `calendar` with `CalendarRange` for a span of days and presets. `date-picker` has a `DateRangePicker`.
- Content: `carousel`, `resizable`, `scroll-area`, `code-block` and `aspect-ratio`.
- Assistant: `questionnaire` asks back, `trace` shows the steps, `marker` says what happened in between.
- `menu`: `shortcut` on items and `MenuSub` for a second level.

Changed

- `Calendar` moved from `date-picker` to `calendar`. The old import still works.
- A `Button` with `aria-busy` keeps its full color while it waits.

No new packages are needed.

## 0.3.1

- `chat` keeps following long answers. It stopped when the text grew faster than it scrolled.
- `dashboard` and `usage` no longer leave a single number alone in the second row.

## 0.3.0

New

- 25 blocks: dashboard, chat, inbox, sign in, sign up, onboarding, plans, uploads, usage, search, seven dialogs and more. [See them all](https://antonspree.github.io/stillo/#blocks). Many are adapted from [blocks.so](https://blocks.so) by Ephraim Duncan.
- 19 components: `accordion`, `callout`, `chart`, `chat`, `checklist`, `choice-card`, `collapsible`, `dropzone`, `form`, `kbd`, `notifications`, `popover`, `progress`, `prompt`, `separator`, `sidebar-parts`, `stat`, `steps` and `tile`.
- `input`: `IconInput`, `PasswordInput` and `CopyInput`.
- `command`: `CommandText`, `CommandFilters` and `CommandFooter`.
- `sidebar`: `variant="inset"` lies flat and lifts the page.
- Five colors for data, `chart-1` to `chart-5`.

Changed

- `add` updates files from an older version by itself when you have not edited them. An edited theme only gets the values it is missing.
- The section in `AGENTS.md` is shorter. AI tools look up the details with `npx stillo docs <name>`.

## 0.2.0

New

- `data-table`: search, filters, sorting, columns, selection, groups, totals and editing, each of them optional. Try it in the [table builder](https://antonspree.github.io/stillo/#table).
- `sidebar`, `topbar` and `dock`: three kinds of navigation in one look.
- `command`: search that jumps anywhere, opened with ⌘K.
- `tooltip` and `glide`.

Changed

- All icons are [Heroicons](https://heroicons.com). `lucide-react` is no longer needed.
- `Checkbox` can show a partly selected state.

To update a project, run `npx stillo@latest add <names>`. Files you have changed stay as they are, add `--overwrite` to replace them.

## 0.1.1

First public version.
