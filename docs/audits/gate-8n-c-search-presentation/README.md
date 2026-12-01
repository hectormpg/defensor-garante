# Gate 8N-C — Búsqueda documental 2.5D

## Resultado

La mesa conserva la composición de Gate 8N-B y ahora comunica el efecto de las acciones sobre objetos existentes. Abrir una constancia cambia el estado visible de su carpeta; contrastarla marca la segunda carpeta; enfocar, trasladar, reclasificar y retirar una cita produce una respuesta de mesa y deja la bandeja en un estado observable. El panel de misión separa el progreso de investigación del borrador y del registro de solo lectura.

En móvil, la navegación entre expediente, constancias y bandeja mantiene la hoja activa en un panel legible con desplazamiento interno. El flujo probado usa toque; la activación por teclado de fragmentos se conserva.

## Evidencia Gate 8N-C

| Estado | Escritorio | Móvil |
|---|---|---|
| Búsqueda inicial | [03a](evidence/03a-busqueda-inicial-desktop.png) | [03a](evidence/03a-busqueda-inicial-mobile.png) |
| Carpetas y constancias en comparación | [03](evidence/03-busqueda-comparacion-desktop.png) | [03](evidence/03-busqueda-comparacion-mobile.png) |
| Cita accesoria agregada provisionalmente | [03b](evidence/03b-hallazgo-provisional-accesorio-desktop.png) | [03b](evidence/03b-hallazgo-provisional-accesorio-mobile.png) |
| Rectificación antes del hallazgo elegido | [03c](evidence/03c-rectificacion-desktop.png) | [03c](evidence/03c-rectificacion-mobile.png) |
| Cita con procedencia en la bandeja | [04](evidence/04-hallazgo-con-procedencia-desktop.png) | [04](evidence/04-hallazgo-con-procedencia-mobile.png) |
| Decisión preparada, aún sin registrar | [06](evidence/06-busqueda-revision-desktop.png) | [06](evidence/06-busqueda-revision-mobile.png) |
| Expediente después del registro | [07](evidence/07-expediente-con-busqueda-registrada-desktop.png) | [08](evidence/08-expediente-con-busqueda-registrada-mobile.png) |

Las imágenes de Recepción y Turnado del E2E también están en esta carpeta, junto con su continuidad hasta Búsqueda. Playwright no escribió capturas nuevas fuera de `docs/audits/gate-8n-c-search-presentation/` después de corregir su destino.

## Cambio respecto de Gate 8N-B y las referencias aprobadas

Se mantiene la madera, el papel crema, los tonos azul marino y latón, las carpetas consultables, el documento en primer plano y la bandeja física, como describe la auditoría B y como pide la guía visual del proyecto. Gate 8N-C añade estados de carpeta `EN CONSULTA` / `EN CONTRASTE`, una respuesta accesible a cada acción, una distinción más visible entre progreso, borrador y registro, y capturas del ciclo de error reversible. No se rediseñó la oficina 3D ni se colocaron las referencias como fondos. La comparación visual con B no puede comprobarse ahora porque sus capturas originales se sobrescribieron accidentalmente; las siguientes capturas intactas de A permiten contrastar el cambio desde la base anterior a la mesa 2.5D.

### Comparación verificable con Gate 8N-A

| Escritorio | Móvil |
|---|---|
| [Gate 8N-A](../gate-8n-a-nomina-full-process/evidence/03-busqueda-comparacion-desktop.png) → [Gate 8N-C](evidence/03-busqueda-comparacion-desktop.png) | [Gate 8N-A](../gate-8n-a-nomina-full-process/evidence/03-busqueda-comparacion-mobile.png) → [Gate 8N-C](evidence/03-busqueda-comparacion-mobile.png) |

La revisión encontró un caso de teclado móvil y el supuesto de que siempre hubiera dos constancias. Al trasladar una cita, el foco ahora pasa a la bandeja; con una sola constancia, el progreso ofrece contrastarla con la solicitud recibida. Ninguna de las dos correcciones amplía el contrato de decisión.

## Integridad de decisiones

- La escena sigue pasando exclusivamente `assessment`, `searchGapIds` y `requestedAction` al flujo existente.
- Citas, procedencia e interpretación son apuntes locales temporales. La revisión y el registro conservan la separación existente; después de registrar el panel es de solo lectura.
- El escenario de rectificación usa la fecha de la constancia como cita accesoria y la retira antes de fijar otra. La interfaz no llama incorrecta a una respuesta ni expone un resultado esperado.
- Las constancias siguen filtradas por las áreas registradas en Turnado. Los espacios vacíos no se presentan como inexistencia de información.
- No se modificaron deliberadamente controller, scoring, Case Bank, contratos jurídicos, Evaluación, Testado, Salida ni arte maestro de oficina en este Gate.

## Verificación

- `npm test` — 70 archivos, 387 pruebas aprobadas.
- `npm run typecheck` — aprobado.
- `npm run build` — aprobado (682 módulos). Vite conserva el aviso de chunks grandes ya existente.
- `npm run test:e2e -- tests/e2e/nomina-full-process-search.spec.ts --workers=1 --output=docs/audits/gate-8n-c-search-presentation/e2e-results` — 2 pruebas aprobadas: desktop y móvil, desde Recepción hasta registro de Búsqueda.
- `npm run test:e2e -- tests/e2e/mesa1-practice.spec.ts tests/e2e/mesa1-evaluation.spec.ts --workers=1 --output=docs/audits/gate-8n-c-search-presentation/regression-e2e-results` — 7 pruebas aprobadas: 6 de Práctica y 1 de Evaluación.
- La corrida E2E final de Búsqueda también verifica activación de fragmento y bandeja por teclado en viewport móvil, además de la ruta táctil de registro.
- Los artefactos Playwright están aislados bajo esta carpeta.

## Incidente de preservación de evidencia histórica

La primera corrida E2E de Gate 8N-C heredó por error la ruta de salida de Gate 8N-B y reemplazó las 18 capturas con nombres coincidentes de `gate-8n-b-search-desk/evidence`. Se corrigió la ruta antes de ejecutar nuevas corridas y se buscaron duplicados en los worktrees, el repositorio y el perfil local; no se encontró una copia exacta recuperable. Las imágenes actuales de B no deben considerarse evidencia histórica original. Gate 8N-A permanece en su carpeta separada. Este incidente no se oculta ni se presenta como una conservación exitosa.

## Estado de revisión

La automatización verifica estados, accesibilidad básica, interacción táctil/teclado, rectificación, ausencia de desbordamiento horizontal y continuidad funcional. No demuestra comprensión ni aprobación humana.

`HUMAN_GAMEPLAY_APPROVAL=PENDING`
