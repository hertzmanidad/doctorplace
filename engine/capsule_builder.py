import os, glob, json

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
html = open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8").read()
brain = open(os.path.join(ROOT, "brain.json"), "r", encoding="utf-8").read()

seed_tag = f"<script>window.__AN01_EMBEDDED_BRAIN = {brain};</script>"
html = html.replace("</head>", seed_tag + "\n</head>")

for js_path in sorted(glob.glob(os.path.join(ROOT, "*.js"))):
    name = os.path.basename(js_path)
    if name == "sw.js":
        continue
    js_code = open(js_path, "r", encoding="utf-8").read().replace("</script>", "<\\/script>")
    html = html.replace(f'<script src="{name}"></script>', f"<script>{js_code}</script>")

out_path = os.path.join(ROOT, "salvavidas_capsule.html")
open(out_path, "w", encoding="utf-8").write(html)
print(f"CAPSULE_BUILT_OK: {os.path.basename(out_path)} ({os.path.getsize(out_path)} bytes)")