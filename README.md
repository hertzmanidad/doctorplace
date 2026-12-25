# Doctor Place · conversación y evolución segura

Este checkout local parte de **https://github.com/hertzmanidad/doctorplace**, en la rama `safe-conversation`. No se publicó ni se modificó el repositorio remoto desde este entorno.

## Qué está integrado

- `engine/delta_store.py`: deltas versionados, deduplicados, con ID canónico, hash de contenido, URL de fuente y prueba estructural.
- `engine/reflection_learning.py`: generación y verificación local de Q&A SAT/UNSAT.
- `engine/reflection_runtime.py`: persistencia SQLite, holdout, métricas, puerta de aceptación y rollback con `SAVEPOINT`.
- `engine/pulse.py`: ingesta acotada, escritura de deltas y Q&A, hash Merkle y exportación de `brain.json`.
- `brain-bridge.js` v14: consume axiomas, deltas y Q&A; deduplica hechos y abstiene ante fuentes o pruebas inválidas.
- `.github/workflows/pulse.yml`: sólo `workflow_dispatch`; genera propuestas locales y no aplica cambios automáticamente.
- `safe_server.py` y `safe-evolution.js`: conversación local y panel de propuestas con aprobación humana.
- `tests/`: pruebas Python, E2E del bridge y E2E real con Chromium/Playwright.

## Flujo

```text
Wikidata (piloto acotado)
  -> ingest -> DeltaRecord -> validación estructural/proveniencia
  -> axioms + delta_store -> brain.json -> bridge

SAT/UNSAT local
  -> genera fórmula -> verifica modelo o UNSAT exhaustivo
  -> holdout/métricas -> gate -> SAVEPOINT -> reflection_qa
  -> brain.json -> bridge
```

Una URL de fuente no equivale a verificación factual independiente. Las Q&A SAT/UNSAT son fixtures lógicos locales, no datos de usuarios ni hechos factuales externos.

## Piloto ejecutado

La ejecución final fue acotada a una consulta a Wikidata (`fotosíntesis`), `REFLECTION_BATCH=2`, sin Wikipedia, Telegram, sueño, evolución automática ni publicación externa:

```bash
cd engine
QUETTA_PILOT=1 \
REFLECTION_BATCH=2 \
QUETTA_ENABLE_IPFS=0 \
LOGIC_BATCH=0 \
FREE_SOURCE_LIMIT=1 \
QUETTA_MAX_ITEMS=1 \
TG_BOT='' TG_CHAT='' \
python pulse.py
```

Resultado: `exit 0`, backend efectivo `hash`, generación 21, un delta `wikidata:Q11982`, cuatro Q&A locales verificadas y `brain.json` actualizado. El backend `hash` se usó porque `fastembed` no está instalado en este entorno; no se midió embeddings semánticos.

El brain conserva las 2.000 axiomas lógica heredadas. Los identificadores IPFS anteriores se guardan en `previous_db_cid` y `previous_ipns`; el estado actual es `local_only`, con `db_cid` e `ipns` nulos.

## Conversación y propuestas revisables

```bash
python safe_server.py
```

Abre la vista previa en el puerto 8766. El panel permite:

- abrir el chat y hablar con Doctor Place;
- generar una propuesta local de Q&A SAT/UNSAT;
- aprobar o rechazar la propuesta explícitamente.

Generar no modifica `brain.db` ni `brain.json`. Aplicar sólo ocurre después de `approved=true`, verifica de nuevo las Q&A y actualiza localmente la base y el brain. **No modifica el código del runtime, no contacta Telegram y no publica IPFS.**

También puedes usar la CLI:

```bash
python engine/safe_evolution.py generate
python engine/safe_evolution.py list
python engine/safe_evolution.py approve ID --yes
python engine/safe_evolution.py reject ID
```

## Lotes Q&A root-only (opt-in)

`engine/qa_root_batch.py` añade una herramienta batch local para las Q&A
SAT/UNSAT existentes. Genera y verifica cada candidato, pero **no guarda las
preguntas, respuestas ni pruebas**: calcula una raíz Merkle en streaming y
guarda sólo un manifiesto con semillas, contadores, hashes y metadatos.

```bash
python engine/qa_root_batch.py generate \
  --count 20 --seed-start 100000 --db /tmp/doctorplace-qa.db
python engine/qa_root_batch.py verify BATCH_ID --db /tmp/doctorplace-qa.db
```

También está integrado en el backend local, sin cambiar la interfaz:

```text
POST /api/evolution/qa-root
{"root_only": true, "count": 20, "seed_start": 100000}

POST /api/evolution/qa-root/verify
{"root_only": true, "id": "BATCH_ID"}
```

La API exige `root_only=true` y rechaza `apply_local=true`; el límite por
solicitud es de 1.000 registros. `QA_ROOTS_DB` permite cambiar la base separada y
`QA_ROOT_AUDIT_DIR` permite cambiar el directorio de auditoría root-only.

- La base predeterminada es `engine/qa_roots.db`, separada de `brain.db`;
  cualquier ruta llamada `brain.db` es rechazada.
- La tabla `qa_roots` guarda manifiestos compactos, no filas Q&A. El manifiesto
  incluye `code_hash` completo y `py_version`; la verificación regenera y
  compara contadores y raíz, y rechaza cambios de código.
- El árbol streaming usa memoria O(log n) y coincide con `build_tree()`.
- Hay guards de almacenamiento: `max_db_bytes` (16 MiB por defecto) y
  `max_rows` (10.000 manifiestos por defecto). La escritura se rechaza si
  superan esos límites.
- El manifiesto es el registro de auditoría; la inserción es inmutable y la
  escritura se revierte si falla el guard.

No hay deduplicación semántica ni veracidad factual: cada semilla produce como
máximo una Q&A lógica. Esta herramienta no programa tareas, no aplica aprendizaje
al `brain`, no contacta APIs externas ni publica resultados. Los objetivos de
666.000 o 6.000.000 Q&A/día **no se ejecutaron ni benchmarkaron**; ese escalado
requeriría una infraestructura distribuida aparte.

## Instalación y ejecución local

```bash
python -m venv .venv
. .venv/bin/activate
pip install -r engine/requirements.txt

# Sólo si engine/brain.db no existe. No sobreescribe una base existente.
python engine/bootstrap_json.py

# Piloto acotado; ver el comando anterior.
```

Si el ZIP incluye `engine/brain.db` como artefacto del piloto, se puede ejecutar `pulse.py` directamente; en un checkout limpio sin esa base se necesita el bootstrap.

## Pruebas

```bash
python -m unittest discover -s tests -p 'test_*.py' -v
node tests/e2e_bridge.js
python validate_integration.py
```

E2E real en navegador (requiere Playwright y Chromium):

```bash
python -m playwright install chromium
python -m http.server 8765 --bind 0.0.0.0
# En otra terminal:
BASE_URL=http://0.0.0.0:8765 python tests/browser_e2e.py
BASE_URL=http://0.0.0.0:8766 python tests/safe_browser_e2e.py
```

Las pruebas no necesitan Wikidata: el adaptador está mockeado. El piloto real sí hizo una consulta externa acotada.

## Publicación IPFS/IPNS

No se publicó durante el piloto porque `FILEBASE_IPFS_TOKEN` y las credenciales IPNS no estaban disponibles en el entorno. No se deben pegar secretos en el chat ni en el repositorio.

La rama `safe-conversation` deja IPFS desactivado en su workflow manual. Publicar requiere una decisión aparte, credenciales configuradas de forma segura y una revisión explícita; no forma parte del modo de conversación seguro.

## Límites y no afirmaciones

- No hay dataset de millones de Q&A/día ni evidencia de ese volumen.
- Las métricas del piloto usan cuatro sondas de validación; no son una benchmark de escalado.
- La deduplicación es por identidad/hash/texto; no demuestra near-duplicate semántico.
- La verificación SAT/UNSAT no certifica veracidad factual ni generalización semántica.
- No se activó aprendizaje diario programado ni Telegram.
- No se midió coste monetario.
