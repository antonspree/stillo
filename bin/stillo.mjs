#!/usr/bin/env node
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), "..")
const everything = JSON.parse(readFileSync(join(pkgRoot, "registry.json"), "utf8"))
const { version } = JSON.parse(readFileSync(join(pkgRoot, "package.json"), "utf8"))

const HELP = `stillo ${version}

  npx stillo init              set up the theme and the rules for AI tools
  npx stillo add button menu   copy components into your project
  npx stillo add --all         copy everything
  npx stillo list              show all components and blocks
  npx stillo docs button       show how to use one component
  npx stillo mcp               connect Stillo to an AI assistant

In a React Native project the same commands bring the components for phones.

Options
  --dir <path>    folder for the components (default: components/stillo)
  --css <path>    your global stylesheet, if it is not found
  --overwrite     replace files you have changed
  --no-install    do not install packages
  --native        list and docs for React Native, from any folder
`

class UserError extends Error {}
const tint = (code) => (text) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${text}\x1b[0m` : text)
const dim = tint(2), bold = tint(1)
const posix = (path) => path.replaceAll("\\", "/")

let args
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      dir: { type: "string" }, css: { type: "string" }, cwd: { type: "string" },
      all: { type: "boolean" }, overwrite: { type: "boolean" }, "no-install": { type: "boolean" }, native: { type: "boolean" },
      help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" },
    },
  })
} catch (error) {
  console.error(`${error.message}\n\nRun "npx stillo --help" to see all options.`)
  process.exit(1)
}
const { values: options, positionals: [command, ...names] } = args
const cwd = resolve(options.cwd ?? ".")
const at = (...parts) => join(cwd, ...parts)

/** stillo.json decides, before that the packages of the project. */
function isNative(root) {
  const read = (file) => { try { return JSON.parse(readFileSync(join(root, file), "utf8")) } catch { return null } }
  const config = read("stillo.json"), pkg = read("package.json")
  return config ? !!config.native : !!pkg?.dependencies?.["react-native"]
}
const native = options.native || isNative(cwd)
const registry = native ? { ...everything.native, history: everything.history } : everything
const themeFiles = native ? ["theme.tsx"] : ["stillo.css", "cn.ts"], themeFolder = native ? "native" : "components"

function projectPackage() {
  if (!existsSync(at("package.json"))) throw new UserError("No package.json here. Run the command in the root folder of your project.")
  return JSON.parse(readFileSync(at("package.json"), "utf8"))
}

const CSS_FILES = ["src/index.css", "src/app/globals.css", "app/globals.css", "src/styles/globals.css", "styles/globals.css", "src/styles.css", "src/style.css", "src/app.css", "app/app.css", "src/App.css", "src/styles/global.css", "resources/css/app.css"]
const importsTailwind = (css) => /@import\s+(url\()?["']tailwindcss["']/.test(css)

function loadConfig() {
  return existsSync(at("stillo.json")) ? JSON.parse(readFileSync(at("stillo.json"), "utf8")) : null
}

/** True for a file as an earlier version of Stillo shipped it. */
const isOld = (target, content) => registry.history[(native ? "native/" : "") + target.split("/").pop()]?.includes(createHash("sha256").update(content.replaceAll("\r\n", "\n")).digest("hex").slice(0, 12))

/** Adds what new components need to a theme that was edited. Nothing that is there changes. */
function topUpTheme(target, report) {
  const path = at(target)
  if (!existsSync(path)) return
  const own = readFileSync(path, "utf8"), ours = readFileSync(join(pkgRoot, "components/stillo.css"), "utf8")
  const part = (open) => ours.split(`\n${open} {\n`)[1]?.split(/\n {0,2}\}\n/)[0] ?? ""
  const missing = (open) => part(open).split("\n").filter((line) => {
    const name = line.match(/^\s*(--[\w-]+):/)?.[1], frames = line.match(/@keyframes ([\w-]+)/)?.[1]
    return name ? !own.includes(`${name}:`) : frames ? !own.includes(`@keyframes ${frames} `) : false
  }).join("\n")
  const wrap = (open, lines) => (lines ? `\n${open} {\n${lines}\n}\n` : "")
  const utilities = [...ours.matchAll(/^@utility ([\w-]+\*?) \{\n[\s\S]*?\n\}\n/gm)].filter(([, name]) => !own.includes(`@utility ${name} `)).map(([code]) => `\n${code}`)
  const extra = wrap(':root, [data-theme="light"]', missing('  :root, [data-theme="light"]')) + wrap('.dark, [data-theme="dark"]', missing('  .dark, [data-theme="dark"]')) + wrap("@theme inline", missing("@theme inline")) + wrap("@theme", missing("@theme")) + utilities.join("")
  if (!extra) return
  writeFileSync(path, `${own.trimEnd()}\n\n/* Added by stillo ${version} */${extra}`)
  report.replaced.push(`${target} (new values at the end)`)
}

/** Writes a file, but never replaces one that was edited unless --overwrite is set. */
function place(target, content, report) {
  const path = at(target)
  if (existsSync(path)) {
    const now = readFileSync(path, "utf8")
    if (now === content) return report.same.push(target)
    if (!options.overwrite && !isOld(target, now)) return report.kept.push(target)
    report.replaced.push(target)
  } else report.added.push(target)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

/** Expo knows which version fits the phone app it runs in. */
function expo() {
  if (!native) return {}
  try { return JSON.parse(readFileSync(at("node_modules/expo/bundledNativeModules.json"), "utf8")) } catch { return {} }
}

function install(packages) {
  const pkg = projectPackage()
  const have = { ...pkg.dependencies, ...pkg.devDependencies }
  const missing = packages.filter((name) => !have[name]).map((name) => `${name}@${expo()[name] ?? registry.versions[name]}`)
  if (!missing.length) return
  const managers = [["bun.lock", "bun"], ["bun.lockb", "bun"], ["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"]]
  let tool = pkg.packageManager?.split("@")[0]
  for (let dir = cwd; !tool; dir = dirname(dir)) {
    tool = managers.find(([file]) => existsSync(join(dir, file)))?.[1] ?? (existsSync(join(dir, "package-lock.json")) || dir === dirname(dir) ? "npm" : undefined)
  }
  const verb = tool === "npm" ? "install" : "add"
  const line = `${tool} ${verb} ${missing.map((name) => `"${name}"`).join(" ")}`
  if (options["no-install"]) return console.log(`\nInstall these packages yourself:\n  ${line}`)
  console.log(dim(`\nInstalling ${missing.length} package${missing.length > 1 ? "s" : ""} with ${tool} ...`))
  const windows = process.platform === "win32"
  const result = spawnSync(tool, [verb, ...missing.map((name) => (windows ? `"${name}"` : name))], { cwd, stdio: ["ignore", "ignore", "inherit"], shell: windows })
  if (result.status !== 0) throw new UserError(`The packages could not be installed. Run this yourself:\n  ${line}`)
}

const START = "<!-- stillo:start -->", END = "<!-- stillo:end -->"

function writeRules(dir) {
  const rows = (type) => Object.entries(registry.items).filter(([, item]) => item.type === type).map(([name, item]) => type === "block" ? `- \`${name}\`: ${item.about}` : `- \`${name}\` (${item.exports.join(", ")}): ${item.about}`)
  const section = [START, readFileSync(join(pkgRoot, native ? "rules-native.md" : "rules.md"), "utf8").trim().replaceAll("{dir}", dir), "", "### Components", "", ...rows("component"), "", "### Blocks", "", ...rows("block"), END].join("\n")
  const update = (file) => {
    const old = existsSync(at(file)) ? readFileSync(at(file), "utf8") : ""
    const from = old.indexOf(START), to = old.indexOf(END)
    const next = from >= 0 && to > from ? old.slice(0, from) + section + old.slice(to + END.length) : `${old.trimEnd()}${old.trim() ? "\n\n" : ""}${section}\n`
    writeFileSync(at(file), next)
  }
  update("AGENTS.md")
  if (!existsSync(at("CLAUDE.md"))) writeFileSync(at("CLAUDE.md"), "@AGENTS.md\n")
  else if (!readFileSync(at("CLAUDE.md"), "utf8").includes("@AGENTS.md")) update("CLAUDE.md")
}

function report(result) {
  for (const file of result.added) console.log(`  added     ${file}`)
  for (const file of result.replaced) console.log(`  updated   ${file}`)
  if (result.same.length) console.log(dim(`  unchanged ${result.same.length} file${result.same.length > 1 ? "s" : ""}`))
  if (result.kept.length) {
    console.log("\nKept because you changed them:")
    for (const file of result.kept) console.log(`  ${file}`)
    console.log(dim("Use --overwrite to replace them."))
  }
}
const empty = () => ({ added: [], replaced: [], same: [], kept: [] })

function initNative() {
  projectPackage()
  const old = loadConfig(), dir = posix(options.dir ?? old?.dir ?? (existsSync(at("src")) ? "src/components/stillo" : "components/stillo")).replace(/\/+$/, ""), result = empty()
  place(`${dir}/theme.tsx`, readFileSync(join(pkgRoot, "native/theme.tsx"), "utf8"), result)
  writeFileSync(at("stillo.json"), `${JSON.stringify({ native: true, dir }, null, 2)}\n`)
  writeRules(dir)
  report(result)
  install(["react-native-safe-area-context", "react-native-svg", "react-native-heroicons"])
  console.log(`\n${bold("Stillo is ready.")} Put it once around your app:\n\n  <SafeAreaProvider>\n    <StilloProvider><App /></StilloProvider>\n  </SafeAreaProvider>\n\nThen look at a whole sample app on your phone:\n  npx stillo add app-workshop\n\nAI tools read the rules in AGENTS.md.`)
}

function init() {
  if (native) return initNative()
  const pkg = projectPackage()
  const have = { ...pkg.dependencies, ...pkg.devDependencies }
  if (!have.react) throw new UserError("Stillo needs React. Create a React project first, for example with Vite or Next.js.")
  if (!have.tailwindcss) throw new UserError("Stillo needs Tailwind CSS 4. Set it up first: https://tailwindcss.com/docs/installation")
  if (/^[\^~>=v\s]*[0-3](\.|$)/.test(have.tailwindcss)) throw new UserError(`Stillo needs Tailwind CSS 4, this project uses ${have.tailwindcss}. Upgrade with: npx @tailwindcss/upgrade`)
  const old = loadConfig()
  const css = posix(options.css ?? old?.css ?? CSS_FILES.find((file) => existsSync(at(file)) && importsTailwind(readFileSync(at(file), "utf8"))) ?? "")
  if (!css || !existsSync(at(css))) throw new UserError(`${css ? `${css} does not exist.` : "No stylesheet with @import \"tailwindcss\" found."} Name it with --css, for example:\n  npx stillo init --css src/index.css`)
  const code = readFileSync(at(css), "utf8")
  if (!importsTailwind(code)) throw new UserError(`${css} does not contain @import "tailwindcss". Add that line first.`)
  const inSrc = existsSync(at("src")) && !existsSync(at("app"))
  const dir = posix(options.dir ?? old?.dir ?? (inSrc ? "src/components/stillo" : "components/stillo")).replace(/\/+$/, "")

  const result = empty()
  for (const file of ["stillo.css", "cn.ts"]) place(`${dir}/${file}`, readFileSync(join(pkgRoot, "components", file), "utf8"), result)
  if (!code.includes("stillo.css")) {
    let path = posix(relative(dirname(css), `${dir}/stillo.css`))
    if (!path.startsWith(".")) path = `./${path}`
    // Imports must stay together at the top, so it goes after the last one.
    const last = [...code.matchAll(/^[ \t]*@import\s[^;]+;[^\n]*$/gm)].at(-1)
    const cut = last.index + last[0].length
    writeFileSync(at(css), `${code.slice(0, cut)}\n@import "${path}";${code.slice(cut)}`)
    result.added.push(`${css} (one import)`)
  }
  writeFileSync(at("stillo.json"), `${JSON.stringify({ dir, css }, null, 2)}\n`)
  writeRules(dir)
  report(result)
  install(registry.base)
  console.log(`\n${bold("Stillo is ready.")} Add components next:\n  npx stillo add button page\n\nAI tools read the rules in AGENTS.md. Set class="dark" on <html> for dark mode.`)
}

function find(name) {
  const key = name.toLowerCase()
  if (registry.items[key]) return key
  const byExport = Object.keys(registry.items).find((item) => registry.items[item].exports.some((e) => e.toLowerCase() === key.replaceAll("-", "")))
  if (byExport) return byExport
  const near = Object.keys(registry.items).filter((item) => item.includes(key) || key.includes(item) || item.slice(0, 3) === key.slice(0, 3))
  throw new UserError(`There is no component "${name}".${near.length ? ` Did you mean ${near.join(" or ")}?` : ""}\nRun "npx stillo list" to see all of them.`)
}

function add() {
  const config = loadConfig()
  if (!config) throw new UserError("Stillo is not set up here yet. Run this first:\n  npx stillo init")
  if (!names.length && !options.all) throw new UserError("Which component? For example:\n  npx stillo add button\n  npx stillo add --all")
  const queue = options.all ? Object.keys(registry.items) : names.map(find)
  const wanted = new Set()
  while (queue.length) {
    const name = queue.shift()
    if (wanted.has(name)) continue
    wanted.add(name)
    queue.push(...registry.items[name].needs)
  }
  const result = empty()
  // The theme and cn.ts belong to every component. Edited ones stay and only get what is missing.
  for (const file of themeFiles) {
    const target = `${config.dir}/${file}`
    if (!existsSync(at(target)) || options.overwrite || isOld(target, readFileSync(at(target), "utf8"))) place(target, readFileSync(join(pkgRoot, themeFolder, file), "utf8"), result)
  }
  if (!native) topUpTheme(`${config.dir}/stillo.css`, result)
  const packages = new Set(registry.base)
  for (const name of [...wanted].sort()) {
    const item = registry.items[name]
    if (native && name === "theme") continue
    place(`${config.dir}/${name}.tsx`, readFileSync(join(pkgRoot, item.file), "utf8"), result)
    item.packages.forEach((p) => packages.add(p))
  }
  writeRules(config.dir)
  report(result)
  install([...packages])
  if (!native && wanted.has("toast") && result.added.some((file) => file.endsWith("/toast.tsx"))) console.log("\nPut <Toaster /> from toast.tsx once at the root of your app.")
}

function list() {
  for (const [type, title] of [["component", "Components"], ["block", "Blocks"]]) {
    if (title === "Components" && native) console.log(dim("\nFor React Native"))
    console.log(`\n${bold(title)}`)
    for (const [name, item] of Object.entries(registry.items)) if (item.type === type) console.log(`  ${name.padEnd(17)} ${dim(item.about)}`)
  }
}

function docs() {
  if (!names.length) return list()
  for (const name of names.map(find)) {
    const item = registry.items[name]
    console.log(`\n${bold(name)}\n${item.about}\n\nUse     ${item.use}\nAvoid   ${item.avoid}\nExports ${item.exports.join(", ")}\n\n${item.example}\n`)
  }
}

async function mcp() {
  const { serve } = await import("./mcp.mjs")
  await serve({ everything, version, pkgRoot, cwd, isNative })
}

const commands = { init, add, list, docs, mcp }
try {
  if (options.version) console.log(version)
  else if (options.help || !command) console.log(HELP)
  else if (Object.hasOwn(commands, command)) await commands[command]()
  else throw new UserError(`Unknown command "${command}".\n\n${HELP}`)
} catch (error) {
  if (!(error instanceof UserError)) throw error
  console.error(error.message)
  process.exitCode = 1
}
