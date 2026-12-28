import hashlib, json, time
from pathlib import Path

def build_federated_index(brain_path="brain.json", out_path="federated_index.json"):
    bp = Path(brain_path)
    if not bp.exists(): return {"shards": 0}
    data = json.loads(bp.read_text(encoding="utf-8"))
    axioms = data.get("axioms", [])
    shards = []
    for i in range(0, len(axioms), 50):
        chunk = json.dumps(axioms[i:i+50], ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        h = hashlib.sha256(chunk).hexdigest()
        shards.append({"shard": i // 50, "count": len(axioms[i:i+50]), "sha256": h, "cid_ref": f"ipfs://bafy-{h[:32]}"})
    root_src = "".join(s["sha256"] for s in shards).encode("utf-8")
    merkle_root = hashlib.sha256(root_src).hexdigest()
    Path(out_path).write_text(json.dumps({"ts": int(time.time()), "merkle_root": merkle_root, "total_axioms": len(axioms), "shards": shards}, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"shards": len(shards), "merkle_root": merkle_root[:16]}

if __name__ == "__main__":
    print("MERKLE_FEDERATION_OK:", build_federated_index())
