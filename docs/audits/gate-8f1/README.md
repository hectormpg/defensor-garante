# Gate 8F.1 — Recuperación visual del escritorio de Testado

Implementación preparada para revisión visual humana sobre `feat/testado-gate-8f`, partiendo de `aec38244462f51faf900714b634f81c50bff98d8`.

## Cambios

- La entrada `Entrar a Testado` abre directamente Nómina. Se retiró la pantalla que sólo ofrecía un segundo botón para abrir el mismo expediente.
- El recibo conserva los doce IDs y valores de `src/features/testado/payroll.ts`. Se reorganizan en encabezado, folio y periodo, datos de la persona, identificadores, tabla de percepciones y deducciones, total neto y firma sintética.
- Los campos siguen siendo botones semánticos con `aria-pressed`, teclado y toque. No se incorporó selección por `onMouseUp`; la intervención, el deshacer y el bloqueo de registro siguen usando `state.ts`.
- La bandeja superior concentra Plumón, deshacer, zoom, ajuste de página/ancho, contador, revisión y registro. La bitácora queda en una columna secundaria en escritorio y debajo del documento en móvil.
- La portada usa una jerarquía tipográfica editorial y azul institucional con oro/amarillo. Sólo enumera Mesa 1 y la familiarización de Testado que existen hoy.
- La marca visual de confirmación aparece únicamente después del registro real y se identifica como formativa. El registro no afirma turno al Comité, evaluación jurídica ni certificación.

## Relación con AI Studio

La composición del recibo se reconstruyó a partir de `DocumentViewer.tsx` del commit original `a46623138de15472696a136cbb27c464b780a501`: encabezado institucional, folio/periodo, cuadrícula de identidad, secciones de importes y cierre de firma. `DocumentFieldInteractive.tsx` aporta el patrón de campos directos; en esta versión se conservan nombres accesibles y estados visibles, sin copiar las reglas de evaluación del original.

`DeskToolbar.tsx` orientó la agrupación compacta, pero no se migraron lupa jurídica, pistas, temporizador ni reinicio. `StartScreen.tsx` orientó la paleta y jerarquía de portada; no se copiaron su itinerario de cuatro casos ni sus promesas de evaluación. `DossierTurnTransitionModal.tsx` inspiró la transición explícita de registro, pero no sus sellos institucionales ni afirmaciones de turno. `SolicitudCard.tsx` y `EvaluationSummary.tsx` se inspeccionaron; no aplican a esta actividad formativa. No se copió código, scoring, criterios, claves ni referencias jurídicas del piloto.

La comparación es con la composición presente en los componentes originales, no con una captura de la aplicación AI Studio ejecutándose. La suite aislada existente reproduce por separado el defecto original `onMouseUp` + `onClick` (dos llamadas ante un clic); el visor de Gate 8F sigue usando una sola activación. No se modificó el checkout original.

## Capturas Chromium

Son capturas reales del navegador generadas por Playwright. Las vistas de recibo y estado se capturan completas; la revisión del diálogo se captura al tamaño del viewport para representar el overlay activo. `00-inicio` es la portada; `01-expediente` el recibo íntegro; `01a-ajuste-ancho` muestra el ancho aplicado; `01b-zoom` muestra el cambio de escala; `02-plumon` la herramienta activa; `03-intervenciones` campos marcados; `04-deshacer` el estado después de deshacer; `05-revision` la confirmación cancelable; `06-registro` el registro confirmado; `07-consulta` la revisión de sólo lectura.

| Momento | 1440×900 | 1366×768 | 390×844 |
|---|---|---|---|
| Portada | [00](evidence/00-inicio-1440.png) | [00](evidence/00-inicio-1366.png) | [00](evidence/00-inicio-390.png) |
| Recibo íntegro | [01](evidence/01-expediente-1440.png) | [01](evidence/01-expediente-1366.png) | [01](evidence/01-expediente-390.png) |
| Ajustar al ancho | [01a](evidence/01a-ajuste-ancho-1440.png) | [01a](evidence/01a-ajuste-ancho-1366.png) | [01a](evidence/01a-ajuste-ancho-390.png) |
| Zoom aumentado | [01b](evidence/01b-zoom-1440.png) | [01b](evidence/01b-zoom-1366.png) | [01b](evidence/01b-zoom-390.png) |
| Plumón activo | [02](evidence/02-plumon-1440.png) | [02](evidence/02-plumon-1366.png) | [02](evidence/02-plumon-390.png) |
| Campos intervenidos | [03](evidence/03-intervenciones-1440.png) | [03](evidence/03-intervenciones-1366.png) | [03](evidence/03-intervenciones-390.png) |
| Deshacer | [04](evidence/04-deshacer-1440.png) | [04](evidence/04-deshacer-1366.png) | [04](evidence/04-deshacer-390.png) |
| Revisión previa | [05](evidence/05-revision-1440.png) | [05](evidence/05-revision-1366.png) | [05](evidence/05-revision-390.png) |
| Registro confirmado | [06](evidence/06-registro-1440.png) | [06](evidence/06-registro-1366.png) | [06](evidence/06-registro-390.png) |
| Consulta posterior | [07](evidence/07-consulta-1440.png) | [07](evidence/07-consulta-1366.png) | [07](evidence/07-consulta-390.png) |

La evidencia anterior de Gate 8F está en [su informe](../gate-8f/README.md) y [su captura 1440](../gate-8f/evidence/01-expediente-1440.png) / [390](../gate-8f/evidence/01-expediente-390.png). El cambio principal es estructural: los mismos campos pasaron de una lista vertical a una nómina con identidad documental. No se declara equivalencia exacta con el original: no se usa el asset de firma original, no hay sello oficial, el recibo de una página no necesita controles de páginas adicionales y la tipografía es Georgia/Segoe UI en vez de las fuentes específicas del piloto.

## Verificación

- `npm test`: 353/353.
- `npm run typecheck`: PASS.
- `npm run build`: PASS; persiste el warning conocido de chunk grande de `OfficeScene`.
- `npm run test:e2e`: 26/26, incluido Testado en 1440×900, 1366×768 y 390×844, el tap táctil y la regresión completa de Mesa 1. Finalizó con exit code 0 y el ejecutor liberó el puerto 63382.
- `node docs/audits/gate-8f/legacy-double-event.mjs C:/Desarrollo/Defensor_gmni_reference`: el defecto del código original se reprodujo (1 clic → 2 llamadas de toggle); la implementación actual no añade ese patrón.
- SHA-256 de `DG-OFFICE-ART-LOCK-001`: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

Las pruebas fueron automatizadas con Chromium; no se realizó prueba humana. La sesión formativa continúa en memoria y se descarta al salir o recargar. El ajuste de página conserva una escala mínima de 90% en escritorio y 100% en móvil para proteger la lectura; en viewports bajos se usa desplazamiento vertical para consultar el recibo completo.

Revisión visual independiente: `PASS`; ancho disponible y legibilidad móvil resueltos. La aceptación artística humana sigue pendiente.

`GATE_8F1=PASS`

`HUMAN_VISUAL_APPROVAL=PENDING`
