"""
[INPUT]: 依赖 deepeval 的 ExactMatchMetric、PatternMatchMetric、LLMTestCase
[OUTPUT]: 提供 evaluate(payload)，返回 score、reason、success、threshold
[POS]: sidecar 的评分入口。eval_server 与 unittest 调用它。它不监听端口。
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
"""

from __future__ import annotations

import inspect
import os
import re
from importlib.metadata import version
from typing import Any

# 必须在 import deepeval 之前关掉遥测，避免首个请求去连 Confident AI。
os.environ["DEEPEVAL_TELEMETRY_OPT_OUT"] = "1"

from deepeval.metrics import ExactMatchMetric, PatternMatchMetric
from deepeval.test_case import LLMTestCase

DEEPEVAL_VERSION = version("deepeval")


def health() -> dict[str, Any]:
    return {
        "ok": True,
        "deepevalVersion": DEEPEVAL_VERSION,
        "metrics": ["exact_match", "pattern_match"],
    }


def evaluate(payload: dict[str, Any]) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValueError("body must be an object")

    metric_id = payload.get("metric")
    text_input = _required_text(payload, "input")
    actual_output = _required_text(payload, "actualOutput")
    retrieval_context = _retrieval_context(payload.get("retrievalContext"))

    case_kwargs: dict[str, Any] = {
        "input": text_input,
        "actual_output": actual_output,
    }
    if retrieval_context:
        case_kwargs["retrieval_context"] = retrieval_context

    if metric_id == "exact_match":
        expected = payload.get("expectedOutput")
        if not isinstance(expected, str):
            raise ValueError("expectedOutput is required for exact_match")
        case_kwargs["expected_output"] = expected
        metric = ExactMatchMetric(threshold=1.0)
        metric_class = "ExactMatchMetric"
    elif metric_id == "pattern_match":
        pattern = payload.get("pattern")
        if not isinstance(pattern, str) or pattern == "":
            raise ValueError("pattern is required for pattern_match")
        try:
            re.compile(pattern)
        except re.error as exc:
            raise ValueError(f"invalid pattern: {exc}") from exc
        metric = PatternMatchMetric(pattern=pattern, threshold=1.0)
        metric_class = "PatternMatchMetric"
    else:
        raise ValueError("metric must be exact_match or pattern_match")

    test_case = LLMTestCase(**case_kwargs)
    _measure(metric, test_case)

    if metric.score is None:
        raise RuntimeError("deepeval returned no score")

    threshold = 1.0 if metric.threshold is None else float(metric.threshold)
    score = float(metric.score)
    success = bool(metric.success)
    reason = metric.reason or ""

    return {
        "metricName": str(metric.__name__),
        "metricClass": metric_class,
        "score": score,
        "threshold": threshold,
        "success": success,
        "reason": reason,
        "deepevalVersion": DEEPEVAL_VERSION,
        "retrievalContextAttached": bool(retrieval_context),
    }


def _required_text(payload: dict[str, Any], key: str) -> str:
    value = payload.get(key)
    if not isinstance(value, str):
        raise ValueError(f"{key} is required")
    return value


def _retrieval_context(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        text = value.strip()
        return [text] if text else []
    if isinstance(value, list):
        chunks: list[str] = []
        for item in value:
            if not isinstance(item, str):
                raise ValueError("retrievalContext items must be strings")
            text = item.strip()
            if text:
                chunks.append(text)
        return chunks
    raise ValueError("retrievalContext must be a string or a list of strings")


def _measure(metric: Any, test_case: LLMTestCase) -> None:
    parameters = inspect.signature(metric.measure).parameters
    kwargs: dict[str, Any] = {}
    if "_show_indicator" in parameters:
        kwargs["_show_indicator"] = False
    metric.measure(test_case, **kwargs)
