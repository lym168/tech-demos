/**
 * [INPUT]: 依赖 presets 的三份用例；依赖 lib/api 的 health 与 evaluate；依赖 shadcn 的 button、card、textarea、badge、label
 * [OUTPUT]: 导出默认的单屏 App
 * [POS]: deepeval 演示的唯一界面。选预设、改用例、读 deepeval 的 score 与 reason。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { evaluateCase, fetchHealth, type EvalResult } from "./lib/api.ts"
import { presets, type Preset } from "./presets.ts"

const fieldClass = "min-h-24 text-sm md:text-sm"

export default function App() {
  const [preset, setPreset] = useState<Preset>(presets[0])
  const [input, setInput] = useState(preset.input)
  const [actualOutput, setActualOutput] = useState(preset.actualOutput)
  const [expectedOutput, setExpectedOutput] = useState(preset.expectedOutput)
  const [pattern, setPattern] = useState(preset.pattern)
  const [retrievalContext, setRetrievalContext] = useState(preset.retrievalContext)
  const [version, setVersion] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<EvalResult | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchHealth()
      .then((health) => {
        if (!cancelled) setVersion(health.deepevalVersion)
      })
      .catch(() => {
        if (!cancelled) setVersion(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  function applyPreset(next: Preset) {
    setPreset(next)
    setInput(next.input)
    setActualOutput(next.actualOutput)
    setExpectedOutput(next.expectedOutput)
    setPattern(next.pattern)
    setRetrievalContext(next.retrievalContext)
    setResult(null)
    setError(null)
  }

  async function run() {
    setRunning(true)
    setError(null)
    try {
      const next = await evaluateCase({
        metric: preset.metric,
        input,
        actualOutput,
        expectedOutput,
        pattern,
        retrievalContext,
      })
      setResult(next)
      setVersion(next.deepevalVersion)
    } catch (caught) {
      setResult(null)
      setError(caught instanceof Error ? caught.message : "evaluate failed")
    } finally {
      setRunning(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-2xl font-medium tracking-tight">DeepEval</h1>
          <p className="text-xs text-muted-foreground">
            {version ? `deepeval ${version}` : "sidecar unavailable"}
          </p>
        </div>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Run a real metric on one test case. Exact Match and Pattern Match stay on this machine.
          No API key.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Presets">
        {presets.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={item.id === preset.id ? "default" : "outline"}
            aria-pressed={item.id === preset.id}
            onClick={() => applyPreset(item)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{preset.metricLabel}</CardTitle>
            <CardDescription className="text-sm">{preset.summary}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field id="case-input" label="Input" value={input} onChange={setInput} />
            <Field
              id="case-actual"
              label="Actual output"
              value={actualOutput}
              onChange={setActualOutput}
            />
            {preset.metric === "exact_match" ? (
              <Field
                id="case-expected"
                label="Expected output"
                value={expectedOutput}
                onChange={setExpectedOutput}
              />
            ) : (
              <Field
                id="case-pattern"
                label="Pattern"
                value={pattern}
                onChange={setPattern}
                rows={2}
              />
            )}
            {preset.id === "rag" ? (
              <Field
                id="case-context"
                label="Retrieval context"
                value={retrievalContext}
                onChange={setRetrievalContext}
              />
            ) : null}
            <Button type="button" size="lg" disabled={running} onClick={() => void run()}>
              {running ? "Running…" : `Run ${preset.metricLabel}`}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Result</CardTitle>
            <CardDescription className="text-sm">
              Score and reason come back from the Python package.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
            {result ? (
              <ResultView result={result} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Run the metric. A paraphrase fails Exact Match. Dropping the order id, or changing
                “30 days” to “14 days”, fails Pattern Match.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  rows = 4,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

function ResultView({ result }: { result: EvalResult }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <p
          className={
            result.success
              ? "text-6xl font-medium tabular-nums"
              : "text-6xl font-medium text-destructive tabular-nums"
          }
        >
          {result.score.toFixed(2)}
        </p>
        <Badge variant={result.success ? "default" : "destructive"}>
          {result.success ? "Pass" : "Fail"}
        </Badge>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Metric</dt>
        <dd>
          {result.metricName}{" "}
          <span className="text-muted-foreground">({result.metricClass})</span>
        </dd>
        <dt className="text-muted-foreground">Threshold</dt>
        <dd className="tabular-nums">{result.threshold.toFixed(2)}</dd>
        <dt className="text-muted-foreground">Context attached</dt>
        <dd>{result.retrievalContextAttached ? "yes" : "no"}</dd>
      </dl>
      <blockquote className="border-l-2 border-border pl-3 text-sm">{result.reason}</blockquote>
    </div>
  )
}
