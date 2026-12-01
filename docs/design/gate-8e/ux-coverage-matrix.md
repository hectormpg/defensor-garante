# Cobertura UX de Mesa 1

## Leyenda

- **C8.2:** `GoldenReceptionDesk` y `DocumentAnnotations` de la vertical slice Recepción Golden.
- **Tradicional:** tarea actual con documento/contexto y controles estructurados dentro de `TaskWorkspace`; aún no adopta el escritorio C8.2.
- **Condicional:** catálogo y estado efectivo dependen de bundle/versionado y elegibilidad actual; no implica que toda variante de esa familia sea seleccionable.
- **Registrado E:** decisión de Evaluación restaurada desde el controller; se presenta bloqueada/read-only.
- **Histórico:** revisión del resultado final persistido y restaurado; no es un borrador reabrible.

## Casos y modos disponibles

| Familia / variante | Datos | Práctica | Evaluación | Nota de estado |
|---|---|---|---|---|
| Golden INTRODUCTORY (`SERVICIOS_CONTRATO_GOLDEN_V1`) | Expediente sintético; elegibilidad depende de bundle y validator | Aparece sólo si forma parte del roster de práctica elegido | Aparece sólo si el candidato pasa `evaluateMesa1CaseEvaluationEligibility` | `purpose` identifica INTRODUCTORY. Compartir el shell no debe convertirlo en una afirmación de validez jurídica general |
| Foundational (`BECA_APOYO_FOUNDATIONAL_V1`) | Actores, programa, evidencia y reglas sintéticos; elegibilidad con readiness transversal Search→Response | Condicional al bundle/roster de la sesión | Condicional a bundle congelado, reglas aprobadas y readiness | Si sólo es candidato, no se ofrece como Evaluación |
| Triplex (`mesa1-triplex-obra-valle-encino`) | Datos sintéticos; recuperaciones/evidencias condicionadas | Condicional al bundle/roster | Condicional a bundle congelado, reglas y relaciones causales validadas | No inferir disponibilidad por el nombre de familia |
| Variantes sintéticas de práctica | 9 variantes base en grupos nómina, servicios profesionales y beca/apoyo | Practice-only desde `createPracticeOnlyVariant` | No elegibles por defecto (`PRACTICE_ONLY`) | Incluyen ejercicios básicos, multiarea y de evidencia insuficiente; familiarización/práctica, no validación profesional |
| Otros candidatos o versiones | Dependen de los bundles actuales/históricos | Sólo si el roster los incluye | Sólo si validator y catálogo los admiten | Cualquier expansión requiere mirar catálogo vigente, no una lista estática en UX |

El producto muestra Práctica y Evaluación como modos separados. Evaluación se construye desde `getEligibleMesa1EvaluationCases`; no equivale a habilitar todas las variantes del banco. El catálogo vigente puede cambiar junto con bundles elegibles. Los casos son sintéticos, incluso cuando reglas y criterios están aprobados para una evaluación formativa; no son expedientes reales.

## Modo × caso × etapa

| Modo / familia | Recepción | Turnado | Búsqueda | Salida |
|---|---|---|---|---|
| Práctica / Golden | **C8.2** si Golden está en el roster: documento anotable, herramientas, notas, revisión y diálogo de registro. Puede aparecer la orientación general permitida por el estado actual | **Tradicional:** `RoutingTask` y opciones de áreas; documento/hechos en `TaskWorkspace` | **Tradicional:** `SearchAssessmentTask`, evidencia, faltantes y, cuando corresponda, recuperación | **Tradicional:** `ResponseDecisionTask`; opciones limitadas por `caseState` |
| Evaluación / Golden INTRODUCTORY | **C8.2 en modo EVALUATION:** mismo shell, sin feedback jurídico anticipado; registro bloquea la decisión | **Tradicional**, opciones estructuradas, evidencia posterior oculta según el flujo | **Tradicional**, evaluación registrada y/o recuperación conforme al controller | **Tradicional**, cierre sólo cuando controller permite finalizar |
| Práctica / Foundational | **Tradicional**; no está cubierto por la condición actual `caseId === servicios-contrato-golden-v1` | **Tradicional** | **Tradicional**; objetivo del caso exige comparar evidencia por ciclo disponible | **Tradicional** |
| Evaluación / Foundational | **Tradicional**, si variant y bundle pasan elegibilidad | **Tradicional** | **Tradicional** | **Tradicional** |
| Práctica / Triplex | **Tradicional** | **Tradicional** | **Tradicional**, evidencia condicional y recuperación | **Tradicional** |
| Evaluación / Triplex | **Tradicional**, si el caso satisface eligibility/readiness | **Tradicional** | **Tradicional**; recuperación y evidencia condicionada son parte del workflow | **Tradicional** |
| Práctica / otras variantes sintéticas | **Tradicional** | **Tradicional** | **Tradicional** | **Tradicional** |
| Evaluación / variante sintética práctica-only | No disponible en catálogo | No disponible | No disponible | No disponible |

“Tradicional” describe la UI actual; no es una valoración de la calidad del control de dominio. Los componentes de tarea y el controller siguen funcionando para todas las combinaciones elegibles.

## Etapa × estado × superficie

| Etapa | Pendiente / bloqueada | En proceso (borrador) | Registrada | Revisión histórica |
|---|---|---|---|---|
| Recepción | Oficina indica siguiente acción y motivo de bloqueo; no se puede acceder antes de la progresión disponible | Golden: C8.2, selecciones y anotaciones locales; resto: `RequestTriageTask` tradicional | Evaluación: valores reconstruidos desde decisión, bloqueados; Práctica registra y pasa a `FEEDBACK` | `ResultReview` puede abrir etapa en lectura si hay resultado final; sin reabrir edición |
| Turnado | Oficina/controller decide disponibilidad; texto de estado actual | `RoutingTask` tradicional; áreas seleccionadas como borrador | E: decisión guardada/read-only; Práctica: feedback de decisión registrado y progreso | Revisión del stage desde registro final |
| Búsqueda | Puede estar bloqueada hasta registrar etapas previas; recuperación depende de evaluación de suficiencia | `SearchAssessmentTask` tradicional; documentos condicionales no se exponen antes de la acción correspondiente | Assessment y posible acción de recuperación son decisiones del controller; E bloquea al registrar | Revisión del stage registrado; sin mostrar evidencia que no pertenezca al registro/progresión histórica |
| Salida | Bloqueada mientras falten Recepción, Turnado o Búsqueda; opciones también dependen de `caseState` | `ResponseDecisionTask` tradicional | E: registro bloqueado; la finalización sólo se habilita cuando `canFinalizeEvaluation()` es true. Práctica: resultado/feedback del caso | `ResultReview` y decisiones inmutables; retorno a la oficina es sólo navegación de revisión |

### Distinciones observadas

- En Evaluación, `Mesa1Experience` vuelve a construir borradores desde decisiones guardadas, pasa `locked/submitted` y persiste el intento activo. Las etapas se desbloquean por progreso controller-derived.
- En Práctica, el submit actual evalúa la decisión y muestra `FEEDBACK`; no es el mismo flujo continuo ni un registro histórico de Evaluación.
- `GoldenReceptionDesk` sólo se acopla en `TaskWorkspace` para `INBOX` + case ID Golden. Turnado, Búsqueda, Salida y otras Reception no tienen este shell.
- El estado de anotaciones de C8.2 vive mientras la Recepción está abierta; no se debe dibujar como dato persistido en carpeta/historial.
- Los resultados finalizados se restauran y muestran en `ResultReview`; no se deben reconstruir a partir del estado visual del escritorio.

## Lecturas base

`TaskWorkspace.tsx`, `GoldenReceptionDesk.tsx`, `RequestTriageTask.tsx`, `RoutingTask.tsx`, `SearchAssessmentTask.tsx`, `ResponseDecisionTask.tsx`, `Mesa1Experience.tsx`, `Mesa1Controller.ts`, `mesa1EvaluationProgress.ts`, `goldenEvaluation.ts`, `evaluationCaseEligibility.ts`, `caseVariants/index.ts`, los constructores Foundational/Triplex y pruebas de elegibilidad correspondientes.
