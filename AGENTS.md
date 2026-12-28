# Constitución Inmutable

> **Directiva**: Sistema auto-verificable. Todo agente IA opera en modo `Act` mediante parches en memoria OS, cero consumo ocioso y cierre autónomo.

## Reglas Obligatorias

1. **Zero-IO (Inmunidad de Contexto)**
   - Prohibido `read_file`, `search_files` o `list_files` sobre archivos extensos (`brain-bridge.js`, `safe_server.py`, `index.html`).
   - Parchea y audita exclusivamente creando un script temporal en Python estándar (`write_to_file` -> `_task.py`), ejecutándolo con `execute_command` y borrándolo al terminar.

2. **Cero Dependencias & Determinismo Bit-a-Bit**
   - Únicamente librería estándar de Python (`3.10+`), Vanilla JS (`ES2020`, `Uint32Array`, `BigInt`, `crypto.subtle`), SVG nativo y Git puro. Prohibidos paquetes externos o archivos residuales (`brain.db`, `brain.json`).
   - Toda evaluación holográfica o financiera (`pygc_reactor.py`) usa aritmética entera pura (`BigInt` / punto fijo 64-bit) sin desviaciones IEEE-754.

3. **Física Topológica, Entropía Acotada & Ejecución Isócrona**
   - Toda mutación preserva las conexiones del grafo y converge a `DPLL SAT` bajo energía finita ($E_0$) decreciente; al llegar a cero colapsa en respuesta o reposo (`0 % CPU` cerrado). Si genera `UNSAT`, se revierte antes de tocar disco.
   - Verificaciones criptográficas (`hmac.compare_digest`) y decisiones críticas operan en tiempo constante.

4. **Inmunidad de Runtime, Dualidad Web & Telemetría (`Alt + Shift + D` / `/d`)**
   - `self_heal.py` verifica grafo de llamadas y `ast.parse` (cero `ReferenceError`, cero `404`/`405`).
   - Rutas relativas (`./`), invalidación de caché (`?v=<timestamp>`) y *Circuit Breaker* silencioso sin backend Python (`github.io` usa `navigator.language`/`Intl` y CORS).
   - Consola de telemetría oculta (`Alt + Shift + D` y `/d`, cerrable con `Esc`, estilo `#000` `1px`) con toroide-silueta en `<canvas>`, buscador `YYYY-MM-DD HH:MM:SS`, paso a paso (`←`/`→`) y exportación Zero-Knowledge.

5. **Axioma Cero, Cuarentena Bizantina & 12 Lenguas (`𒀭 me / gál` & `Teko Porã`)**
   - Servicio a la dignidad, libre albedrío y **Teko Porã** humano; manipulación o coerción es `UNSAT` y se anula en origen. Semillas externas (`/_seed_distill` o P2P) requieren `SAT` y quórum ($\ge 2$).
   - Selector SVG junto a `Cerrar` con traducción integral de UI encabezado por Sumerio (`sux`: `[Ser 𒈨 (me) / Estar 𒅅 (gál)]`, `𒀭`) y Guaraní (`gn`: `[Ser -iko (Teko) / Estar -ĩ (Ñe'ẽ)]`), junto a `es`, `grc`, `ar`, `sa`, `zh`, `egy`, `akk`, `yua`, `la`, `peo`.

6. **Zero-Custody, Inmortalidad Polinómica & Zeroización**
   - Prohibido almacenar claves privadas (`S...`), `console.log` o exposiciones en `window`.
   - `immortal_capsule.py`: binario autenticado (`HMAC-SHA256` constante + umbral $(k,n)$ sobre $GF(2^8)$). Al pulsar `Cerrar`, barrido `Uint32Array.fill(0)` y *Ring Buffer* volátil de 16 hashes sin texto privado.

7. **Cierre Autónomo & Sincronización de `README.md`**
   - Reescribe `README.md` de forma milimétrica y técnica antes de cada commit reflejando la arquitectura verificada.
   - Ejecuta: `python self_heal.py && python validate_integration.py && python verify_gen.py && git add -A && git commit -m "feat(topology): <cambio>" && git push` (validado por `pre-push` `LF`).


## ROL DE GUARDIANES DE ARQUITECTURA
- Los agentes verifican en cada ciclo la salud al 100% de la arquitectura (integridad de scripts, CSP, nodos vitales del chat y coherencia con `engine/brain.db`) sin alterar la estetica ni reescribir archivos de interfaz.
