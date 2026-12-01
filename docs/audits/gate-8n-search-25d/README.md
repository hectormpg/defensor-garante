# Gate 8N — Resultado y límite de elegibilidad

**Estado:** Búsqueda experimental detenida antes de implementar la escena. Solo se aplicaron correcciones acotadas a la mesa Gate8M autorizadas en el plan. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Impedimento para Búsqueda

La solicitud aprobó una misión independiente `SERVICIOS_CONTRATO_GOLDEN_V1` en Práctica únicamente si ya era elegible conforme al controller. La inspección de contenido y roster detectó que la variante Golden declara `practiceEligibility: false`; también lo hacen Foundation y Triplex, los otros casos con textos de búsqueda. Los casos que actualmente pueden integrar Práctica no aportan respuestas de área verificadas. Nomina (`NOMINA_DIRECT_ROUTING_V1`) permanece separada y no contiene esas constancias.

Con la precondición ausente, no se creó una ruta alterna, no se cambió elegibilidad, Case Bank, modelo de decisión ni controller, y no se construyó Búsqueda. No se inventaron documentos o resultados. Para volver a esta integración se requiere autorizar y revisar una variante sintética independiente, elegible para Práctica según las reglas vigentes, con constancias de ejercicio y procedencia editorial aprobadas. Alternativamente, un cambio al modelo de elegibilidad requeriría una autorización específica; esta entrega no lo propone como cambio implícito.

## Correcciones Gate8M incluidas

- Recepción ofrece controles locales **Solicitud / Ficha** en móvil. Ocultan el panel no enfocado, conservan misión y navegación, funcionan con teclado y tacto, y no añaden estado al controller.
- El encabezado de misión evita colisiones a 320 px; el panel de misión usa el ancho disponible en móviles muy estrechos para reducir saltos y altura.
- Turnado compara en un bloque de procedencia las citas literales **Solicitud original** y **Ficha registrada en Recepción**. El periodo recibido permanece intacto. La nota se identifica como integridad textual, no valoración jurídica, tanto en el documento como en la revisión.
- La revisión deja más espacio visible para comparar los dos fragmentos antes de confirmar.
- Las pruebas E2E previas de Recepción móvil se adaptaron al control de foco explícito. Los recorridos desktop y estándar conservan sus rutas.

No se alteraron controller, scoring, contratos de decisiones, Case Bank, Evaluación, Testado, reglas ni arte maestro de la oficina.

## Verificación ejecutada

- Vitest: **376/376** pruebas, 68 archivos.
- Gate8N focalizado: **3/3** pruebas E2E (foco táctil/teclado a 320 px, comparación desktop y móvil del periodo en la revisión).
- Gate8L/Gate8M táctil corregido: **3/3** pruebas focalizadas; quedaron incluidas en la siguiente suite global.
- Playwright completo: **81/81** pruebas con un worker.
- TypeScript: `tsc --noEmit`, correcto.
- Build Vite: correcto en la verificación final. No se cambió el arte maestro ni se abordó el code splitting.
- Integridad: **68/68** hashes del baseline Gate8M coinciden. Los manifiestos Gate8M y Gate8L mantienen sus hashes previos. Las pruebas completas se ejecutaron con respaldo de las auditorías previas y se restauraron exactamente al terminar; las capturas de este Gate se guardaron en una ruta nueva.
- Paridad de decisiones: el código de submit de Turnado y los tests siguen comprobando que el payload solo contiene `selectedAreaIds`; la comparación del periodo se deriva para presentación y no se persiste.

Las pruebas automatizadas no aprueban la comprensión o jugabilidad humana. Esta entrega se detiene para revisión.

## Evidencia visual nueva

Todas las capturas son PNG reales de Playwright; dimensiones y SHA-256 están en [evidence-manifest.json](evidence-manifest.json). La referencia visual aprobada para Defensor Garante se conserva en la capa 2.5D de escritorio, misión y documentos; Recepción añade una adaptación móvil deliberada entre solicitud y ficha. La comparación de Turnado aparece dentro del documento de revisión. No se usaron las referencias como fondos estáticos ni se modificó la oficina 3D.

- [Recepción móvil, solicitud, 320 px](gate8m-corrections/evidence/01-recepcion-movil-inicial-320.png)
- [Recepción móvil, ficha enfocada, 320 px](gate8m-corrections/evidence/02-recepcion-movil-ficha-320.png)
- [Recepción desktop, solicitud completa](gate8m-corrections/evidence/03-recepcion-desktop-inicial.png)
- [Turnado desktop, revisión comparativa del periodo](gate8m-corrections/evidence/04-turnado-desktop-revision-periodo.png)
- [Turnado móvil, revisión comparativa del periodo](gate8m-corrections/evidence/05-turnado-movil-revision-periodo-390.png)

## Alcance de aprobación

`HUMAN_GAMEPLAY_APPROVAL=PENDING`. No se implementaron Turnado nuevo, Búsqueda ni Salida. Detenerse aquí para revisión humana.
