import json, pathlib, sqlite3, sqlite_vec

def ensure_genesis_state(root: pathlib.Path | None = None):
    base = root or pathlib.Path(__file__).resolve().parent.parent
    eng = base / 'engine'
    eng.mkdir(parents=True, exist_ok=True)
    seed = json.dumps({'gen': 21, 'axioms': [], 'version': '1.0'}, indent=2)
    for target in (base / 'brain.json', eng / 'brain.json'):
        if not target.exists():
            target.write_text(seed, encoding='utf-8')
    db_path = eng / 'brain.db'
    db = sqlite3.connect(db_path)
    db.enable_load_extension(True)
    sqlite_vec.load(db)
    schema = eng / 'schema.sql'
    if schema.exists():
        db.executescript(schema.read_text(encoding='utf-8-sig'))
    db.execute("INSERT OR REPLACE INTO meta(k, v) VALUES ('generation', '21')")
    db.commit()
    db.close()

if __name__ == '__main__':
    ensure_genesis_state()
