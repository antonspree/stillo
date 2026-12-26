// Stillo for AI assistants, spoken over stdin and stdout (Model Context Protocol).
// Reading is free. Only add_components writes, and only through "npx stillo add", which never replaces edited files.
import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { createInterface } from "node:readline"
import { fileURLToPath } from "node:url"

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]
const bin = fileURLToPath(new URL("stillo.mjs", import.meta.url))

const text = (type, description) => ({ type, description })
const project = text("string", "Absolute path of the project, the folder with package.json. Leave it out when the assistant was started there.")
const platform = { type: "string", enum: ["web", "native"], description: "native means React Native and Expo. Leave it out, the project decides." }
const names = { type: "array", items: { type: "string" }, minItems: 1, maxItems: 40, description: 'Names from search_components, for example ["button", "page-shop"].' }

const tools = [
  { name: "search_components", title: "Search Stillo", description: "Finds Stillo components and whole screens by what they should do. Call this before you build any interface. Leave query out to see everything.", inputSchema: { type: "object", properties: { query: text("string", 'What it should do, in English, for example "pick a span of days" or "invoice".'), type: { type: "string", enum: ["component", "block"], description: "block means a whole screen, a mail or a dialog." }, platform } }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: "read_component", title: "Read how a component is used", description: "When to use a component, what to avoid, an example and its props. Call this before you write code with it. source adds the full code.", inputSchema: { type: "object", properties: { names: { ...names, maxItems: 8 }, source: text("boolean", "Also return the source. Only needed to change a component or to copy from a block."), platform }, required: ["names"] }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: "read_rules", title: "Read the design rules", description: "The rules for interfaces with Stillo. Read them once before you build or review a screen.", inputSchema: { type: "object", properties: { platform } }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: "add_components", title: "Add components to the project", description: "Copies components with everything they need into the project and installs missing packages. Files the user changed stay as they are. Needs stillo.json, otherwise pass init.", inputSchema: { type: "object", properties: { names, project, init: text("boolean", "Set Stillo up first: adds the theme, one import in the stylesheet and the rules in AGENTS.md.") }, required: ["names"] }, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true } },
  { name: "compare_components", title: "Compare with this version", description: "Shows which Stillo files in the project are up to date, from an older version or edited, and what differs. Changes nothing.", inputSchema: { type: "object", properties: { names: { ...names, description: "Leave it out to check every Stillo file in the project. With names the changed lines come along." }, project } }, annotations: { readOnlyHint: true, openWorldHint: false } },
]

class Problem extends Error {}

/** Endings that only blur a search. */
const stem = (word) => word.replace(/(ings?|ers?|ies|es|s|ed)$/, "")
const BLUR = new Set("a an and any are at be by can for from has have how i in is it my of on or our page show some something that the their them they this to use user users want what when where which who with you your need needs like".split(" "))
const ALSO = { filter: "data-table", filters: "data-table", grid: "data-table tile", list: "data-table page-list", settings: "page-settings form-profile", comments: "activity", history: "activity steps timeline", modal: "dialog", popup: "dialog popover", datepicker: "date-picker calendar", dropdown: "menu select", combobox: "select", autocomplete: "combobox", navbar: "topbar navigation-menu", nav: "topbar sidebar", tab: "tabs segment", kanban: "pipeline", login: "sign-in", signup: "sign-up", register: "sign-up", upload: "dropzone", wysiwyg: "editor", richtext: "editor", timeline: "gantt timeline schedule", roadmap: "gantt", project: "gantt", dependencies: "gantt", milestones: "gantt", image: "lightbox carousel", photo: "lightbox", ecommerce: "page-shop", cart: "page-shop", checkout: "page-shop", faq: "page-help accordion", "404": "page-not-found", uptime: "page-status", newsletter: "email", mail: "emails email inbox", loader: "spinner skeleton", loading: "skeleton spinner", snackbar: "toast", alert: "callout confirm", hero: "page-landing", landing: "page-landing", files: "tree dropzone", folder: "tree", graph: "chart", kpi: "stat", wizard: "steps dialog-setup", vacation: "workload date-picker page-calendar", holiday: "workload date-picker page-calendar" }

export async function serve({ everything, version, pkgRoot, cwd, isNative }) {
  /** The library for this call. */
  let native = false, items = everything.items
  const choose = (on) => { native = on; items = on ? everything.native.items : everything.items }
  const line = ([name, item]) => `- ${name} (${item.type}): ${item.about}`

  function pick(name) {
    const key = String(name).toLowerCase()
    if (items[key]) return key
    const byExport = Object.keys(items).find((id) => items[id].exports.some((entry) => entry.toLowerCase() === key.replaceAll("-", "")))
    if (byExport) return byExport
    throw new Problem(`There is no "${name}". Look with search_components first.`)
  }
  const code = (name) => readFileSync(join(pkgRoot, items[name].file), "utf8")
  /** Every type in the file, as written there. */
  function types(name) {
    const found = []
    let now = null, depth = 0
    for (const row of code(name).split("\n")) {
      if (!now && /^(export )?type \w/.test(row)) { now = []; depth = 0 }
      if (!now) continue
      now.push(row)
      const plain = row.replace(/=>|\/\*.*?\*\/|\/\/.*|"[^"]*"/g, "")
      depth += (plain.match(/[{(<[]/g)?.length ?? 0) - (plain.match(/[})>\]]/g)?.length ?? 0)
      if (depth <= 0 && !/[=&|]\s*$/.test(plain)) { found.push(now.join("\n")); now = null }
    }
    return found.join("\n\n")
  }

  const run = {
    search_components({ query = "", type, platform: wish }) {
      choose(wish ? wish === "native" : isNative(cwd))
      const words = String(query).toLowerCase().match(/[\p{L}\p{N}-]+/gu) ?? []
      const pool = Object.entries(items).filter(([, item]) => !type || item.type === type)
      if (!words.length) return (native ? "For React Native\n\n" : "") + pool.map(line).join("\n")
      const parts = (field) => field.toLowerCase().split(/[^\p{L}\p{N}]+/u).map(stem)
      const read = pool.map(([name, item]) => ({ name, item, fields: [[parts(name), 6], [parts(item.exports.join(" ").replace(/([a-z])([A-Z])/g, "$1 $2")), 3], [parts(item.about), 3], [parts(item.use), 1]] }))
      /** A word that shows up everywhere says little. */
      const weight = (root) => Math.log(1 + read.length / (1 + read.filter(({ fields }) => fields.some(([list]) => list.includes(root))).length))
      const roots = new Map(words.filter((word) => !BLUR.has(word)).map((word) => [stem(word), weight(stem(word))]))
      const wanted = new Set(words.flatMap((word) => (Object.hasOwn(ALSO, word) ? ALSO[word] : Object.hasOwn(ALSO, stem(word)) ? ALSO[stem(word)] : "").split(" ")).filter(Boolean))
      const scored = read.map(({ name, item, fields }) => {
        let score = (wanted.has(name) ? 14 : 0) + (words.includes(name) || words.join("-") === name ? 20 : 0)
        for (const [root, rare] of roots) for (const [list, points] of fields) if (list.includes(root)) score += points * rare
        return { score: item.about.startsWith("Part of") ? score / 3 : score, entry: [name, item] }
      }).sort((a, b) => b.score - a.score)
      const best = scored[0].score
      while (scored.length && (scored.length > 10 || scored.at(-1).score < Math.max(2.5, best / 5))) scored.pop()
      if (!scored.length) return `Nothing fits "${query}"${native ? " for React Native" : ""}. Try other words, or call this without query to see all ${pool.length}.`
      return `${scored.map(({ entry }) => line(entry)).join("\n")}\n\nNext: read_component for the ones you want to use.`
    },
    read_component({ names: wanted, source, platform: wish }) {
      choose(wish ? wish === "native" : isNative(cwd))
      return wanted.map(pick).map((name) => {
        const item = items[name], shape = types(name)
        return [`# ${name}`, item.about, `Use: ${item.use}`, `Avoid: ${item.avoid}`, `Exports: ${item.exports.join(", ")}`, item.needs.length ? `Comes with: ${item.needs.join(", ")}` : "", `Import from "{dir}/${name}", {dir} is written in stillo.json.`, `\`\`\`tsx\n${item.example}\n\`\`\``, shape && !source ? `Types\n\`\`\`ts\n${shape}\n\`\`\`` : "", source ? `Source\n\`\`\`tsx\n${code(name)}\`\`\`` : ""].filter(Boolean).join("\n\n")
      }).join("\n\n---\n\n")
    },
    read_rules({ platform: wish }) {
      choose(wish ? wish === "native" : isNative(cwd))
      return readFileSync(join(pkgRoot, native ? "rules-native.md" : "rules.md"), "utf8").replaceAll("{dir}", "the folder in stillo.json")
    },
    async add_components({ names: wanted, project: folder, init }) {
      const root = place(folder)
      choose(isNative(root))
      const chosen = wanted.map(pick)
      const call = (...args) => new Promise((done) => {
        // The output of npm must not end up between our messages.
        const child = spawn(process.execPath, [bin, ...args], { cwd: root, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NO_COLOR: "1" } })
        let out = ""
        child.stdout.on("data", (part) => { out += part })
        child.stderr.on("data", (part) => { out += part })
        child.on("error", (error) => done({ status: 1, out: error.message }))
        child.on("close", (status) => done({ status, out: out.trim() }))
      })
      let before = ""
      if (!existsSync(join(root, "stillo.json"))) {
        if (!init) throw new Problem("Stillo is not set up in this project. Ask the user, then call add_components again with init: true.")
        const first = await call("init")
        if (first.status) throw new Problem(first.out)
        before = `${first.out}\n\n`
      }
      const result = await call("add", ...chosen)
      if (result.status) throw new Problem(before + result.out)
      return `${before}${result.out || "Everything was there already."}`
    },
    compare_components({ names: wanted, project: folder }) {
      const root = place(folder), config = join(root, "stillo.json")
      if (!existsSync(config)) throw new Problem("Stillo is not set up in this project, there is nothing to compare.")
      const { dir } = JSON.parse(readFileSync(config, "utf8"))
      choose(isNative(root))
      const sum = (content) => createHash("sha256").update(content.replaceAll("\r\n", "\n")).digest("hex").slice(0, 12)
      const list = { same: [], old: [], edited: [], missing: [] }, details = []
      for (const name of wanted ? wanted.map(pick) : Object.keys(items)) {
        const path = join(root, dir, `${name}.tsx`)
        if (!existsSync(path)) { if (wanted) list.missing.push(name); continue }
        const own = readFileSync(path, "utf8"), ours = code(name)
        if (sum(own) === sum(ours)) { list.same.push(name); continue }
        const old = everything.history[`${native ? "native/" : ""}${name}.tsx`]?.includes(sum(own))
        list[old ? "old" : "edited"].push(name)
        if (wanted) details.push(`${name}, - in the project, + in Stillo ${version}\n\`\`\`diff\n${diff(own, ours)}\n\`\`\``)
      }
      const say = (title, found) => (found.length ? `${title}: ${found.join(", ")}` : "")
      return [`Stillo ${version}`, say("Up to date", list.same), say("From an older version and not edited, add_components updates them", list.old), say("Edited in the project, add_components leaves them alone", list.edited), say("Not in the project", list.missing), ...details].filter(Boolean).join("\n\n")
    },
  }

  function place(folder) {
    const root = resolve(cwd, folder ?? ".")
    if (!existsSync(join(root, "package.json"))) throw new Problem(`There is no package.json in ${root}. Pass the folder of the project as project.`)
    return root
  }

  const send = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`)
  const fail = (id, code, message) => send({ id, error: { code, message } })

  async function answer(message) {
    if (!message || typeof message !== "object" || message.jsonrpc !== "2.0") return fail(message?.id ?? null, -32600, "Not a JSON-RPC 2.0 message")
    const { id, method, params = {} } = message
    if (id === undefined || method === undefined) return // Notifications and answers need no reply.
    if (method === "ping") return send({ id, result: {} })
    if (method === "tools/list") return send({ id, result: { tools } })
    if (method === "initialize") return send({
      id,
      result: {
        protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "stillo", title: "Stillo", version, websiteUrl: "https://stilloui.com" },
        instructions: "Stillo is a library of React and React Native components and whole screens that are copied into the project. For any interface work: read_rules once, search_components for what is needed, starting with blocks for a whole screen, read_component before writing code, then add_components. Build something new only when nothing fits, and say so.",
      },
    })
    if (method !== "tools/call") return fail(id, -32601, `Unknown method ${method}`)
    const tool = tools.find((entry) => entry.name === params.name)
    if (!tool) return fail(id, -32602, `Unknown tool ${params.name}`)
    const given = params.arguments ?? {}, { properties, required = [] } = tool.inputSchema
    try {
      for (const key of required) if (given[key] === undefined) throw new Problem(`${key} is missing.`)
      for (const [key, value] of Object.entries(given)) {
        const rule = properties[key]
        if (!rule || value === undefined) continue
        const fits = rule.type === "array" ? Array.isArray(value) && value.length > 0 && value.length <= rule.maxItems && value.every((entry) => typeof entry === "string") : typeof value === rule.type && (!rule.enum || rule.enum.includes(value))
        if (!fits) throw new Problem(`${key} does not fit: ${rule.description}`)
      }
      send({ id, result: { content: [{ type: "text", text: await run[tool.name](given) }] } })
    } catch (error) {
      send({ id, result: { isError: true, content: [{ type: "text", text: error instanceof Problem ? error.message : `Something went wrong: ${error.message}` }] } })
    }
  }

  if (process.stdin.isTTY) console.error("Stillo waits for an AI assistant here. Connect it, for example with:\n  claude mcp add stillo -- npx -y stillo mcp\nMore: https://stilloui.com/#ai\nStop with Ctrl C.")
  const open = new Set()
  for await (const raw of createInterface({ input: process.stdin })) {
    if (!raw.trim()) continue
    let message
    try { message = JSON.parse(raw) } catch { fail(null, -32700, "Not JSON"); continue }
    const work = answer(message).finally(() => open.delete(work))
    open.add(work)
  }
  await Promise.all(open)
}

/** The changed lines with a little around them. */
function diff(before, after) {
  const a = before.replaceAll("\r\n", "\n").split("\n"), b = after.split("\n")
  let start = 0, endA = a.length, endB = b.length
  while (start < endA && start < endB && a[start] === b[start]) start++
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB-- }
  const x = a.slice(start, endA), y = b.slice(start, endB)
  const rows = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1))
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) rows[i][j] = x[i] === y[j] ? rows[i + 1][j + 1] + 1 : Math.max(rows[i + 1][j], rows[i][j + 1])
  const out = []
  let i = 0, j = 0
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { out.push(`  ${x[i++]}`); j++ }
    else if (j >= y.length || (i < x.length && rows[i + 1][j] >= rows[i][j + 1])) out.push(`- ${x[i++]}`)
    else out.push(`+ ${y[j++]}`)
  }
  const near = out.map((_, at) => out.slice(Math.max(0, at - 2), at + 3).some((row) => row[0] !== " "))
  const lines = []
  out.forEach((row, at) => { if (near[at]) lines.push(row); else if (near[at - 1]) lines.push("...") })
  return lines.length > 300 ? `${lines.slice(0, 300).join("\n")}\n... ${lines.length - 300} more lines` : lines.join("\n")
}
