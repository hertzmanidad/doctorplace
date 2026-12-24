# Informe de integración Doctor Place

Fecha: 24 de diciembre de 2026 (Europe/Madrid).

## Alcance entregado

Se integró una copia completa de `/home/user/quetta_qb_repo` en:

`/home/user/quetta_qb_integration`

El original no fue sobrescrito. No se entregó de nuevo el prototipo aislado de nueve archivos.

## Cambios de runtime

- Delta store SQLite versionado, deduplicado y con proveniencia.
- Validación estructural de URL, identity, hash y aceptación antes de insertar.
- Reflexión local SAT/UNSAT integrada en `pulse()` y persistida en `reflection_qa`.
- Holdout, métricas, puerta de aceptación y rollback con `SAVEPOINT`.
- Exportación de `delta_store`, `delta_metrics`, `reflection_qa` y `reflection_metrics` en `brain.json`.
- Bridge v14 con deduplicación de axioma/delta y respuesta por fórmula verificada.
- Workflow manual acotado, sin schedule y sin Telegram configurado.
- Conservación de las 2.000 axiomas lógica heredadas en la exportación.

## Ejecución real acotada

Comando ejecutado desde `engine/`:

```bash
QUETTA_PILOT=1 REFLECTION_BATCH=2 QUETTA_ENABLE_IPFS=0 \
LOGIC_BATCH=0 FREE_SOURCE_LIMIT=1 QUETTA_MAX_ITEMS=1 \
TG_BOT='' TG_CHAT='' python pulse.py
```

Resultado observado: `exit 0`.

| Elemento | Resultado |
|---|---:|
| Generación | 21 |
| Backend efectivo | `hash` |
| Consulta externa | 1 concepto Wikidata: `wikidata:Q11982` |
| Axiomas exportados | 50 (49 legacy + 1 nuevo) |
| Deltas aceptados | 1 |
| Q&A generadas / verificadas / guardadas | 4 / 4 / 4 |
| Axiomas lógica heredadas conservadas | 2.000 |
| Entradas Merkle | 1 |
| Telegram / sueño / evolución | desactivados |
| Publicación | `local_only`; IPFS/IPNS no ejecutado |

El delta tiene URL `https://www.wikidata.org/wiki/Q11982`. Esto acredita proveniencia y estructura, no una comprobación factual independiente.

## Métricas de reflexión del piloto

La fase generó cuatro candidatos; todos fueron verificados localmente. La validación contiene dos paráfrasis de hechos de entrenamiento (`validation`) y dos sondas desconocidas (`unknown`).

| Métrica | Antes | Candidato | Después aceptado |
|---|---:|---:|---:|
| Consultas | 4 | 4 | 4 |
| Exactitud positiva | 0,00 | 1,00 | 1,00 |
| Cobertura positiva | 0,00 | 1,00 | 1,00 |
| Respuestas incorrectas | 0,00 | 0,00 | 0,00 |
| Falsos positivos | 0,00 | 0,00 | 0,00 |
| Abstención en desconocidas | 1,00 | 1,00 | 1,00 |
| Cobertura de prueba lógica | 0,00 | 1,00 | 1,00 |
| Score | 0,00 | 1,25 | 1,25 |

`holdout_isolation=true`, `accepted=true`, `rolled_back=false`. El holdout seen mide reutilización por paráfrasis/ID canónico; las desconocidas miden abstención. Ninguna de estas métricas demuestra generalización semántica.

## Pruebas

- **7 pruebas Python**: OK. Cubren validación de deltas, deduplicación, conflicto sin mutación, holdout, persistencia, rechazo de Q&A inválidas y rollback forzado de base de datos.
- **E2E Node del bridge**: OK. Cubren legacy, identidad, aritmética, fuente, delta duplicado, delta-only, delta sin fuente, Q&A exacta, paráfrasis, fórmula desconocida, prueba inválida y offline.
- **E2E real Chromium/Playwright**: OK, generación 21, `paraphrase_reused=true`, UI aritmética renderizada, `page_errors=[]`.
- **SQLite `PRAGMA integrity_check`**: `ok`.
- **Validación independiente de artefactos**: OK; todos los deltas y Q&A exportados pasaron sus validadores.

Resultados legibles en `pilot_result.json` y `tests/browser_result.json`.

## Hashes de artefactos

```text
brain.json y engine/brain.json (idénticos)
4d03eeb4e12c42e5cfd617db83216a8741122339944d7735a8f68ea01656980a

engine/brain.db
a2e485c4b5eb38fc22aec796e5a2b94c444de4d502f942457d6d7a6489621859

pilot_result.json
83b19013149a335ca1bfaec1758a524502ae6c3721654defb93c3e302f63de54

tests/browser_result.json
e36e2c88f7f4057202f59fcf9c1ad143a0cbfa161050e175ffd536aef3244a4b
```

## IPFS pendiente y límites

No había `FILEBASE_IPFS_TOKEN`, `IPNS_KEY`, `TG_BOT`, `TG_CHAT` ni `GEMINI_API_KEY` en el entorno. No se inventaron credenciales ni se publicó un CID nuevo. Los identificadores anteriores se conservan sólo como `previous_*`.

Para publicar se deben configurar secretos de forma segura y ejecutar el workflow manual o `pulse.py` con `QUETTA_ENABLE_IPFS=1`.

El bridge comprueba la coherencia de la prueba exportada; la recomputación SAT/UNSAT independiente se realiza en Python durante la generación y validación.

No hay dataset de millones de Q&A/día, no se midió coste monetario y no se afirma aprendizaje semántico general. El backend `hash` del piloto no equivale a embeddings semánticos. No se activó aprendizaje diario programado ni Telegram.
