#!/usr/bin/env python3
"""
Immortal Capsule for DoctorPlace System
Handles export/restore functionality with cryptographic sovereignty
"""

import hashlib
import json
import os
import base64
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.backends import default_backend

class ImmortalCapsule:
    def __init__(self):
        self.capsule_data = {}
        self.private_key = None
        self.public_key = None
        
    def generate_keys(self):
        """Generate RSA key pair for cryptographic sovereignty"""
        self.private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048,
            backend=default_backend()
        )
        self.public_key = self.private_key.public_key()
        
    def export_capsule(self, data):
        """Export data to capsule with cryptographic signature"""
        # Create capsule content
        self.capsule_data = {
            'data': data,
            'timestamp': os.environ.get('CURRENT_TIMESTAMP', ''),
            'version': '1.0'
        }
        
        # Serialize and sign the capsule
        serialized_data = json.dumps(self.capsule_data, separators=(',', ':'))
        
        # Generate keys if they don't exist
        if not self.private_key:
            self.generate_keys()
            
        signature = self.sign_data(serialized_data)
        
        # Return capsule with signature
        return {
            'capsule': base64.b64encode(serialized_data.encode()).decode(),
            'signature': base64.b64encode(signature).decode(),
            'public_key': self.serialize_public_key()
        }
        
    def restore_capsule(self, capsule_data, signature, public_key_b64):
        """Restore data from capsule with verification"""
        # Deserialize public key
        public_key = self.deserialize_public_key(public_key_b64)
        
        # Verify signature
        serialized_data = base64.b64decode(capsule_data).decode()
        signature_bytes = base64.b64decode(signature)
        
        if not self.verify_signature(serialized_data, signature_bytes, public_key):
            raise ValueError("Capsule signature verification failed")
            
        # Deserialize capsule data
        self.capsule_data = json.loads(serialized_data)
        return self.capsule_data['data']
        
    def sign_data(self, data):
        """Sign data with private key"""
        if not self.private_key:
            raise ValueError("No private key available for signing")
            
        signature = self.private_key.sign(
            data.encode(),
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH
            ),
            hashes.SHA256()
        )
        return signature
        
    def verify_signature(self, data, signature, public_key):
        """Verify signature with public key"""
        try:
            public_key.verify(
                signature,
                data.encode(),
                padding.PSS(
                    mgf=padding.MGF1(hashes.SHA256()),
                    salt_length=padding.PSS.MAX_LENGTH
                ),
                hashes.SHA256()
            )
            return True
        except Exception:
            return False
            
    def serialize_public_key(self):
        """Serialize public key to PEM format"""
        if not self.public_key:
            raise ValueError("No public key available")
            
        pem = self.public_key.public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo
        )
        return pem.decode()
        
    def deserialize_public_key(self, pem_data):
        """Deserialize public key from PEM format"""
        pem_bytes = pem_data.encode()
        public_key = serialization.load_pem_public_key(
            pem_bytes,
            backend=default_backend()
        )
        return public_key
        
    def get_soul_id(self):
        """Generate unique soul identifier"""
        if not self.public_key:
            self.generate_keys()
            
        # Create hash of public key for soul ID
        public_bytes = self.serialize_public_key().encode()
        soul_hash = hashlib.sha256(public_bytes).hexdigest()
        return f"soul_{soul_hash[:16]}"

# Singleton instance for the system
capsule_instance = ImmortalCapsule()

def export_capsule(data):
    """Export data to capsule"""
    return capsule_instance.export_capsule(data)

def restore_capsule(capsule_data, signature, public_key_b64):
    """Restore data from capsule"""
    return capsule_instance.restore_capsule(capsule_data, signature, public_key_b64)

def get_soul_id():
    """Get unique soul identifier"""
    return capsule_instance.get_soul_id()

def generate_keys():
    """Generate new key pair"""
    capsule_instance.generate_keys()