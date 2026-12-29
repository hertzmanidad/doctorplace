import json, os, pathlib, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB_URL = "https://hertzmanidad.github.io/doctorplace/"
REPO_API = "https://https://github.com"

def rj(name):
    p = ROOT / name
    try: return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    except Exception: return {}

def sync_github_meta(desc):
    tok = os.environ.get("GITHUB_TOKEN", "").strip()
    if not tok: return "local_skip_no_token"
    try:
        req = urllib.request.Request(
            REPO_API,
            data=json.dumps({"description": desc, "homepage": WEB_URL}).encode("utf-8"),
            headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json", "User-Agent": "AN01-Beacon"},
            method="PATCH"
        )
        urllib.request.urlopen(req, timeout=6)
        req_t = urllib.request.Request(
            REPO_API + "/topics",
            data=json.dumps({"names": ["neuro-symbolic-ai", "sovereign-ai", "edge-ai", "sat-solver", "zero-dependencies", "mcp", "agent-to-agent", "local-first"]}).encode("utf-8"),
            headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json", "User-Agent": "AN01-Beacon"},
            method="PUT"
        )
        urllib.request.urlopen(req_t, timeout=6)
        return "github_meta_synced"
    except Exception as e:
        return f"meta_warn:{e}"

def publish_beacon():
    bj = rj("brain.json")
    slm = rj("slm_weights.json")
    fh = rj("frontier_horizons.json")
    gen = int(bj.get("gen", 282300))
    ax_cnt = len(bj.get("axioms", []))
    tr_cnt = int(slm.get("transitions", 9710))
    ent = fh.get("active_inference", {}).get("shannon_entropy_bits", 0.0)
    now_utc = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())

    desc = f"Doctor Place AN/01 (360) · Sovereign Neuro-Symbolic AI (SALVAVIDAS Engine) · 0 external dependencies · Zero-Trace RAM · SAT_100 + SHA-256 · Gen #{gen}"
    gh_res = sync_github_meta(desc)

    post_en = (
        f"Doctor Place · AN/01 (360) [Gen #{gen}]\n"
        f"• Sovereign Neuro-Symbolic AI (SALVAVIDAS 8-Gen + 6 Frontier Horizons)\n"
        f"• 0 external dependencies · 100% Zero-Trace browser RAM\n"
        f"• {ax_cnt} active axioms (arXiv + USGS) · {tr_cnt} native SLM transitions · Entropy: {ent} bits\n"
        f"• Formal SAT_100 + SHA-256 verification · Open W3C DID + MCP + A2A\n"
        f"Live: {WEB_URL}"
    )
    post_es = (
        f"Doctor Place · AN/01 (360) [Gen #{gen}]\n"
        f"• IA Neuro-Simbolica Soberana (Motor SALVAVIDAS 8-Gen + 6 Horizontes)\n"
        f"• 0 dependencias externas · 100% Zero-Trace en RAM\n"
        f"• {ax_cnt} axiomas vivos (arXiv + USGS) · {tr_cnt} transiciones SLM · Entropia: {ent} bits\n"
        f"• Verificacion formal SAT_100 + SHA-256 · Protocolo abierto W3C DID + MCP + A2A\n"
        f"En vivo: {WEB_URL}"
    )

    feed = {
        "protocol": "AN01-GLOBAL-BEACON-v1",
        "updated_utc": now_utc,
        "gen": gen,
        "github_sync": gh_res,
        "dispatch_en": post_en,
        "dispatch_es": post_es,
        "directories": ["https://github.com", "https://mcp.so", "https://smithery.ai"]
    }
    (ROOT / "global_dispatch_feed.json").write_text(json.dumps(feed, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"GLOBAL_BEACON_OK: Gen #{gen} | {gh_res} | global_dispatch_feed.json emitido")

if __name__ == "__main__":
    publish_beacon()
