# Gate 8N-B — Búsqueda documental 2.5D

Esta vertical slice refina la misión experimental de Búsqueda con una mesa de comparación, controles para enfocar las constancias y una bandeja física de hallazgos temporales. La lógica y los contratos existentes de decisión permanecen como referencia y no se amplían en este Gate.

## Evidencia visual

Las capturas son nuevas para Gate 8N-B. Las evidencias de Gate 8N-A permanecen en su carpeta histórica independiente.

| Estado | Escritorio | Móvil |
|---|---|---|
| Recepción inicial | [00-recepcion-inicial-desktop.png](evidence/00-recepcion-inicial-desktop.png) | [00-recepcion-inicial-mobile.png](evidence/00-recepcion-inicial-mobile.png) |
| Ficha extraída | [01-recepcion-ficha-extraida-desktop.png](evidence/01-recepcion-ficha-extraida-desktop.png) | [01-recepcion-ficha-extraida-mobile.png](evidence/01-recepcion-ficha-extraida-mobile.png) |
| Turnado en borrador | [02-turnado-borrador-desktop.png](evidence/02-turnado-borrador-desktop.png) | [02-turnado-borrador-mobile.png](evidence/02-turnado-borrador-mobile.png) |
| Comparación de constancias | [03-busqueda-comparacion-desktop.png](evidence/03-busqueda-comparacion-desktop.png) | [03-busqueda-comparacion-mobile.png](evidence/03-busqueda-comparacion-mobile.png) |
| Hallazgo con procedencia | [04-hallazgo-con-procedencia-desktop.png](evidence/04-hallazgo-con-procedencia-desktop.png) | [04-hallazgo-con-procedencia-mobile.png](evidence/04-hallazgo-con-procedencia-mobile.png) |
| Revisión antes del registro | [06-busqueda-revision-desktop.png](evidence/06-busqueda-revision-desktop.png) | [06-busqueda-revision-mobile.png](evidence/06-busqueda-revision-mobile.png) |
| Actuación incorporada al expediente | [07-expediente-con-busqueda-registrada-desktop.png](evidence/07-expediente-con-busqueda-registrada-desktop.png) | [08-expediente-con-busqueda-registrada-mobile.png](evidence/08-expediente-con-busqueda-registrada-mobile.png) |

La comparación móvil permite cambiar entre las dos constancias y limita la hoja activa a un panel con desplazamiento propio. El expediente y la bandeja siguen disponibles mediante los controles de foco del escritorio.

## Comparación breve con las referencias visuales

- Conserva la paleta azul marino, latón, papel crema y madera de la mesa 2.5D de Recepción.
- Ordena el escritorio en expediente, carpetas consultables, mesa central de comparación y bandeja de actuación.
- Da a las constancias mayor ancho en escritorio, muestra una constancia enfocada a la vez en móvil y ofrece botones táctiles de al menos 44 px.
- Sustituye acciones repetidas junto a cada párrafo por una sola herramienta contextual para incorporar el fragmento enfocado.
- El progreso de misión refleja documentos consultados, comparación, hallazgos y borrador listo; no muestra respuestas esperadas ni califica la decisión.

### Antes y después de Gate 8N-A

| Escritorio | Móvil |
|---|---|
| Gate 8N-A: [captura](../gate-8n-a-nomina-full-process/evidence/03-busqueda-comparacion-desktop.png) → Gate 8N-B: [captura](evidence/03-busqueda-comparacion-desktop.png) | Gate 8N-A: [captura](../gate-8n-a-nomina-full-process/evidence/03-busqueda-comparacion-mobile.png) → Gate 8N-B: [captura](evidence/03-busqueda-comparacion-mobile.png) |

En escritorio, la misión y su siguiente acción aparecen antes de la superficie principal, las hojas reciben más ancho y la bandeja queda en una columna lateral. Antes, el expediente competía en ancho con las constancias y cada fragmento repetía una acción de fijado. En móvil, Gate 8N-B permite enfocar una constancia, cambiar a la otra y desplazarse dentro de la hoja activa; Gate 8N-A apilaba ambas constancias en una página larga.

## Integridad

- No se modificaron controller, scoring, Case Bank, contratos de decisión, elegibilidad, Evaluación, Testado ni arte maestro de la oficina.
- Las únicas decisiones persistentes siguen siendo `assessment`, `searchGapIds` y `requestedAction`. Las citas, su procedencia e interpretaciones permanecen como apuntes temporales en la escena.
- Las constancias visibles se filtran por las áreas registradas en Turnado. Un área no turnada o sin constancia no se presenta como prueba de inexistencia.
- Las decisiones registradas se muestran en solo lectura; el contenido de los hallazgos temporales no se añade al registro histórico.
- Los E2E escriben resultados y capturas exclusivamente en esta carpeta de Gate 8N-B. No se ejecutaron scripts de captura de auditorías anteriores.

## Verificación ejecutada

- `npm test` — 70 archivos, 385 pruebas aprobadas.
- `npm run typecheck` — aprobado.
- `npm run build` — aprobado. Vite informa el aviso existente de algunos chunks mayores a 500 kB.
- E2E de Búsqueda — escritorio y móvil, 2 aprobadas.
- `npm run test:e2e -- tests/e2e/nomina-full-process-search.spec.ts tests/e2e/mesa1-practice.spec.ts tests/e2e/mesa1-evaluation.spec.ts --workers=1 --output=docs/audits/gate-8n-b-search-desk/e2e-results` — 9 pruebas aprobadas.
- El navegador produjo un aviso no bloqueante `EBUSY` del watcher de archivos sobre un artefacto temporal de Playwright en Windows; las 9 pruebas concluyeron correctamente.

Los resultados HTML, trazas y adjuntos Playwright están bajo [e2e-results](e2e-results/).

## Revisión humana

Las verificaciones automatizadas demuestran recorrido funcional, interacción por teclado y tacto, comportamiento de enfoque y preservación del registro. No determinan si la mecánica resulta comprensible o satisfactoria para una persona. `HUMAN_GAMEPLAY_APPROVAL=PENDING`. Este Gate no implementa Salida.
