/**
 * [INPUT]: 依赖系统 python3 的 venv 模块，以及 requirements.txt 里的 deepeval
 * [OUTPUT]: 提供 ensurePython(root)，返回 .venv 的 python 路径
 * [POS]: dev 与 test 的环境门槛。虚拟环境留在应用目录内，不写入仓库。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { createHash } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

export async function ensurePython(root: string): Promise<string> {
  const python = join(root, ".venv/bin/python")
  const pip = join(root, ".venv/bin/pip")

  if (!existsSync(python)) {
    console.log("Creating .venv")
    const created = Bun.spawn({
      cmd: ["python3", "-m", "venv", join(root, ".venv")],
      cwd: root,
      stdout: "inherit",
      stderr: "inherit",
    })
    if ((await created.exited) !== 0) {
      throw new Error(
        "python3 -m venv failed. Python 3.10+ with the venv module is required (on Debian/Ubuntu: python3-venv).",
      )
    }
  }

  const requirements = readFileSync(join(root, "requirements.txt"))
  const hash = createHash("sha256").update(requirements).digest("hex")
  const stampPath = join(root, ".venv/.requirements.sha256")
  const previous = existsSync(stampPath) ? readFileSync(stampPath, "utf8").trim() : ""

  if (previous !== hash) {
    console.log("Installing deepeval into .venv (first run downloads the package)…")
    const installed = Bun.spawn({
      cmd: [pip, "install", "-r", "requirements.txt"],
      cwd: root,
      stdout: "inherit",
      stderr: "inherit",
    })
    if ((await installed.exited) !== 0) {
      throw new Error("pip install -r requirements.txt failed")
    }
    writeFileSync(stampPath, `${hash}\n`)
  }

  return python
}
