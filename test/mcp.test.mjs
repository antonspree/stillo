import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { spawn } from "node:child_process"

const bin = new URL("../bin/stillo.mjs", import.meta.url).pathname
/** A project where every package is there already, so nothing gets installed. */
function project() {
  const cwd = mkdtempSync(join(tmpdir(), "stillo-mcp-"))
  const { componentPackages } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: { react: "^19", tailwindcss: "^4.3.0", ...componentPackages } }))
  mkdirSync(join(cwd, "src"))
  writeFileSync(join(cwd, "src/index.css"), '@import "tailwindcss";\n')
  return cwd
}
async function talk(cwd, messages) {
  const child = spawn(process.execPath, [bin, "mcp"], { cwd, stdio: ["pipe", "pipe", "inherit"] })
  let out = ""
  child.stdout.on("data", (part) => { out += part })
  const lines = [], answered = (id) => out.split("\n").some((line) => line && JSON.parse(line).id === id)
  for (const [index, message] of messages.entries()) {
    child.stdin.write(typeof message === "string" ? `${message}\n` : `${JSON.stringify({ jsonrpc: "2.0", id: index, ...message })}\n`)
    if (typeof message !== "string") while (!answered(index)) await new Promise((done) => setTimeout(done, 10))
  }
  child.stdin.end()
  await new Promise((done) => child.on("close", done))
  for (const line of out.split("\n")) if (line) lines.push(JSON.parse(line))
  return lines
}
const call = (name, args = {}) => ({ method: "tools/call", params: { name, arguments: args } })
const said = (reply) => reply.result.content[0].text

test("mcp introduces itself and lists its tools", async () => {
  const [hello, list, unknown] = await talk(project(), [{ method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } }, { method: "tools/list" }, { method: "nothing" }])
  assert.equal(hello.result.protocolVersion, "2025-06-18")
  assert.equal(hello.result.serverInfo.name, "stillo")
  assert.deepEqual(list.result.tools.map((tool) => tool.name), ["search_components", "read_component", "read_rules", "add_components", "compare_components"])
  assert.equal(unknown.error.code, -32601)
})

test("mcp finds things by what they do", async () => {
  const cases = [["pick a span of days", "date-picker"], ["modal", "dialog"], ["invoice", "page-invoice"], ["rich text", "editor"], ["shopping cart", "page-shop"], ["folders", "tree"], ["404", "page-not-found"], ["who is on vacation", "workload"], ["customer list with filters", "data-table"], ["settings page", "page-settings"], ["project plan with dependencies", "gantt"], ["login form", "sign-in"]]
  const replies = await talk(project(), cases.map(([query]) => call("search_components", { query })))
  replies.forEach((reply, index) => assert.match(said(reply), new RegExp(`^- ${cases[index][1]} `, "m"), cases[index][0]))
})

test("mcp adds, compares and explains", async () => {
  const cwd = project()
  const [refused, added, docs, wrong] = await talk(cwd, [call("add_components", { names: ["dialog"] }), call("add_components", { names: ["dialog"], init: true }), call("read_component", { names: ["Gantt"] }), call("read_component", { names: ["bogus"] })])
  assert.equal(refused.result.isError, true)
  assert.match(said(refused), /init: true/)
  assert.ok(existsSync(join(cwd, "src/components/stillo/dialog.tsx")), said(added))
  assert.match(said(docs), /# gantt[\s\S]*type GanttProps/)
  assert.equal(wrong.result.isError, true)
  const file = join(cwd, "src/components/stillo/button.tsx")
  writeFileSync(file, `// mine\n${readFileSync(file, "utf8")}`)
  const [all, one] = await talk(cwd, [call("compare_components"), call("compare_components", { names: ["button", "gantt"] })])
  assert.match(said(all), /Up to date: button, dialog|Up to date: dialog/)
  assert.match(said(all), /Edited in the project[^\n]*: button/)
  assert.match(said(one), /^- \/\/ mine$/m)
  assert.match(said(one), /Not in the project: gantt/)
})

test("mcp survives nonsense", async () => {
  const replies = await talk(project(), ["{oops", call("read_component", {}), call("read_component", { names: "button" }), { method: "ping" }])
  assert.equal(replies[0].error.code, -32700)
  assert.match(said(replies[1]), /names is missing/)
  assert.equal(replies[2].result.isError, true)
  assert.deepEqual(replies[3].result, {})
})

test("mcp knows React Native projects", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "stillo-mcp-"))
  const { nativePackages } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: { react: "^19", "react-native": "0.88.2", ...nativePackages } }))
  const [found, web, rules, added, compared] = await talk(cwd, [call("search_components", { query: "bottom sheet" }), call("search_components", { query: "table with filters", platform: "web" }), call("read_rules"), call("add_components", { names: ["sheet"], init: true }), call("compare_components")])
  assert.match(said(found), /^- sheet /m)
  assert.match(said(web), /^- data-table /m)
  assert.match(said(rules), /React Native/)
  assert.ok(existsSync(join(cwd, "components/stillo/sheet.tsx")), said(added))
  assert.match(said(compared), /Up to date: .*sheet/)
})
