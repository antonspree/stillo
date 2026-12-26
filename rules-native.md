## User interface: Stillo for React Native

This app uses Stillo. The components are in `{dir}` and belong to this project.

### Before you build

1. Look for a component below. If its file is missing in `{dir}`, run `npx stillo add <name>`.
2. Run `npx stillo docs <name>` before you use it.
3. `app-workshop` shows a whole app. Take the closest screen and replace the sample data.
4. Only build something new when nothing fits, and say why.

### Rules

- Every view is a `Screen`. Three or four areas go into `Dock`, details open on top with `onBack`.
- One `primary` button per screen, in `footer` where the thumb is.
- Short tasks open a `Sheet`, long ones a `Screen`.
- Colors come from `useTheme()`, text from `Text` with `variant` and `tone`. No hex values in screens.
- Color means something: `brand` for links, `success`, `warning` and `destructive` for states, always with a word or an icon.
- Things to tap are at least 44 points high. What a swipe does also has a button.
- After something is finished or deleted `toast` offers Undo.
- Everything with only an icon has a `label`. Text may grow, so rows get taller and nothing is cut.
- Less motion: ask `useCalm()` before you move something yourself.
- Icons are Heroicons from `react-native-heroicons`: `outline` at 22 to 24, `mini` and `micro` in buttons.
- Check each view in light and dark, on a small phone and with large text.
