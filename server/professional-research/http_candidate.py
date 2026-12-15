"""Candidate HTTP transport for the NALIA research Receiver.

Not mounted by the deployed prelaunch service. No enrollment opens merely
by importing this module. The caller must supply a Receiver constructed from
the independently verified approval manifest and a canonical HTTPS origin.
"""
import json
import re
from urllib.parse import urlsplit
from prelaunch import application as closed_application

MAX_BODY = 16384
DOMAINS = frozenset(("AMG", "AML", "AMF", "BFKT"))
TOKEN = re.compile(r"[A-Za-z0-9_-]{32,128}")

def build_application(receiver=None, origin=None):
    if receiver is None:
        return closed_application
    u = urlsplit(origin or "")
    if u.scheme != "https" or not u.hostname or u.username or u.password or u.path or u.query or u.fragment:
        raise ValueError("A canonical HTTPS origin is required")

    def app(env, start_response):
        path = env.get("PATH_INFO", "")
        if path not in ("/research/api/join", "/research/api/submit"):
            return closed_application(env, start_response)

        def reply(status, obj):
            raw = json.dumps(obj, separators=(",", ":")).encode()
            start_response(status, [("Content-Type", "application/json"),
                ("Content-Length", str(len(raw))), ("Cache-Control", "no-store"),
                ("X-Content-Type-Options", "nosniff"), ("Referrer-Policy", "no-referrer")])
            return [raw]

        if env.get("REQUEST_METHOD") != "POST":
            return reply("405 Method Not Allowed", {"accepted": False})
        if env.get("HTTP_ORIGIN") != origin:
            return reply("403 Forbidden", {"accepted": False})
        if env.get("CONTENT_TYPE", "").split(";")[0].strip().lower() != "application/json":
            return reply("415 Unsupported Media Type", {"accepted": False})
        try:
            n = int(env.get("CONTENT_LENGTH") or "0")
        except ValueError:
            return reply("400 Bad Request", {"accepted": False})
        if not 0 < n <= MAX_BODY:
            return reply("413 Content Too Large", {"accepted": False})
        try:
            raw = env["wsgi.input"].read(n)
            if len(raw) != n:
                raise ValueError("Truncated request")
            p = json.loads(raw)
            if not isinstance(p, dict):
                raise ValueError("Invalid request")
            domain = p.get("domain")
            if not isinstance(domain, str) or domain not in DOMAINS:
                raise ValueError("Invalid domain")
            if path.endswith("/join"):
                if set(p) != {"domain", "capability", "consent_version"}:
                    raise ValueError("Invalid request")
                result = receiver.join(domain, p["capability"], p["consent_version"])
            else:
                auth = env.get("HTTP_AUTHORIZATION", "")
                if not auth.startswith("Bearer ") or not TOKEN.fullmatch(auth[7:]):
                    return reply("401 Unauthorized", {"accepted": False})
                if set(p) != {"domain", "payload"}:
                    raise ValueError("Invalid request")
                result = receiver.submit(domain, auth[7:], p["payload"])
        except (ValueError, KeyError, TypeError, UnicodeError):
            return reply("400 Bad Request", {"accepted": False})
        except Exception:
            # No exception details, credentials or participant payload in HTTP.
            return reply("503 Service Unavailable", {"accepted": False})
        return reply("200 OK", result)

    return app
