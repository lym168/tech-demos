/**
 * [INPUT]: 依赖 @vitejs/plugin-react 与 @tailwindcss/vite
 * [OUTPUT]: Vite 配置。@ 指向 src，/api 反代到本机 8765
 * [POS]: 开发服务器与构建的唯一配置。scripts/dev.ts 启动这个 Vite。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8765",
    },
  },
})
