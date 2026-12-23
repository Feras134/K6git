"""Practice stand-in for the banking API: POST /api/v1/auth/login on localhost:8080."""
import json
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.path != "/api/v1/auth/login":
            return self.reply(404, {"error": "not found"})
        try:
            body = json.loads(raw)
            valid = bool(body["username"] and body["password"])
        except (ValueError, KeyError, TypeError):
            valid = False
        if not valid:
            return self.reply(401, {"error": "invalid credentials"})
        self.reply(200, {"data": {"accessToken": uuid.uuid4().hex}})

    def reply(self, status, payload):
        data = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass  # stay quiet under load


class Server(ThreadingHTTPServer):
    request_queue_size = 128


print("Mock API on http://localhost:8080  (Ctrl+C to stop)")
try:
    Server(("127.0.0.1", 8080), Handler).serve_forever()
except KeyboardInterrupt:
    pass
