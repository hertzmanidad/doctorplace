#!/usr/bin/env python3
"""
Servidor seguro para Doctor Place con soporte SSE (Server-Sent Events)
para auto-refresco nativo de la interfaz.
"""

import json
import time
import threading
from http.server import HTTPServer, BaseHTTPRequestHandler

class SecureRequestHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/':
            # Servir página principal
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
            # Servir estado del servidor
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
            # Endpoint para validación de integración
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
            # Endpoint para detección de idioma
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            # Detectar idioma del sistema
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
            # Servir eventos SSE
            self.send_response(200)
            self.send_header('Content-type', 'text/event-stream')
            self.send_header('Cache-Control', 'no-cache')
            self.send_header('Connection', 'keep-alive')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            # Enviar evento inicial
            self.wfile.write(f'data: {json.dumps({"status": "connected", "timestamp": time.time(), "type": "initial"})}\n\n'.encode())
            self.wfile.flush()
            
            # Mantener conexión y enviar eventos periódicos
            try:
                while True:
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
            # Endpoint para reactor pulse (reutilizando el archivo pygc_reactor.py)
            try:
                import PYGC_reactor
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