#!/usr/bin/env python3
"""Simple inspection script"""

import os

def check_files():
    """Check what files exist"""
    print("Checking for required files...")
    
    files = ['brain-bridge.js', 'index.html']
    found = []
    
    for f in files:
        if os.path.exists(f):
            print(f"✓ Found: {f}")
            found.append(f)
        else:
            print(f"✗ Missing: {f}")
    
    return found

def main():
    print("Simple DoctorPlace inspection")
    check_files()

if __name__ == "__main__":
    main()