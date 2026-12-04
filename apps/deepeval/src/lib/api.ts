/**
 * [INPUT]: 依赖 Vite 反代的 /api/health 与 /api/evaluate
 * [OUTPUT]: 导出 fetchHealth、evaluateCase，以及 Health 与 EvalResult
 * [POS]: 浏览器到 Python sidecar 的唯一客户端。App 不拼 URL。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import type { MetricId } from "../presets.ts"

export type Health = {
  ok: boolean
  deepevalVersion: string
  metrics: string[]
}

export type EvalResult = {
  metricName: string
  metricClass: string
  score: number
  threshold: number
  success: boolean
  reason: string
  deepevalVersion: string
  retrievalContextAttached: boolean
}

export type EvalRequest = {
  metric: MetricId
  input: string
  actualOutput: string
  expectedOutput: string
  pattern: string
  retrievalContext: string
}

export async function fetchHealth(): Promise<Health> {
  const response = await fetch("/api/health")
  if (!response.ok) {
    throw new Error("health check failed")
  }
  return response.json() as Promise<Health>
}

export async function evaluateCase(request: EvalRequest): Promise<EvalResult> {
  const response = await fetch("/api/evaluate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      metric: request.metric,
      input: request.input,
      actualOutput: request.actualOutput,
      expectedOutput: request.expectedOutput,
      pattern: request.pattern,
      retrievalContext: request.retrievalContext ? [request.retrievalContext] : [],
    }),
  })
  const body = (await response.json()) as EvalResult & { error?: string }
  if (!response.ok) {
    throw new Error(body.error ?? "evaluate failed")
  }
  return body
}
