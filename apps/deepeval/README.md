# DeepEval bench

One screen that runs [DeepEval](https://github.com/confident-ai/deepeval) on a single test case. The scores come from the Python package (`ExactMatchMetric` and `PatternMatchMetric`). No API key.

## Run

From this directory:

```bash
bun install
bun run dev
```

Open http://127.0.0.1:5173.

The first `bun run dev` creates `.venv` and installs `deepeval==4.3.7` from `requirements.txt`. That needs Python 3.10+ with the standard `venv` module (on Debian/Ubuntu, `python3-venv`) and network access. Later starts reuse the virtualenv.

`bun run dev` starts two processes:

1. A Python sidecar on `127.0.0.1:8765` (`GET /api/health`, `POST /api/evaluate`).
2. Vite on `127.0.0.1:5173`, which proxies `/api` to the sidecar.

## What the screen shows

Three presets:

- **Exact answer** — `ExactMatchMetric` compares actual output to expected output. `Paris` passes. `The capital is Paris.` scores 0.
- **Order id** — `PatternMatchMetric` requires the reply to contain an `ORD-######` id. The match is a full-string regular expression.
- **RAG fact** — the retrieval context is sent on the DeepEval test case. The metric is still Pattern Match: the answer must state the `30 days` window. This is not an LLM faithfulness judge.

Edit any field and run again. The score, pass/fail, and reason are the values DeepEval returns.

## Test

```bash
bun run test
```

This installs the same virtualenv, then runs `unittest` against `evaluate()`.

## Out of scope

Judged metrics (Faithfulness, G-Eval, Answer Relevancy), Confident AI upload, accounts, and saved runs. Those need a model key or a multi-user product. This bench stays local.
