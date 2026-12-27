#!/usr/bin/env python3







"""







Servidor seguro para Doctor Place con soporte SSE (Server-Sent Events)







para auto-refresco nativo de la interfaz.







"""















import json







import time







from http.server import HTTPServer, BaseHTTPRequestHandler















class SecureRequestHandler(BaseHTTPRequestHandler):







    def do_GET(self):
        if self.path.startswith("/api/evolution/qa-recent"):
            from urllib.parse import urlparse, parse_qs
            qs = parse_qs(urlparse(self.path).query)
            limit = int(qs.get("limit", [10])[0])
            items = evolution.list_hybrid_recent(limit=limit)
            body = json.dumps({"hybrid": True, "items": items}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return








        if self.path == '/':







            self.send_response(200)







            self.send_header('Content-type', 'text/html')







            self.end_headers()







            html = '''







<!DOCTYPE html>







<html>







<head>







    <title>Doctor Place - Seguro</title>







</head>







<body>







    <h1>Doctor Place - Servidor Seguro</h1>







    <p>Servidor en ejecución</p>







    







    <script>







        // Conexión SSE para auto-refresco







        const eventSource = new EventSource('/stream');







        







        eventSource.onmessage = function(event) {







            console.log('Evento recibido:', event.data);







        };







        







        eventSource.onerror = function(err) {







            console.error('SSE Error:', err);







        };







    </script>







</body>







</html>







            '''







            self.wfile.write(html.encode())







        elif self.path == '/api/status':







            self.send_response(200)







            self.send_header('Content-type', 'application/json')







            self.end_headers()







            status_data = {







                'status': 'running',







                'timestamp': time.time(),







                'version': '1.0.0'







            }







            self.wfile.write(json.dumps(status_data).encode())







        elif self.path == '/api/integration':







            self.send_response(200)







            self.send_header('Content-type', 'application/json')







            self.end_headers()







            integration_data = {







                'status': 'ok',







                'timestamp': time.time(),







                'validator': 'IntegrationValidator',







                'version': '1.0.0'







            }







            self.wfile.write(json.dumps(integration_data).encode())







        elif self.path == '/api/language':







            self.send_response(200)







            self.send_header('Content-type', 'application/json')







            self.end_headers()







            







            try:







                import locale







                system_lang = locale.getdefaultlocale()[0] or 'en'







                language_data = {







                    'detected_language': system_lang,







                    'timestamp': time.time(),







                    'status': 'detected'







                }







            except Exception as e:







                language_data = {







                    'detected_language': 'en',







                    'timestamp': time.time(),







                    'status': 'error',







                    'error': str(e)







                }







            







            self.wfile.write(json.dumps(language_data).encode())







        elif self.path == '/stream':







            self.send_response(200)







            self.send_header('Content-type', 'text/event-stream')







            self.send_header('Cache-Control', 'no-cache')







            self.send_header('Connection', 'keep-alive')







            self.send_header('Access-Control-Allow-Origin', '*')







            self.end_headers()







            







            self.wfile.write(f'data: {json.dumps({"status": "connected", "timestamp": time.time(), "type": "initial"})}\n\n'.encode())







            self.wfile.flush()







            







            try:







                while True:



                    if getattr(self, '_stop', False): break







                    time.sleep(30)  # Enviar cada 30 segundos







                    event_data = {







                        "status": "connected",







                        "timestamp": time.time(),







                        "type": "heartbeat",







                        "server_info": {







                            "version": "1.0.0",







                            "uptime": time.time()







                        }







                    }







                    self.wfile.write(f'data: {json.dumps(event_data)}\n\n'.encode())







                    self.wfile.flush()







            except Exception as e:







                print(f"Error en stream: {e}")







        elif self.path == '/_reactor_pulse':







            try:







                result = pygc_reactor.pulse_reactor()







                self.send_response(200)







                self.send_header('Content-type', 'application/json')







                self.end_headers()







                self.wfile.write(json.dumps(result).encode())







            except Exception as e:







                self.send_response(500)







                self.send_header('Content-type', 'application/json')







                self.end_headers()







                error_data = {







                    'status': 'error',







                    'message': str(e),







                    'timestamp': time.time()







                }







                self.wfile.write(json.dumps(error_data).encode())







        else:







            self.send_response(404)







            self.end_headers()
















    def _send_json(self, status: int, data: dict):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length).decode("utf-8") if length else "{}"
        try:
            data = json.loads(raw) if raw else {}
        except Exception:
            return self._send_json(400, {"error": "invalid_json"})

        if data.get("root_only") is False or (self.path.startswith("/api/evolution/") and "root_only" in data and not data.get("root_only")):
            return self._send_json(403, {"error": "root_only=true requerido"})

        if self.path == "/api/evolution/qa-root":
            if data.get("apply_local"):
                return self._send_json(403, {"error": "no aplica aprendizaje"})
            if not data.get("root_only"):
                return self._send_json(403, {"error": "root_only=true requerido"})
            if data.get("hybrid"):
                res = evolution.generate_hybrid_batch(
                    count=data.get("count", 2),
                    seed_start=data.get("seed_start"),
                    max_attempts=data.get("max_attempts"),
                    recent_max_records=data.get("recent_max_records", 10),
                )
                return self._send_json(201, res)
            res = evolution.generate_root_only_batch(
                count=data.get("count", 2),
                seed_start=data.get("seed_start"),
                max_attempts=data.get("max_attempts"),
            )
            return self._send_json(201, res)

        if self.path == "/api/evolution/qa-root/verify":
            if not data.get("root_only"):
                return self._send_json(403, {"error": "root_only=true requerido"})
            res = evolution.verify_root_only_batch(data.get("id", ""))
            return self._send_json(200, res)

        if self.path == "/api/evolution/qa-root/regenerate":
            if not data.get("root_only"):
                return self._send_json(403, {"error": "root_only=true requerido"})
            res = evolution.regenerate_hybrid_batch(
                data.get("batch_id") or data.get("id", ""),
                seed=data.get("seed"),
                limit=data.get("limit", 100),
            )
            if isinstance(res, dict):
                res.setdefault("hybrid", True)
            return self._send_json(200, res)

        return self._send_json(404, {"error": "not_found"})


def start_server():







    """Iniciar el servidor seguro"""







    server = HTTPServer(('localhost', 8000), SecureRequestHandler)







    







    print("Servidor seguro iniciado en http://localhost:8000")







    print("Presiona Ctrl+C para detener")







    







    try:







        server.serve_forever()







    except KeyboardInterrupt:







        print("\nServidor detenido")















if __name__ == '__main__':







    start_server()
import http.server as _hs
ThreadingHTTPServer = _hs.ThreadingHTTPServer

Handler = SecureRequestHandler

from engine import safe_evolution as _ev
evolution = _ev
