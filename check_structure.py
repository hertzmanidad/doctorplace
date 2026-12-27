#!/usr/bin/env python3
"""
Script to check project structure and dependencies
"""

import os

def check_project_structure():
    """Check what directories and files exist in the project"""
    print("Checking project structure...")
    
    directories = ['engine', 'tests']
    for directory in directories:
        if os.path.exists(directory):
            print(f"✓ {directory} directory exists")
            try:
                contents = os.listdir(directory)
                print(f"  Contents: {contents}")
            except Exception as e:
                print(f"  Error reading contents: {e}")
        else:
            print(f"✗ {directory} directory does not exist")

    files = ['brain-bridge.js', 'index.html']
    for file in files:
        if os.path.exists(file):
            print(f"✓ {file} exists")
        else:
            print(f"✗ {file} does not exist")

if __name__ == "__main__":
    check_project_structure()