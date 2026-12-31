"""
Lightweight baseline security utilities for GradPilot:
- Standard HTTP security headers middleware
- Simple in-memory sliding-window IP rate limiter (zero external dependencies)
"""

from __future__ import annotations

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request
from starlette.middleware.base import BaseHTTPMiddleware


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response


class InMemoryRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def _client_key(self, request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    def check(self, request: Request) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        if len(self._hits) > 2000:
            stale_keys = [k for k, q in self._hits.items() if not q or q[-1] < cutoff]
            for k in stale_keys:
                self._hits.pop(k, None)

        key = self._client_key(request)
        bucket = self._hits[key]

        while bucket and bucket[0] < cutoff:
            bucket.popleft()

        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a minute and try again.",
            )
        bucket.append(now)


xray_upload_limiter = InMemoryRateLimiter(max_requests=10, window_seconds=60)
write_endpoint_limiter = InMemoryRateLimiter(max_requests=40, window_seconds=60)
