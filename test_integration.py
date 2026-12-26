#!/usr/bin/env python3
"""
Prueba de integración completa para Doctor Place
"""

import subprocess
import time
import requests
import json

def test_server_running():
    """Verificar que el servidor está corriendo"""
    try:
        response = requests.get('http://localhost:8000/api/status', timeout=5)
        return response.status_code == 200
    except:
        return False

def test_sse_connection():
    """Verificar conexión SSE"""
    try:
        response = requests.get('http://localhost:8000/stream', timeout=5)
        return response.status_code == 200
    except:
        return False

def test_integration_endpoint():
    """Verificar endpoint de integración"""
    try:
        response = requests.get('http://localhost:8000/api/integration', timeout=5)
        return response.status_code == 200
    except:
        return False

def test_verification_endpoint():
    """Verificar endpoint de verificación"""
    try:
        response = requests.get('http://localhost:8000/api/verification', timeout=5)
        return response.status_code == 200
    except:
        return False

def main():
    """Función principal de prueba"""
    print("=== Prueba de Integración Doctor Place ===")
    
    # Verificar que el servidor está corriendo
    print("\n1. Verificando servidor...")
    if test_server_running():
        print("✓ Servidor en ejecución")
    else:
        print("✗ Servidor no responde")
        return
    
    # Verificar endpoints SSE
    print("\n2. Verificando conexión SSE...")
    if test_sse_connection():
        print("✓ Conexión SSE establecida")
    else:
        print("✗ Error en conexión SSE")
    
    # Verificar endpoint de integración
    print("\n3. Verificando endpoint de integración...")
    if test_integration_endpoint():
        print("✓ Endpoint de integración funcional")
    else:
        print("✗ Error en endpoint de integración")
    
    # Verificar endpoint de verificación
    print("\n4. Verificando endpoint de verificación...")
    if test_verification_endpoint():
        print("✓ Endpoint de verificación funcional")
    else:
        print("✗ Error en endpoint de verificación")
    
    print("\n=== Prueba completada ===")

if __name__ == '__main__':
    main()