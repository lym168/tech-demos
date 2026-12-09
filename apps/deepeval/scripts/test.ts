/**
 * [INPUT]: 依赖 ensure-python 准备好的解释器，以及 server/test_eval_core.py
 * [OUTPUT]: bun run test 的退出码
 * [POS]: 评分单测的启动器。先装 deepeval，再跑 unittest。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { ensurePython } from "./ensure-python.ts"

const appRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const python = await ensurePython(appRoot)

const proc = Bun.spawn({
  cmd: [python, "-m", "unittest", "discover", "-s", "server", "-p", "test_*.py", "-v"],
  cwd: appRoot,
  stdout: "inherit",
  stderr: "inherit",
  env: {
    ...process.env,
    DEEPEVAL_TELEMETRY_OPT_OUT: "1",
    PYTHONUNBUFFERED: "1",
  },
})

process.exit(await proc.exited)
