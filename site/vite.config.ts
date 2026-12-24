import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { existsSync } from "node:fs"
import { defineConfig } from "vite"

const folder = (name: string) => fileURLToPath(new URL(`../${name}`, import.meta.url))

export default defineConfig({
  base: "./",
  plugins: [
    // Starter pages import "./button" because they live next to the components once installed.
    { name: "blocks", enforce: "pre", resolveId(id, from) { if (id.startsWith("./") && from?.startsWith(folder("blocks"))) { const file = `${folder("components")}/${id.slice(2)}`; return [`${file}.tsx`, `${file}.ts`].find((path) => existsSync(path)) } } },
    react(),
    tailwindcss(),
  ],
  build: { outDir: folder("dist"), emptyOutDir: true },
})
