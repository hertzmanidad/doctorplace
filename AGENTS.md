# Constitución Inmutable

## Reglas Obligatorias para Todo Agente de Intervención

### 1. Cero Dependencias Externas
- Solo librería estándar de Python (python), Vanilla JS, comandos nativos de Windows/Git Bash y Git puro.
- No se permite añadir librerías externas o paquetes npm.

### 2. Código de Producción Inmaculado
- Prohibido dejar código de depuración, botones de control o lógica temporal dentro de brain-bridge.js.
- Todo código debe ser funcional y producir resultados deterministas.

### 3. Protocolo de Cierre Autónomo
- Tras modificar brain-bridge.js, nunca pidas permiso para probar.
- Ejecuta directamente: `git add brain-bridge.js && git commit -m "feat(brain): <descripción quirúrgica>" && git push`
- El sistema de hooks de Git validará o rechazará la operación automáticamente.

## Garantías de Integridad
- Es físicamente imposible subir código corrupto o que rompa el árbol de Merkle.
- Todos los cambios deben pasar por el hook pre-push antes de ser aceptados.