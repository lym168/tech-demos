/**
 * [INPUT]: 无运行时依赖。文案对应 deepeval 的 ExactMatchMetric 与 PatternMatchMetric。
 * [OUTPUT]: 导出 presets 与 Preset 类型
 * [POS]: 单屏的三份起始用例。App 切换预设时整份替换表单。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export type MetricId = "exact_match" | "pattern_match"

export type Preset = {
  id: "exact" | "order" | "rag"
  label: string
  metric: MetricId
  metricLabel: string
  summary: string
  input: string
  actualOutput: string
  expectedOutput: string
  pattern: string
  retrievalContext: string
}

export const presets: readonly Preset[] = [
  {
    id: "exact",
    label: "Exact answer",
    metric: "exact_match",
    metricLabel: "Exact Match",
    summary:
      "One acceptable string. ExactMatchMetric scores 1 only when the actual output equals the expected output after the ends are stripped.",
    input: "What is the capital of France?",
    actualOutput: "Paris",
    expectedOutput: "Paris",
    pattern: "",
    retrievalContext: "",
  },
  {
    id: "order",
    label: "Order id",
    metric: "pattern_match",
    metricLabel: "Pattern Match",
    summary:
      "The wording can change. PatternMatchMetric runs re.fullmatch, so this pattern allows any text around an ORD-###### id.",
    input: "Confirm that order ORD-104829 was refunded.",
    actualOutput: "Refund issued for order ORD-104829. The card will update in 3-5 days.",
    expectedOutput: "",
    pattern: "(?s).*ORD-\\d{6}.*",
    retrievalContext: "",
  },
  {
    id: "rag",
    label: "RAG fact",
    metric: "pattern_match",
    metricLabel: "Pattern Match",
    summary:
      "Retrieval context is attached to the DeepEval test case. This run does not call a judge. PatternMatchMetric only checks that the answer states the 30-day window from the context.",
    input: "What is the return window for running shoes?",
    actualOutput:
      "Unworn running shoes can be returned within 30 days of delivery for a full refund.",
    expectedOutput: "",
    pattern: "(?s).*30 days.*",
    retrievalContext:
      "Acme Shoes return policy: unworn running shoes can be returned within 30 days of delivery for a full refund.",
  },
]
