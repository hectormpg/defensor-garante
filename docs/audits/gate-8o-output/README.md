# Gate 8O — Salida 2.5D experimental

**Estado:** candidata a revisión visual y funcional.  
**`HUMAN_GAMEPLAY_APPROVAL`:** `PENDING`.  
**Alcance:** `NOMINA_FULL_PROCESS_PRACTICE_V1` (`NÓMINA 2/C2`) en Práctica. No se implementó Salida para otros casos, Evaluación ni Testado.

## Implementación

La oficina conserva la regla existente de acceso: Salida se habilita después de registrar Recepción, Turnado y Búsqueda. Ese acceso no equivale a que el expediente esté listo para una respuesta sustantiva.

La mesa experimental presenta el expediente y actuaciones guardadas, las constancias sintéticas procedentes únicamente de las áreas turnadas, y una bandeja de preparación sobre una superficie 2.5D. Los controles de enfoque permiten alternar expediente, documentos y bandeja; en móvil se muestra una zona principal por vez. Cada constancia indica el material y procedencia de ejercicio.

### Continuidad de Búsqueda

- `INSUFFICIENT` + `REQUEST_ADDITIONAL_SEARCH` se proyecta como `SEARCH_IN_PROGRESS`. La bandeja ofrece únicamente las opciones que ya permite ese estado: `REQUEST_ADDITIONAL_SEARCH` y `CONTINUE_TO_MESA2`. No afirma que la ampliación se haya ejecutado; advierte que no hay una actuación posterior de ampliación registrada en el expediente.
- `UNCLEAR` + `CLARIFY_SEARCH_RECORD` conserva el expediente consultable y deja visible “Aclaración pendiente”. La bandeja no ofrece decisiones ni permite registrar Salida. Esta limitación es intencional: el controller actual no registra el resultado de la aclaración ni una nueva constancia que permita determinar si quedó atendida. Una evolución posterior requerirá un estado y evidencia autorizados; no se sustituyó por búsqueda adicional ni se inventó una respuesta.
- `SUFFICIENT` permite las opciones del estado existente `RESPONSE_READY`. Combinaciones distintas de las anteriores dejan el expediente consultable y la bandeja bloqueada; la vista no infiere preparación.

La revisión y el registro usan el payload de decisión existente `{ outcome, targetLevel }`. La instrucción mostrada es temporal y descriptiva. No se persisten citas, notas ni texto nuevo. Tras registrar, la mesa muestra la decisión guardada en solo lectura. No afirma envío de respuesta, anexado, notificación ni entrega. La decisión sigue siendo del jugador; no hay precarga automática.

El controller sí recibe el registro normal de Salida en Práctica. Esta capa experimental conserva al jugador en la mesa de solo lectura tras registrar, sin ejecutar la retroalimentación/scoring de práctica para esta estación.

## E2E y capturas

El spec completo [nomina-full-process-output.spec.ts](../../../tests/e2e/nomina-full-process-output.spec.ts) recorre Recepción → Turnado → Búsqueda → Salida en desktop y móvil. También verifica áreas destinatarias, procedencia de constancias, revisión, resultado guardado, estado `UNCLEAR` sin registro y ausencia de desbordamiento horizontal.

Corridas aprobadas, reservadas en directorios exclusivos y con manifiesto SHA-256:

- Desktop: [capturas](evidence/2026-11-13T18-14-19.695Z-8cd4de0d-ec2d-47e1-baaf-5272c5a2ad80/). Incluye `09-salida-inicial-desktop.png`, `09b-salida-documentos-desktop.png`, `10-salida-revision-desktop.png` y `11-salida-registrada-solo-lectura-desktop.png`.
- Mobile, aclaración pendiente: [capturas](evidence/2026-11-13T18-14-19.695Z-8cd4de0d-ec2d-47e1-baaf-5272c5a2ad80/). Incluye `09-salida-inicial-mobile-unclear.png`, `09b-salida-documentos-mobile-unclear.png` y `10-salida-aclaracion-pendiente-mobile.png`.
- Mobile, actuación registrada por tacto: [capturas](evidence/2026-11-13T18-14-19.673Z-cbb79593-5ad0-4591-bb14-86ed1cd64748/). Incluye `09-salida-inicial-mobile-search-pending.png`, `10-salida-revision-mobile-search-pending.png` y `11-salida-registrada-solo-lectura-mobile-search-pending.png`.

`reserveEvidenceDirectory` creó una carpeta nueva por worker. Las carpetas de intentos fallidos anteriores se conservaron sin modificar. No se reconstruyó evidencia histórica.

## Verificación

- `npm test`: 73 archivos, 398 pruebas aprobadas.
- `npm run typecheck`: aprobado.
- `npm run build`: aprobado; Vite reportó su aviso habitual de chunk mayor a 500 kB.
- `npm run test:e2e -- tests/e2e/nomina-full-process-output.spec.ts`: 3/3 pruebas aprobadas (desktop, mobile con registro táctil y mobile con aclaración pendiente).
- `npm run test:e2e -- tests/e2e/mesa1-golden-evaluation.spec.ts tests/e2e/mesa1-foundational-evaluation.spec.ts tests/e2e/mesa1-evaluation.spec.ts tests/e2e/mesa1-triplex-evaluation.spec.ts --workers=1`: 7/7 pruebas aprobadas.

El E2E de Foundation tenía locators obsoletos: las constancias son encabezados consultables, y la decisión de búsqueda guardada se expresa en una opción accesible. Se actualizaron esos assertions y el helper compartido para confirmar solo cuando aparece el diálogo de Práctica. No se cambió runtime de Foundation, Golden, Triplex ni Evaluación.

## Límites de esta candidata

- `UNCLEAR` permanece bloqueado en Salida hasta que exista una decisión/evidencia autorizada que resuelva la aclaración. No es una respuesta jurídica ni una validación.
- `REQUEST_ADDITIONAL_SEARCH` sigue siendo una solicitud registrada, sin búsqueda ampliada ni constancia posterior.
- Las citas temporales de Búsqueda no están en el contrato persistido; la mesa solo presenta documentos sintéticos que existen y fueron turnados.
- Las pruebas automatizadas no declaran aprobación humana de jugabilidad.

**Sin merge. Revisión humana pendiente.**
