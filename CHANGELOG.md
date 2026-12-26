# Changelog

## 0.6.0

Stillo for AI assistants

- `npx stillo mcp` connects Claude Code, Codex, Cursor, VS Code and others. The assistant searches by what something should do, reads examples, props and rules, adds components and compares your files with the newest version. How to connect: [stilloui.com/#ai](https://stilloui.com/#ai).

New components

- `editor`: text with headings, lists, tasks, quotes and links. `/` opens a menu, pasted text is cleaned.
- `tree`: folders inside folders, to open, move and rename.
- `gantt`: work as bars along the days. What waits for a task slides along.
- `lightbox`: pictures over the whole window with zoom, and `Gallery` as the grid in front of it.
- `email`: parts for mails that hold up in every mail program.

New blocks

- `page-shop`: list, product, cart, checkout and confirmation.
- `page-blog`: overview with topics and the article.
- `page-help`: search while typing, topics and contact.
- `page-status`: 90 days per service and what happened.
- `page-not-found`: 404, laid out with folding rulers.
- `emails`: welcome, code, order, reminder and invitation.

React Native

- In a React Native or Expo project `npx stillo init` and `add` bring 17 components for phones: `theme`, `text`, `press`, `button`, `card`, `avatar`, `badge`, `progress`, `choice`, `input`, `list`, `screen`, `dock`, `sheet`, `time`, `chat` and `toast`.
- `app-workshop` is a whole sample app. Try it in the browser at [stilloui.com/#mobile](https://stilloui.com/#mobile).
- `list` and `docs` take `--native` outside such a project.

On the web no new packages are needed.

## 0.5.1

- `calendar`: `language` writes months and weekdays in any language. `page-calendar` uses it, so the small month follows the big calendar.
- `schedule`: in narrow windows the titles of events next to each other run downwards and stay readable.
- Stillo has its own address: [stilloui.com](https://stilloui.com/).

## 0.5.0

New blocks

- `page-landing`: a start page for a product, with a ruler that walks through how it works.
- `page-pricing`: prices that follow the size of the team, with a table that compares the plans.
- `page-invoice`: from draft to paid, with payments, reminders and printing.
- `page-calendar`: a team calendar with day, week and month.
- `page-profile`: a person, when they have time and what they work on.

New components

- `schedule`: events by day, week or month. Drag to move, pull the edge to change the length, works with touch and keyboard.
- `ruler`: stations along a scale, for something that happens one after the other.
- `workload`: shows on which days someone has time.

Changed

- `data-theme="light"` on an element keeps it light inside a dark page. The paper of `page-invoice` uses it. If you edited `stillo.css`, write `:root, [data-theme="light"]` where it says `:root`.

No new packages are needed.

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

- 25 blocks: dashboard, chat, inbox, sign in, sign up, onboarding, plans, uploads, usage, search, seven dialogs and more. [See them all](https://stilloui.com/#blocks). Many are adapted from [blocks.so](https://blocks.so) by Ephraim Duncan.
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

- `data-table`: search, filters, sorting, columns, selection, groups, totals and editing, each of them optional. Try it in the [table builder](https://stilloui.com/#table).
- `sidebar`, `topbar` and `dock`: three kinds of navigation in one look.
- `command`: search that jumps anywhere, opened with ⌘K.
- `tooltip` and `glide`.

Changed

- All icons are [Heroicons](https://heroicons.com). `lucide-react` is no longer needed.
- `Checkbox` can show a partly selected state.

To update a project, run `npx stillo@latest add <names>`. Files you have changed stay as they are, add `--overwrite` to replace them.

## 0.1.1

First public version.
