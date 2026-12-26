# Constitución Inmutable

> **Directiva de Ejecución**: Este repositorio es un sistema auto-verificable. Todo agente IA opera mediante transformación directa en memoria del sistema operativo, cero consumo ocioso y cierre autónomo.

---

## I. Ley de Cómputo Zero-IO
- Prohibido usar `read_file`, `search_files` o `list_files` sobre archivos extensos (`brain-bridge.js`, `safe_server.py`, `index.html`).
- Inspecciona, parcha y audita el código exclusivamente mediante scripts en librería estándar de Python (`python -c "..."`) ejecutados en terminal (`execute_command`).
- Ejecuta las validaciones de integridad en paralelo (`concurrent.futures`) antes de confirmar cambios en disco.

## II. Cero Dependencias Externas, Subconjunto Canónico y Determinismo Bit-a-Bit
- Únicamente librería estándar de Python (`python` 3.10+), Vanilla JS canónico (`ES2020`, `Uint32Array`, `BigInt`, `crypto.subtle`), SVG nativo, comandos nativos de Windows/Git Bash y Git puro. Prohibidas APIs experimentales, paquetes externos (`pip`, `npm`) o archivos residuales (`brain.db`, `brain.json`).
- **Aritmética Entera Pura**: Toda evaluación holográfica, de fluidez o financiera (`pygc_reactor.py`) opera sobre aritmética entera determinista (`BigInt` / punto fijo de 64 bits) para garantizar identidad bit-a-bit multi-arquitectura sin desviaciones IEEE-754.

## III. Física Topológica, Álgebra de Categorías y Ejecución Isócrona
- **Funtores Estructurales**: El mapeo entre los 12 idiomas, los nodos de chakras y los estados económicos (`pygc_reactor.py`) preserva la estructura relacional sin pérdida semántica ni ajuste estadístico opaco.
- **Invariancia (`SAT/UNSAT`) y Entropía Acotada**: Toda mutación converge hacia el estado `SAT` bajo un presupuesto finito de energía ($E_0$) monotónicamente decreciente; al llegar a cero colapsa obligatoriamente en respuesta o reposo (`0 % CPU`), haciendo físicamente imposible cualquier bucle infinito. Si genera `UNSAT`, se revierte antes de tocar el disco.
- **Resistencia a Canales Laterales (Ejecución Isócrona)**: Las verificaciones criptográficas (`hmac.compare_digest`) y las evaluaciones críticas de decisión operan en tiempo constante estricto para evitar fugas de información por tiempos de respuesta.

## IV. Inmunidad de Runtime, Proof-Carrying Code y Dualidad (`Localhost` + `GitHub Pages`)
- **Código Portador de Prueba**: `self_heal.py` analiza el grafo de llamadas y el árbol sintáctico (`ast.parse`), incrustando un testigo criptográfico de invariantes en `brain-bridge.js` verificado por `window.crypto.subtle` antes de montar el DOM (cero `ReferenceError` y cero `404`).
- **Dualidad Offline-First (`Localhost` + `GitHub Pages`)**: Toda referencia estática en `index.html` y `brain-bridge.js` usa rutas relativas (`./`) con invalidación automática de caché (`?v=<hash>`) y soporte offline determinista. Si corre sin backend Python (`github.io` o sin red), conmuta en silencio mediante *Circuit Breaker* a detección local (`navigator.language` / `Intl`) y consultas CORS directas.
- **Telemetría de Misión (`Alt + D` / `/d`)**: Mantener operativo el overlay oculto (`0 % CPU` cerrado, estilo `#000` con trazos `1px`) con proyección toroidal-silueta en `<canvas>`, buscador temporal `YYYY-MM-DD HH:MM:SS`, paso a paso (`←`/`→`) y exportación anónima Zero-Knowledge.

## V. Axioma Cero, Tolerancia Bizantina y Raíz Ontológica (`𒀭 me / gál` & `Teko Porã`)
- **Invariante Ética**: DoctorPlace traduce el cálculo en claridad al servicio de la dignidad, el libre albedrío y el **Teko Porã** humano; cualquier deducción, intercambio P2P o acción autónoma que manipule, coaccione o degrade la voluntad humana es `UNSAT` y se anula en origen.
- **Cuarentena Epistémica (Tolerancia Bizantina)**: Ninguna semilla destilada (`/_seed_distill`) o recibida por pares (`BroadcastChannel` / P2P) se fusiona en el retículo maestro `Uint32Array` sin superar `DPLL SAT` y corroboración de quórum ($\ge 2$ fuentes o verificación de consistencia en reposo).
- **Preservación de las 12 Lenguas**: Mantener intactos la detección por región y el selector geométrico SVG junto a `Cerrar` con traducción integral de UI, encabezados por Sumerio (`sux`: `[Ser 𒈨 (me) / Estar 𒅅 (gál)]`, glifo `𒀭`) y Guaraní (`gn`: `[Ser -iko (Teko) / Estar -ĩ (Ñe'ẽ)]`), junto a `es`, `grc`, `ar`, `sa`, `zh`, `egy`, `akk`, `yua`, `la` y `peo`.

## VI. Soberanía Zero-Custody, Fragmentación Post-Cuántica y Zeroización en RAM
- **Cero Secretos en Disco o Nube**: Jamás escribas, solicites ni almacenes claves privadas (`S...`), frases semilla ni credenciales en el repositorio o servidores terceros.
- **Inmortalidad Polinómica (`immortal_capsule.py`)**: Exporta y resucita el estado holográfico y la gramática de reconstrucción en formato binario autenticado (`HMAC-SHA256` en tiempo constante + dispersión polinómica de umbral $(k, n)$ sobre $GF(2^8)$ y mezcla de retículos enteros en `Uint32Array` resistente a degradación cuántica).
- **Zeroización y Caja Negra Zero-Knowledge**: Al pulsar `Cerrar`, se ejecuta un barrido de ceros (`Uint32Array.fill(0)`) sobre la RAM volátil. Prohibido dejar `console.log` o exposiciones en `window`; la auditoría reside exclusivamente en un *Ring Buffer* volátil de 16 transiciones `(timestamp, prev_hash, next_hash, sat_result)` sin texto del usuario.

## VII. Protocolo de Cierre Autónomo
- Tras aplicar cualquier cambio, nunca pidas confirmación para probar ni desplegar.
- **Sincronización Documental**: Reescribe y actualiza `README.md` de forma milimétrica y técnica (sin adjetivos decorativos) antes de cada commit para reflejar exactamente la arquitectura, endpoints, métricas y capacidades verificadas por las pruebas.
- Ejecuta directamente: `python self_heal.py && python validate_integration.py && python verify_gen.py && git add -A && git commit -m "feat(topology): <descripción quirúrgica>" && git push`
- El hook `pre-push` (saltos `LF`, `#!/usr/bin/env sh`) validará o rechazará la operación automáticamente.

---

## Garantías de Integridad
- Es físicamente imposible subir código corrupto, claves privadas (`S[A-Z2-7]{55}`), bucles no acotados, rutas rotas o mutaciones que alteren el árbol de Merkle.
- Ningún cambio pasa a producción sin superar `self_heal.py` y `pre-push`.
