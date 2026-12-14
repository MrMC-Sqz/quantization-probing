import hashlib
import json
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock

log = Path(sys.argv[1])
port, target, seed, cap = map(int, sys.argv[2:6])
lock = Lock()

class Proxy(BaseHTTPRequestHandler):
    def forward(self):
        body = self.rfile.read(int(self.headers['Content-Length'])) if self.command == 'POST' else None
        is_chat = body and self.path.endswith('/chat/completions')
        if is_chat:
            data = json.loads(body)
            if (data.get('temperature'), data.get('top_p'), data.get('max_tokens')) != (1, 1, cap):
                self.send_error(400, "Sampling configuration mismatch")
                return
            if data.get('seed', seed) != seed:
                self.send_error(400, "Request seed mismatch")
                return
            data['seed'] = seed
            body = json.dumps(data).encode()
        request = urllib.request.Request(f'http://127.0.0.1:{target}'+self.path, body,
                                         {'Content-Type':'application/json'})
        try:
            with urllib.request.urlopen(request, timeout=86400) as response:
                status, payload = response.status, response.read()
        except urllib.error.HTTPError as error:
            status, payload = error.code, error.read()
        except OSError as error:
            status, payload = 502, json.dumps({'error':str(error)}).encode()
        if is_chat:
            try:
                record = json.loads(payload)
            except ValueError:
                record = {}
            choice = (record.get('choices') or [{}])[0]
            digest = hashlib.sha256(json.dumps(data['messages'],sort_keys=True).encode()).hexdigest()
            row = {k:data[k] for k in ('max_tokens','seed','temperature','top_p')}
            row.update(prompt_sha256=digest,status=status,usage=record.get('usage'),finish_reason=choice.get('finish_reason'))
            with lock, log.open('a') as out:
                out.write(json.dumps(row)+'\n')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
    do_POST = do_GET = forward

with ThreadingHTTPServer(('127.0.0.1',port), Proxy) as server:
    if len(sys.argv) == 7:
        Path(sys.argv[6]).write_text(str(server.server_port))
    server.serve_forever()
