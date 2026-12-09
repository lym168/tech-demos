# deepeval — MVP plan

## Goal

Let one person run a real DeepEval metric on an editable test case and read the score and reason on one screen.

## Single-user MVP

**In**

- One screen with three presets: an exact answer, an order-id reply, and a RAG-shaped case (question, retrieval context, actual output).
- Live runs of two DeepEval metrics that need no model and no API key: `ExactMatchMetric` and `PatternMatchMetric`.
- Editable inputs. Run again after a tweak and see the new score and the library’s reason.
- A Python sidecar, started by `bun run dev`, imports the `deepeval` package and calls `metric.measure`.
- Self-contained app: from `apps/deepeval/`, `bun install && bun run dev`.

**Out**

- LLM-as-judge metrics (Faithfulness, G-Eval, Answer Relevancy) and any API key path.
- Confident AI cloud, datasets, tracing, red teaming, CI gating.
- Accounts, saved history, dashboards, multi-user.
- A second screen.

The RAG preset attaches `retrieval_context` on the `LLMTestCase`. The score is still Pattern Match against a fact that must appear in the answer. The screen says so. It does not pretend to be a faithfulness judge.

## Outcome-oriented tasks

1. Scaffold with `bunx create-vite` (React + TypeScript, `--no-immediate`), and keep `bunfig.toml` with `[install] minimumReleaseAge = 259200` in place before `bun install`.
2. Initialize shadcn/ui with the Lyra preset and add only the components the screen uses.
3. Python sidecar exposes `GET /api/health` and `POST /api/evaluate`. Vite proxies `/api`. `bun run dev` creates `.venv`, installs `deepeval`, then starts both processes.
4. One screen: pick a preset, edit the case, run, read score, pass/fail, and reason.
5. Unit-test the two metrics through the sidecar’s evaluate function (pass, fail, edge strip, bad regex).
6. Smoke-test in the browser: preset pass, edit, fail. Capture one screenshot and one video for the PR.

## Stack

- **Bun** — repo runtime, package manager, and the single `dev` command.
- **Vite + React + TypeScript** — one screen; a full Next or TanStack app adds routing this demo does not use.
- **shadcn/ui, Lyra preset, Base UI** — sharp, minimal components; add button, card, textarea, badge, and label only.
- **Python sidecar + deepeval 4.3.7** — the metric implementation lives in the Python package the owner pointed at. Exact Match and Pattern Match are deterministic. The host needs Python 3.10+ with the `venv` module (`python3-venv` on Debian/Ubuntu).
- **stdlib `http.server`** — one JSON endpoint; FastAPI would be a second framework for no extra behavior.

## Testing and hooks

- One unittest module on `evaluate()`. No browser test runner.
- No git hooks. Formatting stays a manual pass.

## Deferred

- Judged metrics and optional `OPENAI_API_KEY` — the no-key path already shows real metric output.
- Tool Correctness — deterministic, but a third preset does not change the demo.
- Persisted runs, datasets, Confident AI upload — single session is enough.
- Cloudflare Pages — after this PR, not part of the working bench.
