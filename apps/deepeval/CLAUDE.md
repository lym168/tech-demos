# deepeval/

> L2 | 父级: 仓库根目录尚无 CLAUDE.md。本应用自包含。

单用户工作台。浏览器改一条 `LLMTestCase`，Python sidecar 调用 deepeval 的确定性指标，把 score 与 reason 画回同一屏。

成员清单

PLAN.md: MVP 边界与推迟项。实现前写下，范围变了才改。
README.md: 如何用 `bun install && bun run dev` 启动，以及三份预设各自证明什么。
bunfig.toml: `[install] minimumReleaseAge = 259200`。任何 bun install 之前就在。
package.json: Bun 脚本。`dev` 走 scripts/dev.ts，`test` 走 scripts/test.ts。
requirements.txt: 锁定 deepeval==4.3.7。sidecar 只依赖这一条。
components.json: shadcn Lyra（base-lyra）。组件按需添加。
vite.config.ts: React、Tailwind、`@` 别名，以及 `/api` 反代到 127.0.0.1:8765。
index.html: 入口标题 DeepEval。
scripts/ensure-python.ts: 创建 `.venv` 并按 requirements 哈希安装。虚拟环境不进 git。
scripts/dev.ts: 先等 sidecar 健康，再起 Vite。一条命令两个进程。
scripts/test.ts: 同一虚拟环境里跑 unittest。
server/eval_core.py: `evaluate()`。只调用 ExactMatchMetric 与 PatternMatchMetric。
server/eval_server.py: `GET /api/health`、`POST /api/evaluate`。标准库 HTTP。
server/test_eval_core.py: 通过、释义失败、正则失败、RAG 上下文被挂上。
src/main.tsx: React 挂载。
src/App.tsx: 唯一界面。预设、表单、分数。
src/presets.ts: Exact answer、Order id、RAG fact 三份起始用例。
src/lib/api.ts: 浏览器只通过这里访问 `/api`。
src/lib/utils.ts: shadcn 生成的 `cn` 再导出。
src/index.css: shadcn Lyra 主题。Tailwind v4。
src/components/ui/button.tsx: shadcn Lyra 按钮。Base UI。
src/components/ui/badge.tsx: shadcn Lyra 徽章。Pass / Fail。
src/components/ui/card.tsx: shadcn Lyra 卡片。左右两栏。
src/components/ui/textarea.tsx: shadcn Lyra 输入。用例字段。
src/components/ui/label.tsx: shadcn Lyra 标签。

法则: 成员完整·一行一文件·父级链接·技术词前置

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
