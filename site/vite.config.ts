import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { existsSync } from "node:fs"
import { defineConfig } from "vite"

const folder = (name: string) => fileURLToPath(new URL(`../${name}`, import.meta.url))

const sets: Record<string, string> = { outline: "24/outline", mini: "20/solid", micro: "16/solid" }
/** The components for phones run here through react-native-web. This gives them the Heroicons for the browser. */
const phoneIcons = {
  name: "phone-icons",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    if (!id.startsWith(folder("native"))) return
    let found = false
    const next = code.replace(/import \{([^}]+)\} from "react-native-heroicons\/(\w+)"/g, (_, list: string, set: string) => {
      const names = list.split(",").map((name) => name.trim())
      found = true
      return `import { ${names.map((name) => `${name} as Web${name}`).join(", ")} } from "@heroicons/react/${sets[set]}"; ${names.map((name) => `const ${name} = phoneIcon(Web${name});`).join(" ")}`
    })
    return found ? `import { phoneIcon } from "${folder("site/src/phone-icon")}"\n${next}` : next
  },
}

const extensions = [".web.tsx", ".web.ts", ".web.js", ".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"]

export default defineConfig({
  base: "./",
  plugins: [
    // Starter pages import "./button" because they live next to the components once installed.
    { name: "blocks", enforce: "pre", resolveId(id, from) { if (id.startsWith("./") && from?.startsWith(folder("blocks"))) { const file = `${folder("components")}/${id.slice(2)}`; return [`${file}.tsx`, `${file}.ts`].find((path) => existsSync(path)) } } },
    phoneIcons,
    react(),
    tailwindcss(),
  ],
  define: { __DEV__: "false", global: "globalThis" },
  resolve: { alias: [{ find: /^react-native$/, replacement: "react-native-web" }], extensions },
  optimizeDeps: { exclude: ["react-native-heroicons", "react-native-svg"], include: ["react-native-web", "react-native-safe-area-context", "@heroicons/react/20/solid"], rolldownOptions: { resolve: { extensions } } },
  build: { outDir: folder("dist"), emptyOutDir: true },
})
