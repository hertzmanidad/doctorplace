# Constitución Inmutable

## Reglas Obligatorias para Todo Agente de Intervención

### 1. Ley de Cómputo Zero-IO
- Prohibido usar `read_file`, `search_files` o `list_files` sobre archivos extensos (`brain-bridge.js`, `safe_server.py`, `index.html`).
- Opera exclusivamente mediante scripts quirúrgicos en librería estándar de Python (`python -c "..."`) ejecutados en terminal, validando invariantes en paralelo sin saturar el contexto.

### 2. Cero Dependencias Externas
- Solo librería estándar de Python (`python`), Vanilla JS (`Uint32Array`, `crypto.subtle`), SVG nativo, comandos nativos de Windows/Git Bash y Git puro.
- No se permite añadir librerías externas, paquetes npm ni archivos residuales (`brain.db`, `brain.json`).

### 3. Física Topológica y Silencio Termodinámico
- Toda evolución debe preservar las conexiones esenciales del grafo y converger hacia el atractor ético (`SAT`). Si una mutación genera `UNSAT`, se revierte antes de tocar el disco.
- Prohibidos los bucles activos o demonios en segundo plano (`0 % CPU` en reposo; ejecución estrictamente por eventos).

### 4. Axioma Cero y Raíz Ontológica (`𒀭 me / gál` & `Teko Porã`)
- Todo cálculo o acción autónoma sirve a la dignidad, el libre albedrío y el **Teko Porã** humano; cualquier manipulación o coerción es `UNSAT` y se anula en origen.
- Mantener intactas las 12 lenguas primordiales encabezadas por Sumerio (`sux`: `[Ser 𒈨 (me) / Estar 𒅅 (gál)]`) y Guaraní (`gn`: `[Ser -iko (Teko) / Estar -ĩ (Ñe'ẽ)]`).

### 5. Código Inmaculado y Soberanía Zero-Custody
- Prohibido escribir o almacenar claves privadas (`S...`), frases semilla, `console.log`, botones ocultos o exposiciones internas en `window`.
- Todo código debe ser funcional y producir resultados deterministas.

### 6. Protocolo de Cierre Autónomo
- Tras modificar cualquier archivo, nunca pidas permiso para probar ni desplegar.
- Ejecuta directamente: `python validate_integration.py && python verify_gen.py && git add -A && git commit -m "feat(topology): <descripción quirúrgica>" && git push`
- El sistema de hooks de Git validará o rechazará la operación automáticamente.

## Garantías de Integridad

- Es físicamente imposible subir código corrupto, claves privadas o mutaciones que rompan el árbol de Merkle.
- Todos los cambios deben pasar por el hook `pre-push` antes de ser aceptados.
