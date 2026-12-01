# Plan técnico — Gate 8N-A: NOMINA full process en Práctica

## Alcance

Una misión sintética aislada, reproducible y elegible para Práctica que recorre el controller existente por Recepción, Turnado y Búsqueda. Salida permanece fuera del trabajo. No se cambian controller, decisiones persistidas, scoring, Evaluación, Case Bank protegido, contratos jurídicos, oficina 3D ni variantes existentes.

## Enfoque elegido

1. **Variante experimental aislada dentro de NOMINA (elegido):** encaja en la ranura existente NOMINA dificultad 2/C2 y reutiliza la factoría de casos Practice-only. Un acceso experimental construye un intento reproducible de un solo caso sin cambiar el catálogo ni el roster habitual.
2. **Abrir Golden o cambiar su elegibilidad:** descartado porque Golden tiene elegibilidad de Práctica cerrada y no se autorizaron cambios a esa condición.
3. **Alterar controller o el perfil habitual:** descartado porque rompe los contratos y el requisito de continuidad.

La verificación de código encontró que `createMesa1Attempt` filtra por `practiceEligibility`, y `MESA1_PILOT_V1` tiene un slot NOMINA 2/C2. La variante nueva puede satisfacerlo. La factoría experimental queda fuera de `createMesa1CaseVariants`; el acceso usa el constructor normal de intentos con un perfil temporal de un único slot que conserva family/difficulty/competencies del perfil habitual. No introduce una elegibilidad alternativa ni un flujo distinto de controller.

## Cambios previstos

- `src/features/mesa1/content/caseVariants/nominaFullProcessPractice.ts` (nuevo): factoría separada de `NOMINA_FULL_PROCESS_PRACTICE_V1`; solicitud y dos constancias totalmente sintéticas. IDs `search-*`, áreas ficticias de pagos y archivo auxiliar; ficha de índice no equivale al documento subyacente. Sin `expectedDecisions` ni opciones de búsqueda señaladas como correctas.
- `src/features/mesa1/content/caseVariants/nominaFullProcessPractice.test.ts` (nuevo): identidad, Practice-only, dificultad/competencia, dos documentos, ausencia de respuestas esperadas, slot 2/C2 y aislamiento del roster habitual.
- `src/features/mesa1/application/experimentalNominaPractice.ts` (nuevo): acceso de una misión con `createMesa1Attempt`, perfil temporal de un slot NOMINA 2/C2 y semilla reproducible; el catálogo se limita a la variante seleccionada.
- `src/features/mesa1/application/experimentalNominaPractice.test.ts` (nuevo): verificación de elegibilidad y compatibilidad del constructor estándar de intentos; la prueba reside en `nominaFullProcessPractice.test.ts`.
- `src/features/mesa1/ui/Mesa1Experience.tsx`: botón separado para la misión, mantiene el recorrido de oficina ya usado por la mesa experimental, y oculta documentos `search-*` en Recepción/Turnado también para Práctica.
- `src/features/mesa1/ui/SearchAssessmentTask.tsx`: pasar la variante nueva a su escritorio experimental aislado; restringir constancias visibles a las áreas registradas en Turnado. La ruta estándar conserva `SearchDocumentDesk`.
- `src/features/mesa1/ui/ExperimentalNominaSearchDesk.tsx` y `experimentalNominaSearchDesk.css` (nuevos): carpetas por área, lector/comparador, selección de citas, tablero de hallazgos temporales con procedencia e interpretación del jugador, instrumentos de decisión vinculados a `assessment`, `searchGapIds`, `requestedAction`, revisión y recibo inmutable. Teclado, ratón y tacto; focos alternos en móvil.
- `src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx` (nuevo): evidencia condicionada por áreas, origen/cita intactos, edición del borrador, registro exacto, apuntes temporales no persistidos, lecturas y estados de solo lectura.
- `tests/e2e/nomina-full-process-search.spec.ts` (nuevo): recorrido desktop y móvil desde la entrada experimental por Recepción y Turnado hasta registro de Búsqueda, con ambas áreas y constancias futuras ocultas hasta abrir carpetas durante Búsqueda. Capturas exclusivas bajo `docs/audits/gate-8n-a-nomina-full-process/`.

Los nombres definitivos de estilos/pruebas seguirán la convención local si la inspección de componentes durante el trabajo muestra otra separación necesaria; no se editarán archivos de auditoría histórica ni arte 3D.

## Secuencia TDD

1. Escribir prueba de variante y roster; verla fallar; agregar contenido y acceso experimental; volver a ejecutar pruebas.
2. Escribir pruebas de escritorio; comprobar que fallan antes de implementarlo. Añadir el escritorio y el filtrado de evidencia por áreas sin cambiar las interfaces de decisión.
3. Añadir el E2E de la misión y sus capturas en un destino único nuevo; ejecutar solo rutas Gate 8N-A para iterar.
4. Correr la suite completa, typecheck y build. Comparar git-diff de controller, scoring, Evaluación, Case Bank/knowledge bundles, variantes históricas y oficina 3D contra el baseline previo; esos archivos deben permanecer sin modificaciones introducidas por este trabajo.

## Contrato de evidencia y actuación

Solo se registran `{ assessment, searchGapIds, requestedAction }`. Las carpetas, vínculos de citas, clasificación local (hecho expreso/lectura propia/pendiente) y apuntes son estado temporal. La revisión distingue constancia sintética, selección/interpretación del jugador y cuestiones no verificadas. Un documento subido por un área no turnada no aparece; una ruta sin constancia no se describe como búsqueda negativa. Registrar conserva la decisión original en solo lectura; cualquier nuevo intento es una nueva entrada del mecanismo existente.

## Revisión de riesgos

- El contrato actual no conserva vínculos de hallazgos/citas y el controller hace append-only. Se representan como notas temporales; no se pretende persistirlas ni editar el historial.
- Los documentos sintéticos se guardan en `CaseDefinition.documents`; el vínculo a custodio se implementa en la UI mediante IDs estables locales, sin ampliar el esquema.
- La ranura 2/C2 del perfil habitual tiene selección aleatoria; el acceso experimental reproducible usa un perfil temporal de una ranura con el constructor estándar. La Práctica ordinaria no cambia.
- Evidencia no turnada se mantiene oculta. Constancia B solo documenta una entrada de índice y una ubicación pendiente, no el contenido ni la disponibilidad del documento referido.
- Ninguna selección recibe una corrección o valoración jurídica automática. La evidencia y opciones son materiales ficticios del ejercicio.

## Verificación esperada

Pruebas unitarias de contenido, selección por área y payload inalterado; E2E de flujo de cuatro pantallas de misión hasta Búsqueda, con capturas desktop/móvil; `npm test`, `npm run typecheck`, `npm run build` y `npm run test:e2e`. Las pruebas demuestran comportamiento técnico; la comprensión/jugabilidad permanece para revisión humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.
