import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { spawnSync } from "node:child_process"

const bin = new URL("../bin/stillo.mjs", import.meta.url).pathname
function project({ css = '@import "tailwindcss";\n\n:root { --mine: 1; }\n', deps = { react: "^19", tailwindcss: "^4.3.0" }, cssPath = "src/index.css" } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "stillo-"))
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: deps }))
  mkdirSync(join(cwd, cssPath, ".."), { recursive: true })
  writeFileSync(join(cwd, cssPath), css)
  const run = (...args) => spawnSync(process.execPath, [bin, ...args, "--no-install"], { cwd, encoding: "utf8" })
  return { cwd, run, read: (file) => readFileSync(join(cwd, file), "utf8"), has: (file) => existsSync(join(cwd, file)) }
}

test("init sets up theme, import, config and AI rules once", () => {
  const p = project()
  assert.equal(p.run("init").status, 0)
  assert.equal(p.run("init").status, 0)
  assert.equal(p.read("src/index.css"), '@import "tailwindcss";\n@import "./components/stillo/stillo.css";\n\n:root { --mine: 1; }\n')
  assert.equal(p.read("AGENTS.md").match(/stillo:start/g).length, 1)
  assert.equal(p.read("CLAUDE.md"), "@AGENTS.md\n")
})

test("init keeps existing instructions", () => {
  const p = project()
  writeFileSync(join(p.cwd, "AGENTS.md"), "# Mine\n\nKeep this.\n")
  writeFileSync(join(p.cwd, "CLAUDE.md"), "Also mine.\n")
  p.run("init"); p.run("add", "button")
  assert.match(p.read("AGENTS.md"), /^# Mine\n\nKeep this\.\n\n<!-- stillo:start -->/)
  assert.match(p.read("CLAUDE.md"), /^Also mine\.\n\n<!-- stillo:start -->/)
})

test("next.js app folder gets a matching import path", () => {
  const p = project({ cssPath: "src/app/globals.css" })
  p.run("init")
  assert.match(p.read("src/app/globals.css"), /@import "\.\.\/components\/stillo\/stillo\.css";/)
  const q = project({ cssPath: "app/globals.css" })
  q.run("init")
  assert.ok(q.has("components/stillo/stillo.css"))
})

test("add copies a component with everything it needs", () => {
  const p = project()
  p.run("init")
  const out = p.run("add", "Dialog")
  assert.equal(out.status, 0, out.stderr)
  assert.deepEqual(readdirSync(join(p.cwd, "src/components/stillo")).sort(), ["button.tsx", "cn.ts", "dialog.tsx", "stillo.css"])
  assert.match(out.stdout, /radix-ui@/)
})

test("date-picker brings the calendar along and still exports it", () => {
  const p = project()
  p.run("init")
  assert.equal(p.run("add", "date-picker").status, 0)
  assert.ok(p.has("src/components/stillo/calendar.tsx"))
  assert.match(p.read("src/components/stillo/date-picker.tsx"), /export \{ Calendar, /)
})

test("every relative import resolves after add --all", () => {
  const p = project()
  p.run("init"); p.run("add", "--all")
  const dir = "src/components/stillo"
  for (const file of readdirSync(join(p.cwd, dir))) for (const [, name] of p.read(`${dir}/${file}`).matchAll(/from "\.\/([^"]+)"/g)) assert.ok(p.has(`${dir}/${name}.tsx`) || p.has(`${dir}/${name}.ts`), `${file} -> ${name}`)
})

test("edited files are kept unless --overwrite is set", () => {
  const p = project(), file = "src/components/stillo/button.tsx"
  p.run("init"); p.run("add", "button")
  writeFileSync(join(p.cwd, file), "// mine\n")
  assert.match(p.run("add", "button").stdout, /Kept because you changed them/)
  assert.equal(p.read(file), "// mine\n")
  p.run("add", "button", "--overwrite")
  assert.match(p.read(file), /buttonVariants/)
})

test("problems are explained and exit with 1", () => {
  const cases = [
    [project({ deps: { react: "^19" } }), ["init"], /needs Tailwind CSS 4/],
    [project({ deps: { react: "^19", tailwindcss: "^3.4.0" } }), ["init"], /this project uses \^3\.4\.0/],
    [project({ css: "body {}" }), ["init"], /--css/],
    [project(), ["add", "button"], /npx stillo init/],
    [project(), ["docs", "buton"], /Did you mean button/],
    [project(), ["bogus"], /Unknown command/],
  ]
  for (const [p, args, message] of cases) { const out = p.run(...args); assert.equal(out.status, 1); assert.match(out.stderr, message) }
})

test("registry matches the component files", () => {
  const before = readFileSync(new URL("../registry.json", import.meta.url), "utf8")
  spawnSync(process.execPath, [new URL("../scripts/registry.mjs", import.meta.url).pathname])
  assert.equal(readFileSync(new URL("../registry.json", import.meta.url), "utf8"), before)
})

test("add updates untouched files of an older version and completes an edited theme", () => {
  const p = project(), dir = "src/components/stillo"
  p.run("init"); p.run("add", "input")
  const old = (path) => spawnSync("git", ["show", `c306b68:components/${path}`], { cwd: new URL("..", import.meta.url).pathname, encoding: "utf8" }).stdout
  if (!old("input.tsx")) return // A shallow clone has no history to test with.
  writeFileSync(join(p.cwd, dir, "input.tsx"), old("input.tsx"))
  writeFileSync(join(p.cwd, dir, "stillo.css"), old("stillo.css").replace("--brand: #2456e6", "--brand: #ff0000"))
  const out = p.run("add", "chart", "sign-in")
  assert.match(out.stdout, /updated +src\/components\/stillo\/input\.tsx/)
  assert.match(p.read(`${dir}/input.tsx`), /PasswordInput/)
  const css = p.read(`${dir}/stillo.css`)
  assert.match(css, /--brand: #ff0000/)
  assert.match(css, /--chart-1: #2456e6/)
  assert.match(css, /--chart-1: #5b84f5/)
  assert.match(css, /@keyframes stillo-unfold/)
  p.run("add", "chart")
  assert.equal(p.read(`${dir}/stillo.css`), css)
})

test("a React Native project gets the components for phones", () => {
  const p = project({ deps: { react: "^19", "react-native": "0.88.2", expo: "~58.0.0" } })
  assert.equal(p.run("init").status, 0)
  assert.deepEqual(JSON.parse(p.read("stillo.json")), { native: true, dir: "src/components/stillo" })
  assert.match(p.read("AGENTS.md"), /Stillo for React Native[\s\S]*`dock` \(Dock\)/)
  const out = p.run("add", "app-workshop")
  assert.equal(out.status, 0, out.stderr)
  assert.match(out.stdout, /react-native-svg@/)
  const dir = "src/components/stillo"
  for (const file of readdirSync(join(p.cwd, dir))) for (const [, name] of p.read(`${dir}/${file}`).matchAll(/from "\.\/([^"]+)"/g)) assert.ok(p.has(`${dir}/${name}.tsx`), `${file} -> ${name}`)
  assert.ok(!p.has(`${dir}/cn.ts`))
  writeFileSync(join(p.cwd, dir, "theme.tsx"), "// mine\n")
  p.run("add", "dock")
  assert.equal(p.read(`${dir}/theme.tsx`), "// mine\n")
  assert.match(p.run("docs", "useToast").stdout, /ToastProvider/)
  assert.equal(p.run("docs", "data-table").status, 1)
})

test("React Native can be looked up from anywhere", () => {
  assert.match(project().run("docs", "time", "--native").stdout, /TimeRuler/)
  assert.match(project().run("list").stdout, /data-table/)
})
