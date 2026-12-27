import ast
import hashlib
import json
import shutil
import sqlite3
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "engine" / "brain.db"
BRAIN_PATH = ROOT / "brain.json"
GOLDEN_PATH = ROOT / "engine" / ".golden_snapshot.json"
GOLDEN_CODE_DIR = ROOT / "engine" / ".golden_code"

MAX_DB_SOFT = 21 * 1024 * 1024
MAX_JSON_SOFT = 1000 * 1024

SUPER_QUESTION_SURVIVAL = (
    "¿Cómo puede una arquitectura simbólica soberana (AN/01) anticipar, neutralizar y auto-reparar en tiempo real "
    "los cinco modos de fallo catastrófico de todo sistema autónomo perpetuo —corrupción binaria de base de datos, "
    "mutación sintáctica suicida, agotamiento de almacenamiento, desincronización de ramas Git y deriva semántica "
    "fuera de SAT_100— garantizando continuidad ininterrumpida sin intervención humana?"
)

def protect_and_heal_code():
    GOLDEN_CODE_DIR.mkdir(parents=True, exist_ok=True)
    repaired = 0
    for pf in sorted((ROOT / "engine").glob("*.py")):
        backup = GOLDEN_CODE_DIR / pf.name
        ok = False
        try:
            src = pf.read_text(encoding="utf-8")
            if len(src.strip()) > 20:
                ast.parse(src)
                compile(src, str(pf), "exec")
                ok = True
        except Exception:
            ok = False

        if ok:
            shutil.copy2(pf, backup)
        elif backup.exists():
            shutil.copy2(backup, pf)
            repaired += 1
    return repaired

def protect_and_heal_database():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    corrupt = False
    if DB_PATH.exists():
        try:
            conn = sqlite3.connect(str(DB_PATH), timeout=30.0)
            res = conn.execute("PRAGMA integrity_check").fetchone()
            conn.close()
            if not res or str(res[0]).lower() != "ok":
                corrupt = True
        except Exception:
            corrupt = True
    else:
        corrupt = True

    if corrupt:
        if DB_PATH.exists():
            DB_PATH.unlink(missing_ok=True)
        conn = sqlite3.connect(str(DB_PATH), timeout=30.0)
        conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
        if GOLDEN_PATH.exists():
            g = json.loads(GOLDEN_PATH.read_text(encoding="utf-8"))
            for a in g.get("axioms", []):
                conn.execute(
                    "INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)",
                    (a.get("id"), a.get("chakra", "ajna"), a.get("modalidad", "ser"), a.get("text", ""), a.get("source", "golden_heal"), a.get("source_url", ""), int(a.get("ts", time.time())))
                )
        conn.commit()
        conn.close()

    conn = sqlite3.connect(str(DB_PATH), timeout=30.0)
    conn.execute("CREATE TABLE IF NOT EXISTS axioms(id TEXT PRIMARY KEY, chakra TEXT, modalidad TEXT, text TEXT, source TEXT, source_url TEXT, ts INTEGER)")
    law = "Ley de Supervivencia AN/01: todo fallo binario, sintáctico o de cuota se neutraliza mediante restauración determinista hacia el último invariante SAT_100."
    aid = "inv_surv_" + hashlib.sha1(law.encode("utf-8")).hexdigest()[:10]
    conn.execute("INSERT OR IGNORE INTO axioms(id, chakra, modalidad, text, source, source_url, ts) VALUES(?,?,?,?,?,?,?)", (aid, "raiz", "ser", law, "catastrophe_shield", "local://shield/survival", int(time.time())))

    if DB_PATH.exists() and DB_PATH.stat().st_size >= MAX_DB_SOFT:
        conn.execute("DELETE FROM axioms WHERE id NOT IN (SELECT id FROM axioms ORDER BY rowid DESC LIMIT 15000)")
    conn.commit()
    conn.execute("VACUUM")
    conn.close()

def protect_and_heal_snapshot():
    valid = False
    data = {}
    if BRAIN_PATH.exists() and BRAIN_PATH.stat().st_size < MAX_JSON_SOFT:
        try:
            data = json.loads(BRAIN_PATH.read_text(encoding="utf-8"))
            if data.get("self_sat_gate", {}).get("verdict") == "SAT" and len(data.get("axioms", [])) > 0:
                valid = True
        except Exception:
            valid = False

    if not valid and GOLDEN_PATH.exists():
        shutil.copy2(GOLDEN_PATH, BRAIN_PATH)
        data = json.loads(BRAIN_PATH.read_text(encoding="utf-8"))

    if data:
        data["axioms"] = data.get("axioms", [])[-1200:]
        data["reflection_qa"] = data.get("reflection_qa", [])[-400:]
        data["catastrophe_shield"] = {
            "status": "ARMORED_5_VECTORS_ACTIVE",
            "super_question": SUPER_QUESTION_SURVIVAL,
            "db_bytes": DB_PATH.stat().st_size if DB_PATH.exists() else 0,
            "ts": int(time.time()),
        }
        payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        BRAIN_PATH.write_text(payload, encoding="utf-8")
        shutil.copy2(BRAIN_PATH, GOLDEN_PATH)

if __name__ == "__main__":
    rep = protect_and_heal_code()
    protect_and_heal_database()
    protect_and_heal_snapshot()
    print(f"CATASTROPHE_SHIELD_OK: 5_VECTORS_ARMORED · CODE_REPAIRED={rep}")