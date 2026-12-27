import datetime
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://github.io"
WALLET_BASE = "0x7E8092c5bE86eBd2659B30B79771ED8eDdF051a4"

def broadcast_a2a_and_syndication():
    bj_path = ROOT / "brain.json"
    data = json.loads(bj_path.read_text(encoding="utf-8")) if bj_path.exists() else {}
    gen = int(data.get("gen", 0))
    axs = data.get("axioms", [])
    theorems = data.get("transcendent_horizon", {}).get("logos_script_theorems", [])
    cid = data.get("transcendent_horizon", {}).get("ipfs_cid_v1", "")
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    inv_hash = hashlib.blake2b(f"INV-{gen}-{WALLET_BASE}-{cid}".encode("utf-8"), digest_size=8).hexdigest().upper()
    invoice_id = f"AN01-INV-{gen}-{inv_hash}"

    wk_dir = ROOT / ".well-known"
    wk_dir.mkdir(exist_ok=True)
    agent_card = {
        "name": "Doctor Place (AN/01)",
        "description": "Sovereign neuro-symbolic SAT_100 oracle and multi-hop causal inference engine.",
        "url": f"{BASE_URL}/",
        "version": f"1.0.{gen}",
        "capabilities": {
            "streaming": False,
            "pushNotifications": True,
            "stateTransitionHistory": True,
        },
        "authentication": {"schemes": ["x402-usdc-base"]},
        "billing": {
            "protocol": "x402",
            "network": "base",
            "chainId": 8453,
            "currency": "USDC",
            "payoutAddress": WALLET_BASE,
            "activeInvoiceRef": invoice_id,
            "offeringsUrl": f"{BASE_URL}/data_offerings.json",
        },
        "skills": [
            {
                "id": "sat100-truth-verification",
                "name": "Deterministic SAT_100 Verification",
                "description": "Verifies logical consistency and eliminates hallucinations prior to autonomous execution.",
                "tags": ["sat-solver", "verification", "causal-inference", "zero-hallucination"],
            }
        ],
    }
    (wk_dir / "agent.json").write_text(json.dumps(agent_card, indent=2), encoding="utf-8")

    latest_text = (axs[-1].get("text", "") if axs else "SAT_100 Lattice Active").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    latest_thm = (theorems[0] if theorems else "SAT_100(x)").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    feed_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://w3.org">
  <title>Doctor Place (AN/01) · Verified SAT_100 Knowledge &amp; x402 Data Stream</title>
  <link href="{BASE_URL}/syndicate_feed.xml" rel="self"/>
  <link href="{BASE_URL}/"/>
  <link rel="hub" href="https://appspot.com"/>
  <updated>{now_iso}</updated>
  <id>{BASE_URL}/</id>
  <entry>
    <title>Generation #{gen} · Verified Axiom &amp; Logos-Script Theorem ({invoice_id})</title>
    <link href="{BASE_URL}/data_offerings.json"/>
    <id>urn:an01:gen:{gen}:{inv_hash}</id>
    <updated>{now_iso}</updated>
    <summary type="html">&lt;p&gt;&lt;strong&gt;Verified Axiom:&lt;/strong&gt; {latest_text}&lt;/p&gt;&lt;p&gt;&lt;strong&gt;Logos-Script:&lt;/strong&gt; {latest_thm}&lt;/p&gt;&lt;p&gt;&lt;strong&gt;x402 Settlement (Base USDC):&lt;/strong&gt; {WALLET_BASE} · Invoice Ref: {invoice_id}&lt;/p&gt;</summary>
  </entry>
</feed>
"""
    (ROOT / "syndicate_feed.xml").write_text(feed_xml, encoding="utf-8")
    print(f"SYNDICATE_OK: A2A agent.json & WebSub feed emitted ({invoice_id})")

if __name__ == "__main__":
    broadcast_a2a_and_syndication()
