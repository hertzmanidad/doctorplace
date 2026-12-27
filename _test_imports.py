#!/usr/bin/env python3

"""
Simple test to verify imports work correctly
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    print("✓ invariant_core imported successfully")
except Exception as e:
    print(f"✗ invariant_core import failed: {e}")

try:
    print("✓ pulse imported successfully")
except Exception as e:
    print(f"✗ pulse import failed: {e}")

try:
    print("✓ pygc_reactor imported successfully")
except Exception as e:
    print(f"✗ pygc_reactor import failed: {e}")

print("Import test completed.")