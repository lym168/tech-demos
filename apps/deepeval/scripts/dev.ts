/**
 * [INPUT]: 依赖 ensure-python 的虚拟环境，以及 server/eval_server.py 与 Vite
 * [OUTPUT]: 一条 bun run dev：先起 Python sidecar，再起 Vite
 * [POS]: 应用的唯一开发入口。浏览器只谈 Vite，/api 反代到 sidecar。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { ensurePython } from "./ensure-python.ts"

const appRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const port = 5173
const evalPort = 8765

const python = await ensurePython(appRoot)

let vite: Bun.Subprocess | undefined

const sidecar = Bun.spawn({
  cmd: [python, "server/eval_server.py"],
  cwd: appRoot,
  stdout: "inherit",
  stderr: "inherit",
  env: {
    ...process.env,
    DEEPEVAL_TELEMETRY_OPT_OUT: "1",
    PYTHONUNBUFFERED: "1",
    EVAL_HOST: "127.0.0.1",
    EVAL_PORT: String(evalPort),
  },
})

let stopping = false

async function stop(code: number): Promise<void> {
  if (stopping) return
  stopping = true
  sidecar.kill()
  vite?.kill()
  await Promise.all([sidecar.exited, vite?.exited])
  process.exit(code)
}

const ready = await waitForHealth(evalPort, sidecar)
if (!ready) {
  console.error("DeepEval sidecar did not become ready")
  sidecar.kill()
  process.exit(1)
}

const viteBin = join(appRoot, "node_modules/vite/bin/vite.js")
vite = Bun.spawn({
  cmd: [process.execPath, viteBin, "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
  cwd: appRoot,
  stdout: "inherit",
  stderr: "inherit",
})

console.log(`DeepEval bench ready at http://127.0.0.1:${port}`)

process.on("SIGINT", () => {
  void stop(0)
})
process.on("SIGTERM", () => {
  void stop(0)
})

sidecar.exited.then((code) => {
  if (!stopping) {
    console.error(`sidecar exited (${code ?? "signal"})`)
    void stop(code ?? 1)
  }
})

vite.exited.then((code) => {
  if (!stopping) void stop(code ?? 0)
})

async function waitForHealth(healthPort: number, proc: Bun.Subprocess): Promise<boolean> {
  const deadline = Date.now() + 60_000
  while (Date.now() < deadline) {
    if (proc.exitCode != null) return false
    try {
      const response = await fetch(`http://127.0.0.1:${healthPort}/api/health`)
      if (response.ok) return true
    } catch {
      // sidecar 仍在 import deepeval
    }
    await Bun.sleep(200)
  }
  return false
}
