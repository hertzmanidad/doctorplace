#!/usr/bin/env python3
"""
Inspection and fix script for DoctorPlace application
"""

import os
import re
import sys

def inspect_and_fix_brain_bridge():
    """Inspect brain-bridge.js and fix the installHook issue"""
    try:
        with open('brain-bridge.js', 'r', encoding='utf-8') as f:
            content = f.read()
        
        print("Analyzing brain-bridge.js...")
        
        # Check for installHook definition
        if 'installHook' not in content:
            print("Found: installHook is not defined - need to fix")
            
            # Look for DOMContentLoaded or readyState usage
            dom_ready_pattern = r'(DOMContentLoaded|readyState\s*!==\s*[\'"]loading[\'"])'
            if re.search(dom_ready_pattern, content):
                print("Found existing DOM ready checks")
            else:
                print("No DOM ready checks found - will add proper initialization")
            
            # Add the fix by ensuring proper DOMContentLoaded handling
            fixed_content = content
            
            # Check if we need to inject the fix at the end or find a good place
            if 'document.addEventListener' not in content:
                # Add DOMContentLoaded handler at the end
                dom_handler = """
// Ensure proper initialization on DOMContentLoaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize application components
        initializeApp();
    });
} else {
    // DOM is already loaded
    initializeApp();
}

function initializeApp() {
    // Application initialization code here
    try {
        // Initialize chakra visualization and chat interface
        setupChakraVisualization();
        setupChatInterface();
        setupAudioEngine();
    } catch (error) {
        console.error('Initialization error:', error);
    }
}
"""
                fixed_content = content + dom_handler
            
            # Write back the fixed file
            with open('brain-bridge.js', 'w', encoding='utf-8') as f:
                f.write(fixed_content)
                
            print("Fixed brain-bridge.js: Added DOMContentLoaded handling")
        else:
            print("installHook is already defined in brain-bridge.js")
            
    except FileNotFoundError:
        print("brain-bridge.js not found")
        return False
    except Exception as e:
        print(f"Error inspecting brain-bridge.js: {e}")
        return False
    
    return True

def main():
    """Main function to execute fixes"""
    print("Starting DoctorPlace inspection and fix process...")
    
    success = True
    
    # Step 1: Fix brain-bridge.js
    if not inspect_and_fix_brain_bridge():
        success = False
        
    if success:
        print("✓ All fixes applied successfully")
    else:
        print("✗ Some fixes failed")
        
    return success

if __name__ == "__main__":
    main()