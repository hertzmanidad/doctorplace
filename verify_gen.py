#!/usr/bin/env python3
"""
Verificación de generación para Doctor Place
"""

import hashlib
import json
import time
from datetime import datetime

class GenerationVerifier:
    def __init__(self):
        self.verification_log = []
        
    def verify_generation(self, data, expected_hash=None):
        """
        Verificar la generación de contenido criptográficamente seguro
        """
        try:
            # Verificación de integridad del contenido
            if not isinstance(data, dict):
                return False
                
            # Calcular hash del contenido
            data_str = json.dumps(data, sort_keys=True)
            calculated_hash = hashlib.sha256(data_str.encode()).hexdigest()
            
            # Si se proporciona un hash esperado, verificar coincidencia
            if expected_hash:
                is_valid = calculated_hash == expected_hash
            else:
                is_valid = True  # Solo validación de formato si no hay hash esperado
                
            # Registrar verificación
            verification_record = {
                'timestamp': datetime.now().isoformat(),
                'valid': is_valid,
                'hash': calculated_hash,
                'data': data
            }
            
            self.verification_log.append(verification_record)
            
            return is_valid
            
        except Exception as e:
            print(f"Error en verificación de generación: {e}")
            return False
            
    def get_verification_report(self):
        """
        Obtener informe de verificación
        """
        return {
            'total_verifications': len(self.verification_log),
            'last_verification': self.verification_log[-1] if self.verification_log else None,
            'timestamp': time.time()
        }

def main():
    """Función principal para prueba"""
    verifier = GenerationVerifier()
    
    # Ejemplo de datos a verificar
    test_data = {
        'content': 'Test generation verification',
        'type': 'document',
        'created_at': time.time()
    }
    
    is_valid = verifier.verify_generation(test_data)
    report = verifier.get_verification_report()
    
    print(f"Verificación exitosa: {is_valid}")
    print(f"Informe: {report}")

if __name__ == '__main__':
    main()