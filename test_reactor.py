#!/usr/bin/env python3
"""Test script for pygc_reactor"""

import sys
import os

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    import PYGC_reactor
    print("✓ Module imported successfully")
    
    # Test basic functionality
    reactor = pygc_reactor.reactor
    print("✓ Reactor instance created")
    
    status = reactor.get_reactor_status()
    print("✓ Status retrieved:", status['status'])
    
    modes = reactor.get_soroban_modes()
    print("✓ Soroban modes retrieved:", len(modes['modes']), "modes found")
    
    # Test activation
    result = reactor.activate_mode('soul_mode')
    print("✓ Mode activated:", result['mode'])
    
    # Test pulse
    pulse_result = reactor.pulse_reactor()
    print("✓ Pulse performed:", pulse_result['status'])
    
    print("All tests passed!")
    
except Exception as e:
    print("Error:", str(e))
    import traceback
    traceback.print_exc()