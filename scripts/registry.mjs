// Builds registry.json: which files and packages every component needs.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import guide from "./guide.mjs"
import nativeGuide from "./guide-native.mjs"
const root = new URL("..", import.meta.url)
const { componentPackages, nativePackages } = JSON.parse(readFileSync(new URL("package.json", root)))
function collect(dirs, guide, deps, always) {
  const out = {}
  for (const dir of dirs) {
    for (const file of readdirSync(new URL(dir, root)).filter((f) => f.endsWith(".tsx")).sort()) {
      const name = file.slice(0, -4)
      const code = readFileSync(new URL(`${dir}/${file}`, root), "utf8")
      const from = [...code.matchAll(/from "([^"]+)"/g)].map((m) => m[1])
      const packages = from.filter((f) => !f.startsWith(".") && f !== "react" && f !== "react-native").map((f) => f.split("/").slice(0, f.startsWith("@") ? 2 : 1).join("/"))
      for (const p of packages) if (!deps[p]) throw new Error(`${file}: no version for ${p}`)
      if (!guide[name]) throw new Error(`No guide text for ${name}`)
      const exported = [...code.matchAll(/^export (?:function (\w+)|\{([^}]+)\})/gm)].flatMap((m) => m[1] ?? m[2].split(",").map((s) => s.trim())).filter((s) => (always === "./theme" ? /^[A-Z]|^use[A-Z]/ : /^[A-Z]|^toast$/).test(s))
      out[name] = { type: dir === "blocks" || name.startsWith("app-") ? "block" : "component", file: `${dir}/${file}`, needs: [...new Set(from.filter((f) => f.startsWith("./") && f !== always).map((f) => f.slice(2)))], packages: [...new Set(packages)], exports: exported, ...guide[name] }
    }
  }
  for (const name in guide) if (!out[name]) throw new Error(`Guide text without component: ${name}`)
  return out
}
const out = collect(["components", "blocks"], guide, componentPackages, "./cn"), native = collect(["native"], nativeGuide, nativePackages, "./theme")
writeFileSync(new URL("registry.json", root), JSON.stringify({ base: ["clsx", "tailwind-merge", "@fontsource-variable/geist"], versions: componentPackages, items: out, native: { base: Object.keys(nativePackages), versions: nativePackages, items: native }, history: JSON.parse(readFileSync(new URL("scripts/history.json", root))) }, null, 2) + "\n")
console.log(Object.keys(out).length, "items,", Object.keys(native).length, "for React Native")
