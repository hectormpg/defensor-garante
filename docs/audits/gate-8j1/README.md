# Gate 8J.1 — escritorio profesional de Búsqueda

Base: `a412b1d8c7d3e9b5b20661db4579d309465af57e`.

## Versión jugable

Preview: `http://127.0.0.1:4173/?mesa1Seed=4242` (iniciar con `npm run dev -- --host 127.0.0.1 --port 4173` si no está activo). Entrar a Mesa 1, iniciar Práctica y abrir Archivo. Para la vertical de recuperación: Evaluación → caso Triplex → registrar Recepción y Turnado → Archivo.

El escritorio abre la solicitud y los textos de evidencia desde un índice, permite compararlos en paralelo (apilados en móvil), consultar antecedentes propios, preparar la valoración, editar/cancelar la revisión y confirmar el registro. La barra ofrece accesos al documento, al índice y a la valoración/recuperación/consulta según el estado. Conserva documentos consultados, selección y comparación al volver de oficina durante el intento; reinicia la consulta al crear otro intento.

Los pendientes son **pendientes de consulta**, no insuficiencias jurídicas. El lector no deduce qué documentos faltan ni muestra criterios esperados, diagnósticos, puntuaciones o resultados de recuperaciones pendientes. El texto se presenta con su procedencia y con la advertencia de que se muestra la descripción disponible cuando el caso solo contiene esa descripción.

## Contratos y contenido revisados

| Catálogo | Representación fiel |
|---|---|
| Golden | Solicitud y respuestas de búsqueda ya redactadas en el expediente, incluida la consulta del módulo de contratos y del expediente administrativo. No se inventa un contrato completo ni sus anexos. |
| Foundational | Solicitud, referencia y respuestas sintéticas del diseño, operación y conciliación del programa. El lector permite abrir cada respuesta por separado y compararla. |
| Triplex | Cinco evidencias iniciales de contrato, catálogo, supervisión, estimación y pagos. Una evidencia condicional se incorpora solo tras la recuperación coincidente registrada. Es la vertical principal. |
| Práctica | Narrativa y descripción sintética existente, aunque solo exista una. Sin crear respuestas de áreas, constancias ni expedientes adicionales. |

`SearchAssessmentTask` conserva los validadores y los constructores de ambas decisiones: mismo ID, timestamp, tipo, punto, estado y valor seleccionado, con los mismos IDs únicos/ordenados de brechas. Las pruebas comparan el payload completo entre las presentaciones clásica y documental para los catálogos de Práctica, Golden, Foundational y Triplex, y para todas las acciones de recuperación del último.

La presentación clásica permanece disponible en el componente con su valor predeterminado; el producto utiliza la presentación documental. El producto anterior también queda identificable mediante el commit base, sin alterar auditorías ni evidencias históricas.

## Recuperación y temporalidad

Se reutiliza el filtro existente de `SearchAssessmentTask`: una evidencia condicional solo pasa al lector si `recoverySubmitted` es verdadero y el ID de la actuación registrada coincide con `revealOnActionId`. Elegir un borrador, abrir/cancelar la confirmación o registrar otra recuperación no revela ese contenido, ni siquiera su título en el índice.

La valoración inicial se mantiene inmutable en Evaluación. La recuperación es una segunda decisión; no se añade una revaloración jurídica, no se cambia su orden y no se permite corregir retroactivamente la primera. Después del registro se vuelve a oficina siguiendo la transición existente. Al reabrir Búsqueda se puede inspeccionar y comparar la nueva evidencia con la inicial y consultar ambas actuaciones.

El flujo Búsqueda → Salida mantiene exactamente sus bloqueos y relaciones causales del controller. Las pruebas completas siguen verificando resultados y auditoría de los tres casos de Evaluación, incluyendo la recuperación alternativa y la salida prematura. El escritorio no abre Salida automáticamente.

En Práctica se conserva el orden libre, el borrador durante la sesión y la retroalimentación original dentro del escritorio. La consulta muestra el registro bloqueado. «Preparar otra valoración» conserva el comportamiento de revisión permitido como un **nuevo** registro; no modifica ni elimina el anterior. Se conserva la advertencia de ausencia de reglas verificadas y no se inventa una calificación. No se añade persistencia de Práctica al recargar.

## Arquitectura y protección

`EvidenceReader` amplía las herramientas compartidas con índice y comparación de textos ya autorizados; reutiliza `DocumentViewport`, `DocumentViewControls` y `useDocumentViewport`. `SearchDocumentDesk` compone ese lector con `DecisionReviewDialog`, el material institucional existente y una bandeja compacta. No incorpora Plumón ni otro motor documental.

Solo se editan dos archivos existentes de producto: `SearchAssessmentTask.tsx` y la integración de Búsqueda en `Mesa1Experience.tsx`. No cambian los componentes de Recepción/Turnado, oficina/HUD, Testado, controller, Case Bank, Knowledge Bundles, scoring, Salida ni protocolo Gate 8D.

`integrity-baseline.json` protege por SHA-256 580 archivos, incluidos el arte maestro `docs/art/reference/defensor-garante-office-v1.png`, su manifest y las auditorías anteriores. Las 20 capturas modificadas preexistentes de Gate 8F.2 conservan sus bytes; no se restauran, sobrescriben ni incluyen en los nuevos commits. Las capturas de la prueba anterior de Gate 8I.2 se redirigen a `test-results` para conservar su evidencia histórica.

```powershell
node docs/audits/gate-8j1/verify-integrity.mjs
```

## Pruebas y evidencia

Los ensayos primero detectaron la ausencia del escritorio (`red.log`) y la pérdida de selección/comparación al volver (`continuity-red.log`); después pasaron. Los cinco recorridos nuevos verifican teclado, foco, fallback 2D, móvil, comparación, edición/cancelación, borrador, registro inmutable, recarga, procedencia, acción alternativa y ausencia de feedback anticipado.

La primera compatibilidad obtuvo 5/6: Foundational agotó su presupuesto global de 30 segundos en el recorrido largo con inspección documental, transiciones 3D, recargas y revisión final. El primer intento de insertar el ajuste no coincidió con el texto y no lo aplicó; se corrigió explícitamente y la repetición pasó en 23.2 segundos. Se amplía únicamente ese presupuesto a 120 segundos, sin cambiar sus aserciones ni tiempos de espera individuales (`foundational-recheck.log`).

La primera batería completa con dos workers obtuvo 61/65: cuatro recorridos agotaron su presupuesto global (Golden, Triplex completo, recuperación alternativa Triplex y HUD de oficina). Las trazas no mostraron fallos de aserción: todos fueron límites de tiempo, incluso en la oficina sin modificaciones. Se conserva esa ejecución en `e2e-parallel.log` y se ejecuta la batería completa con `npm run test:e2e -- --workers=1`, manteniendo las fuentes y aserciones para verificarla sin competencia entre dos renderizadores 3D.

Capturas reales de Chromium en `evidence/`, a 1440×900 y 390×844:

- `01-practice-reader-*`: llegada al lector de Práctica.
- `02-practice-comparison-*`: consulta y comparación de descripciones.
- `03-practice-review-*`: revisión cancelable de la valoración.
- `04-practice-registered-*`: actuación registrada en el escritorio.
- `05-triplex-initial-*`: comparación de evidencia inicial.
- `06-triplex-recovery-review-*`: recuperación preparada y revisada sin revelar el resultado.
- `07-triplex-recovered-*`: nueva evidencia y comparación con la inicial, tras recargar.
- `08-triplex-office-*`: retorno a oficina con progreso del expediente.

Se inspeccionaron escritorio y móvil conjuntamente y se confirmó el resultado tras los ajustes. El detector mecánico no informó hallazgos. La revisión independiente no encontró defectos críticos/importantes; se atendieron sus detalles de foco y reinicio de consulta entre intentos. La aprobación visual y de juego humana queda pendiente.

## Resultado final

```text
GATE_8J1=PASS
EVIDENCE_WORKSPACE=PASS
DOCUMENT_INSPECTION=PASS
RECOVERY_FLOW=PASS
DOMAIN_PARITY=PASS
EVALUATION_INTEGRITY=PASS
OFFICE_INTEGRITY=PASS
MASTER_REFERENCE_INTEGRITY=PASS
HUMAN_GAMEPLAY_APPROVAL=PENDING
```

366 unitarias (66 archivos), 65 E2E en serie, typecheck, build y diff check: PASS. Los 580 archivos protegidos conservan sus hashes. Las funciones de registro de ambas decisiones y el filtro condicional son identicos al commit base: `domain-parity.json`.

Implementacion: `4bbdcb001d32542524f977b1b446f45b6c86a369`. Las 16 capturas incluyen dimensiones y SHA-256 en `evidence-manifest.json`; resultados estructurados en `validation.json`. La bateria completa en serie aprobo sin cambios de fuentes respecto a la paralela. Detenido para revision humana.
