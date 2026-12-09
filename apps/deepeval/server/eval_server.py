"""
[INPUT]: 依赖 eval_core 的 health、evaluate；依赖标准库 http.server
[OUTPUT]: 提供 GET /api/health 与 POST /api/evaluate
[POS]: sidecar 的 HTTP 边界。scripts/dev.ts 启动它，Vite 把 /api 反代过来。
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
"""

from __future__ import annotations

import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import eval_core


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self) -> None:
        if self.path.split("?", 1)[0] != "/api/health":
            self._send(404, {"error": "not found"})
            return
        self._send(200, eval_core.health())

    def do_POST(self) -> None:
        if self.path.split("?", 1)[0] != "/api/evaluate":
            self._send(404, {"error": "not found"})
            return
        try:
            payload = self._read_json()
            result = eval_core.evaluate(payload)
        except ValueError as exc:
            self._send(400, {"error": str(exc)})
            return
        except Exception as exc:
            self._send(500, {"error": str(exc)})
            return
        self._send(200, result)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b""
        try:
            payload = json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError as exc:
            raise ValueError("invalid json") from exc
        if not isinstance(payload, dict):
            raise ValueError("body must be an object")
        return payload

    def _send(self, status: int, body: dict) -> None:
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt: str, *args) -> None:
        print(f"[deepeval] {self.address_string()} {fmt % args}", flush=True)


def main() -> None:
    host = os.environ.get("EVAL_HOST", "127.0.0.1")
    port = int(os.environ.get("EVAL_PORT", "8765"))
    server = ThreadingHTTPServer((host, port), Handler)
    print(f"deepeval sidecar on http://{host}:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
