import os

file_path = r"C:\Users\jose_\Documents\Francisco Asolf\doctorplace\oracle.py"
if os.path.exists(file_path):
    print("File exists")
    try:
        with open(file_path, 'rb') as f:
            content = f.read()
            print(f"File size: {len(content)} bytes")
            print("First 100 bytes (hex):", content[:100].hex())
            try:
                decoded = content.decode('utf-8')
                print("UTF-8 decode successful")
                print("First 200 chars:", repr(decoded[:200]))
            except UnicodeDecodeError as e:
                print(f"UTF-8 decode failed: {e}")
    except Exception as e:
        print(f"Error reading file: {e}")
else:
    print("File does not exist")