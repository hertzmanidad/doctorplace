import subprocess
import sys

try:
    result = subprocess.run([sys.executable, "oracle.py"], 
                          cwd="C:\\Users\\jose_\\Documents\\Francisco Asolf\\doctorplace",
                          capture_output=True, text=True, timeout=30)
    print("Return code:", result.returncode)
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
except Exception as e:
    print("Error:", str(e))