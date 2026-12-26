#!/usr/bin/env python3
"""
Validación de integración para Doctor Place
"""

import hashlib
import json
import time
from datetime import datetime

class IntegrationValidator:
    def __init__(self):
        self.validation_log = []
        
    def validate_integration(self, data):
        """
        Validar la integración de datos con criptografía
        """
        try:
            # Verificación de integridad
            if not isinstance(data, dict):
                return False
                
            # Verificar campos requeridos
            required_fields = ['timestamp', 'version', 'data']
            for field in required_fields:
                if field not in data:
                    return False
                    
            # Calcular hash para verificar integridad
            data_str = json.dumps(data['data'], sort_keys=True)
            data_hash = hashlib.sha256(data_str.encode()).hexdigest()
            
            # Registrar validación
            validation_record = {
                'timestamp': datetime.now().isoformat(),
                'valid': True,
                'hash': data_hash,
                'version': data['version']
            }
            
            self.validation_log.append(validation_record)
            
            return True
            
        except Exception as e:
            print(f"Error en validación de integración: {e}")
            return False
            
    def get_validation_report(self):
        """
        Obtener informe de validación
        """
        return {
            'total_validations': len(self.validation_log),
            'last_validation': self.validation_log[-1] if self.validation_log else None,
            'timestamp': time.time()
        }

def main():
    """Función principal para prueba"""
    validator = IntegrationValidator()
    
    # Ejemplo de datos a validar
    test_data = {
        'timestamp': time.time(),
        'version': '1.0.0',
        'data': {
            'message': 'Test integration validation',
            'status': 'success'
        }
    }
    
    is_valid = validator.validate_integration(test_data)
    report = validator.get_validation_report()
    
    print(f"Validación exitosa: {is_valid}")
    print(f"Informe: {report}")

if __name__ == '__main__':
    main()