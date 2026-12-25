// Builds registry.json: which files and packages every component needs.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import guide from "./guide.mjs"
const root = new URL("..", import.meta.url)
const deps = JSON.parse(readFileSync(new URL("package.json", root))).componentPackages
const out = {}
for (const dir of ["components", "blocks"]) {
  for (const file of readdirSync(new URL(dir, root)).filter((f) => f.endsWith(".tsx")).sort()) {
    const name = file.slice(0, -4)
    const code = readFileSync(new URL(`${dir}/${file}`, root), "utf8")
    const from = [...code.matchAll(/from "([^"]+)"/g)].map((m) => m[1])
    const packages = from.filter((f) => !f.startsWith(".") && f !== "react").map((f) => f.split("/").slice(0, f.startsWith("@") ? 2 : 1).join("/"))
    for (const p of packages) if (!deps[p]) throw new Error(`${file}: no version for ${p}`)
    if (!guide[name]) throw new Error(`No guide text for ${name}`)
    const exported = [...code.matchAll(/^export (?:function (\w+)|\{([^}]+)\})/gm)].flatMap((m) => m[1] ?? m[2].split(",").map((s) => s.trim())).filter((s) => /^[A-Z]|^toast$/.test(s))
    out[name] = { type: dir === "blocks" ? "block" : "component", file: `${dir}/${file}`, needs: [...new Set(from.filter((f) => f.startsWith("./") && f !== "./cn").map((f) => f.slice(2)))], packages: [...new Set(packages)], exports: exported, ...guide[name] }
  }
}
for (const name in guide) if (!out[name]) throw new Error(`Guide text without component: ${name}`)
writeFileSync(new URL("registry.json", root), JSON.stringify({ base: ["clsx", "tailwind-merge", "@fontsource-variable/geist"], versions: deps, items: out, history: JSON.parse(readFileSync(new URL("scripts/history.json", root))) }, null, 2) + "\n")
console.log(Object.keys(out).length, "items")
