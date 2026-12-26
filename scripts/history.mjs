// Remembers every released state of a file, so "add" can tell an old file from an edited one.
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("..", import.meta.url))
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] })
const out = {}
const note = (path, content) => { const name = path.startsWith("native/") ? path : path.split("/").pop(), sum = createHash("sha256").update(content).digest("hex").slice(0, 12); if (!(out[name] ??= []).includes(sum)) out[name].push(sum) }
try {
  if (existsSync(`${root}/.git`) && git("rev-parse", "--is-shallow-repository").trim() === "false") {
    for (const commit of git("log", "--reverse", "--format=%H", "--", "components", "blocks", "native").split("\n").filter(Boolean)) {
      for (const path of git("diff-tree", "--root", "--no-commit-id", "--name-only", "--diff-filter=AMR", "-r", commit, "--", "components", "blocks", "native").split("\n").filter(Boolean)) note(path, git("show", `${commit}:${path}`))
    }
    for (const dir of ["components", "blocks", "native"]) for (const file of readdirSync(`${root}/${dir}`)) note(file, readFileSync(`${root}/${dir}/${file}`, "utf8"))
    writeFileSync(`${root}/scripts/history.json`, JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1) + "\n")
  }
} catch { console.log("No git history here, keeping scripts/history.json") }
