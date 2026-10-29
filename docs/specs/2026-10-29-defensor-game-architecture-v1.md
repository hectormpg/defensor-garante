# Defensor Garante — Game Architecture v1

Estado: contrato aprobado; implementación incremental. Baseline: f90bb91.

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

Candidato: SERVICIOS_CONTRATO_V1. Mantener un expediente longitudinal con evidencia por etapa. El caso actual contiene contrato identificado por área/año y formato electrónico, pero no identifica las áreas concretas del catálogo ni una constancia de búsqueda verificable. Las nueve variantes son PRACTICE_ONLY, sin reglas normativas. SERVICIOS_BUSQUEDA_INSUFICIENTE_V1 aporta otra situación de búsqueda, no prueba que sea el mismo expediente.

Se requiere contenido explícito aprobado para áreas y búsqueda del candidato y reglas/acciones esperadas vinculadas a fuentes verificadas antes de un golden Evaluation. No concatenar variantes ni atribuir al contrato los hechos de otro caso. La arquitectura puede avanzar sin cambiar elegibilidad; el slice completo no puede declararse validado hasta resolver esa dependencia.

## Extensiones y rendimiento

React/TypeScript/Vite/R3F/Three/Drei, Vitest y Playwright continúan. Sin nuevo motor, backend, física, XState, Redux ni IA de casos. Zustand sólo ante propagación de estado problemática medida. WebGL continúa; warning de OfficeScene >500 KB es deuda futura, no bloqueo.

Eventos conceptuales para futuros adaptadores: REQUEST_RECEIVED, DECISION_SELECTED, STAGE_COMPLETED, CASE_COMPLETED. No instalar audio. Theatre.js sólo ante dificultad demostrada de mantener OFFICE → BANDEJA → TASK. Skills específicas sólo tras aprobación visual/funcional del slice.

Triplex requiere baseline del slice verde y worktree separado spike/triplex-office; no mezclar cambios automáticamente. Probar escritorio, bandeja, archivero, biblioteca, avatar, cámara y una luz. GO si edita R3F existente, deja código mantenible y reduce iteración sin duplicar escena; NO-GO ante reescritura, código opaco, regresión de tests/Vite o dependencia sin beneficio. Registrar ADR GO/NO-GO/DEFER con evidencia.
