# Defensor Garante — Game Architecture v1

Estado: contrato aprobado e implementado para el Golden vertical slice. Revisión de integridad cerrada en el Gate posterior a `60529bd`.

## Unidad de juego

Level → Case → Stage → Interaction → Decision → Outcome.
La actividad profesional es el juego: observar un expediente, interpretar evidencia y decidir.

OFFICE → SELECT INTERACTION → DIRECTED TRANSITION → TASK CONTEXT → STRUCTURED DECISION → REGISTER → CONSEQUENCE / FEEDBACK SEGÚN MODO → RETURN TO OFFICE / NEXT STAGE.

## Fronteras

| Capa | Responsabilidad | Implementación existente |
| --- | --- | --- |
| Domain | Case Bank, variantes, IDs, reglas, acciones esperadas, competencias, scoring, seed, progresión y acreditación | domain, cases, knowledge, engine, foundationAdapter |
| Game orchestration | Caso/etapa actuales, interacciones disponibles, transición, tarea abierta, envío, feedback y completitud | Mesa1Experience, Mesa1Controller, InteractionOverlay scheduler |
| Presentation | Oficina, avatar, cámara, materiales, tarjetas, tipografía, animación y selección visual | OfficeScene, TaskWorkspace, CaseFacts y tareas |

El dominio no conoce colores, coordenadas, cámara, animaciones ni orden visual. Labels son presentación y nunca respuestas evaluables. La presentación no determina corrección jurídica. Mantener scoring y acreditación 85/75 existentes.

## Contrato de interacción

SingleDecision selecciona un ID; MultiDecision selecciona un conjunto de IDs únicos. Ambos se validan contra el catálogo explícito de su CaseVariant, stage y grupo. La pertenencia es independiente de labels, seed y posición. No aceptar texto libre, dropdowns ni controles de formulario administrativos.

Una tarea recibe contexto del caso, stage, evidencia relevante, grupos de decisión, selecciones, modo y completitud. Emite decisiones tipadas y un evento de envío. La validación de pertenencia/multiplicidad no es evaluación jurídica. Una respuesta vacía permanece Pendiente; cualquier selección válida queda Respondido.

Reutilizar TaskWorkspace y CaseFacts. Extraer DecisionCard, DecisionGroup y DecisionCompletionIndicator de ChoiceGroup en RequestTriageTask; eliminar el ChoiceGroup duplicado en SearchAssessmentTask. Migrar una tarea por ciclo RED/GREEN. PracticeHint y StageProgress sólo se extraerán si existe duplicación real. InteractionOverlay conserva el scheduler dirigido de 520 ms y reduced motion. No crear un segundo sistema de escena/transiciones.

## Orquestación y modos

Recepción → oficina → Turnado → oficina → Búsqueda → oficina → Salida → resultado → continuidad.
Un envío válido marca la etapa, no su corrección. No desbloquear etapas por simples selecciones ni por volver a oficina. Corregir una etapa no borra historial ni reemplaza el caso silenciosamente.

Practice puede solicitar pista y revisar feedback posterior a cada registro. Evaluation usa snapshots y bundle versionados, no revela corrección durante el intento; presentación irreversible y bloqueo al cierre mediante los contratos Foundation existentes. No habilitar Evaluation con reglas de práctica ni crear reglas normativas desde labels o ejemplos sintéticos.

## Golden y criterio de entrada

Golden implementado: `SERVICIOS_CONTRATO_GOLDEN_V1` es un caso sintético separado materializado como `CaseVariant` desde `goldenContractCase.ts`. Su bundle congelado `GOLDEN_MESA1_CONTRACTS_V1` v1.1.0 está trazado a la ley estatal vigente de 2026 y el contexto institucional DRH está tipado por separado. Eligibility falla cerrado; las nueve variantes anteriores siguen `PRACTICE_ONLY`.

El Golden recorre Recepción → Turnado → Búsqueda → Salida → resultado y revisión desde la oficina. Los IDs estructurados son canónicos; las decisiones Evaluation se validan al enviar y al restaurar. El resultado otorgado, las versiones del evaluador/política y las entradas enviadas se persisten en un registro versionado; review muestra el resultado guardado sin recalcularlo. El detalle de decisiones vigentes queda en ADR 0005 y ADR 0006. `SERVICIOS_CONTRATO_V1` no fue promovido ni mezclado con el caso sintético.

## Extensiones y rendimiento

React/TypeScript/Vite/R3F/Three/Drei, Vitest y Playwright continúan. Sin nuevo motor, backend, física, XState, Redux ni IA de casos. Zustand sólo ante propagación de estado problemática medida. WebGL continúa; warning de OfficeScene >500 KB es deuda futura, no bloqueo.

Eventos conceptuales para futuros adaptadores: REQUEST_RECEIVED, DECISION_SELECTED, STAGE_COMPLETED, CASE_COMPLETED. No instalar audio. Theatre.js sólo ante dificultad demostrada de mantener OFFICE → BANDEJA → TASK. Skills específicas sólo tras aprobación visual/funcional del slice.

Triplex requiere baseline del slice verde y worktree separado spike/triplex-office; no mezclar cambios automáticamente. Probar escritorio, bandeja, archivero, biblioteca, avatar, cámara y una luz. GO si edita R3F existente, deja código mantenible y reduce iteración sin duplicar escena; NO-GO ante reescritura, código opaco, regresión de tests/Vite o dependencia sin beneficio. Registrar ADR GO/NO-GO/DEFER con evidencia.
