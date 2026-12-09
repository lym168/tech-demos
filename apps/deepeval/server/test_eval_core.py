"""
[INPUT]: 依赖 eval_core.evaluate 的真实 deepeval 打分
[OUTPUT]: unittest 覆盖 Exact Match 与 Pattern Match 的通过、失败与非法正则
[POS]: 评分契约的回归锁。不启动 HTTP。
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
"""

from __future__ import annotations

import unittest

import eval_core


class EvaluateTest(unittest.TestCase):
    def test_exact_match_passes_and_strips_edges(self) -> None:
        result = eval_core.evaluate(
            {
                "metric": "exact_match",
                "input": "What is the capital of France?",
                "actualOutput": "  Paris\n",
                "expectedOutput": "Paris",
            }
        )
        self.assertEqual(result["metricClass"], "ExactMatchMetric")
        self.assertEqual(result["score"], 1.0)
        self.assertTrue(result["success"])
        self.assertTrue(result["reason"])
        self.assertEqual(result["deepevalVersion"], eval_core.DEEPEVAL_VERSION)

    def test_exact_match_rejects_a_paraphrase(self) -> None:
        result = eval_core.evaluate(
            {
                "metric": "exact_match",
                "input": "What is the capital of France?",
                "actualOutput": "The capital is Paris.",
                "expectedOutput": "Paris",
            }
        )
        self.assertEqual(result["score"], 0.0)
        self.assertFalse(result["success"])
        self.assertTrue(result["reason"])

    def test_pattern_match_order_id(self) -> None:
        passing = eval_core.evaluate(
            {
                "metric": "pattern_match",
                "input": "Confirm that order ORD-104829 was refunded.",
                "actualOutput": "Refund issued for order ORD-104829. The card will update in 3-5 days.",
                "pattern": r"(?s).*ORD-\d{6}.*",
            }
        )
        failing = eval_core.evaluate(
            {
                "metric": "pattern_match",
                "input": "Confirm that order ORD-104829 was refunded.",
                "actualOutput": "Refund issued. The card will update in 3-5 days.",
                "pattern": r"(?s).*ORD-\d{6}.*",
            }
        )
        self.assertEqual(passing["metricClass"], "PatternMatchMetric")
        self.assertEqual(passing["score"], 1.0)
        self.assertTrue(passing["success"])
        self.assertEqual(failing["score"], 0.0)
        self.assertFalse(failing["success"])

    def test_rag_case_attaches_context_and_checks_the_fact(self) -> None:
        result = eval_core.evaluate(
            {
                "metric": "pattern_match",
                "input": "What is the return window for running shoes?",
                "actualOutput": "Unworn running shoes can be returned within 30 days of delivery for a full refund.",
                "pattern": r"(?s).*30 days.*",
                "retrievalContext": [
                    "Acme Shoes return policy: unworn running shoes can be returned within 30 days of delivery for a full refund."
                ],
            }
        )
        missed = eval_core.evaluate(
            {
                "metric": "pattern_match",
                "input": "What is the return window for running shoes?",
                "actualOutput": "Unworn running shoes can be returned within 14 days of delivery for a full refund.",
                "pattern": r"(?s).*30 days.*",
                "retrievalContext": [
                    "Acme Shoes return policy: unworn running shoes can be returned within 30 days of delivery for a full refund."
                ],
            }
        )
        self.assertTrue(result["retrievalContextAttached"])
        self.assertEqual(result["score"], 1.0)
        self.assertEqual(missed["score"], 0.0)

    def test_invalid_pattern_is_a_value_error(self) -> None:
        with self.assertRaises(ValueError):
            eval_core.evaluate(
                {
                    "metric": "pattern_match",
                    "input": "Generate an id.",
                    "actualOutput": "ORD-104829",
                    "pattern": "(",
                }
            )


if __name__ == "__main__":
    unittest.main()
