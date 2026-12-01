# Gate 8I.1 — escritorio profesional de Turnado

Base: `491798e9af78b9b7a64e70cabf992496bc24c1e3`.

## Recorrido jugable

Iniciar `npm run dev -- --host 127.0.0.1 --port 4173` y abrir `http://127.0.0.1:4173/?mesa1Seed=4242`. Entrar a Mesa 1, iniciar Práctica y abrir Directorio y Turnado. Para consultar antecedentes de Recepción, registrar primero esa actuación. Se conserva la libertad de orden que ya tenía Práctica; Evaluación mantiene sus bloqueos existentes.

El escritorio permite consultar solicitud y documentos del caso, revisar la actuación enviada desde Recepción, abrir el directorio, preparar varios turnos y retirarlos de la bandeja, revisar el borrador, editarlo desde la confirmación, registrar y reabrir en solo lectura. «Abrir directorio» abre y enfoca el directorio; «Consultar bandeja» enfoca las asignaciones. El botón de cada área prepara o retira su asignación. No se envía información a unidades reales.

Se reutilizan `DocumentViewport`, `DocumentViewControls`, `DecisionReviewDialog` y los materiales/estilos del escritorio de Gate 8H. La composición específica de Turnado organiza documentos, directorio y bandeja; no introduce otra arquitectura de visor ni modifica el escritorio de Recepción.

## Contrato e integridad

El controller actual exige una selección MULTI de IDs pertenecientes al catálogo del caso. El constructor de `RoutingTask` se conserva: mismo `decisionType`, `decisionPointId`, ID/timestamp, estado y `selectedAreaIds` sin duplicados y ordenados. Las unitarias comparan el payload completo de las presentaciones clásica y documental para cada subconjunto no vacío de los catálogos de Práctica, Golden y Triplex.

Las áreas y descripciones proceden exclusivamente del Case Bank. En Evaluación se muestran los nombres, sin descripciones que puedan anticipar corrección, sin metadatos `expected` y sin evidencia de Búsqueda adelantada. Los antecedentes reflejan las selecciones propias registradas, nunca respuestas esperadas. En Práctica se fija el ID de INBOX para que actuaciones de Mesa no se presenten como Recepción. Turnado conserva también su ID de registro para la consulta posterior.

Evaluación mantiene el retorno a oficina y la persistencia del controller; la consulta restaurada queda bloqueada y sin feedback anticipado. Práctica conserva la retroalimentación original, disponible después del registro dentro de un panel desplegable del mismo escritorio. No se recalculan ni inventan puntuaciones. Búsqueda y Salida no reciben cambios de implementación.

`integrity-baseline.json` protege el motor, controller, Case Bank, Knowledge Bundles, scoring, persistencia, Recepción, Testado, oficina/HUD, imagen maestra, protocolo Gate 8D y auditorías anteriores. Las 20 capturas modificadas preexistentes de Gate 8F.2 se preservan y no se incluyen en los commits nuevos. Las nuevas ejecuciones redirigen las capturas históricas a `test-results`.

```powershell
node docs/audits/gate-8i1/verify-integrity.mjs
```

## Pruebas y capturas

Unitarias: 363 PASS. Typecheck y build: PASS. La ejecución completa se registra en `e2e.log`. La revisión independiente no encontró defectos críticos o importantes pendientes. Detectó la falta de aplicación de la clase de ajuste al ancho; se corrigió con una prueba geométrica que primero falló y después pasó. El detector mecánico de interfaz no informó hallazgos.

Dos baterías completas obtuvieron 53/54 por la comparación histórica de Testado: `fullPage` amplía temporalmente el viewport y activa el listener de reajuste de página durante la captura (100% frente a 90%). Esperar el zoom antes de capturar no resolvía ese segundo reajuste. Se registró la geometría previa: ambas versiones tenían exactamente 810 × 637.734375 px y zoom 0.9 antes de la captura fallida. La prueba aplica ahora «Ajustar a página», espera el valor final y captura el viewport real sin ampliarlo. Conserva la comparación exacta de sus píxeles, sin tolerancias adicionales y sin cambiar Testado. La comprobación focalizada repetida aprobó 6/6 (tres por tamaño). Las capturas de página completa de los demás recorridos se conservan.

La siguiente batería aprobó la comparación de Testado y agotó los 60 segundos globales del recorrido combinado de Práctica 3D + fallback al llegar a Salida (53/54). La repetición aislada aprobó en 38 segundos con WebGL real. Se amplió únicamente el presupuesto global de esa prueba a 120 segundos para sus dos recorridos y cierre de contextos/trazas bajo renderizado paralelo; no se amplían los límites de sus aserciones ni se altera el producto. `practice-roundtrip-recheck.log` conserva esa comprobación.

En `evidence/`:

- `01-directory-{1440,390}.png`: documento, directorio y bandeja vacía.
- `02-tray-{1440,390}.png`: selección múltiple y retirada de una asignación.
- `03-review-{1440,390}.png`: revisión previa única.
- `04-registered-{1440,390}.png`: actuación registrada en el escritorio.
- `05-consultation-{1440,390}.png`: reapertura en solo lectura.
- `06-evaluation-draft.png`: antecedentes reales y directorio sin indicios de corrección.
- `07-evaluation-restored.png`: consulta de Evaluación después de recargar.
- `08-practice-prior-reception.png`: procedencia correcta del antecedente de INBOX.

Se comprueban conservación del borrador al volver a oficina, cancelación con Escape y recuperación del foco, múltiples asignaciones, edición, registro, reapertura y recarga de Evaluación. La batería anterior conserva los recorridos de Recepción, Testado, Golden y Evaluación completa. Las capturas son reales de Chromium; la aprobación humana permanece pendiente.

El mensaje recibido terminaba al comienzo de la sección 4 («Oficina → Directorio y Turnado»). Se implementó el alcance explícito, incluido registro, consulta y retorno ya requeridos en los puntos anteriores, sin iniciar otra etapa automáticamente.

Implementaci?n: `49c12fa0705470c9ebeed5c17991251b7a623e95`. Resultados estructurados en `validation.json`; hashes y dimensiones de las 13 capturas en `evidence-manifest.json`.
