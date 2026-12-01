# Matriz de reutilización conceptual de AI Studio

**Referencia auditada:** `https://github.com/hectormpg/Defensor_gmni`, commit `a46623138de15472696a136cbb27c464b780a501`.
**Clasificación:** recomendación de patrones; no autorización para copiar código ni contenido.

| Componente original | Mecánica/patrón observado | Destino posible | Recomendación | Límites |
|---|---|---|---|---|
| `DocumentViewer.tsx` | Documento temático sobre escritorio, controles zoom/ajustar, paginación/continuo en ciertos dossiers; selección de campos y regiones por drag | Visor documental común: identidad de documento, controles de lectura | **Adaptable** para Mesa 1 en presentación/lectura; interacción de selección sólo se puede reconsiderar para Testado | No portar canvas/handlers de drag a Mesa 1. Mantener documentos/contratos del Case Bank; prueba de interacción original no reemplaza una evaluación de accesibilidad |
| `DocumentFieldInteractive.tsx` | Campo texto/imagen con botón, etiqueta semántica y overlay de testado; estado cambia vía click; review badge muestra evaluación | Exclusivo futuro módulo de Testado, como referencia de representación de imagen/etiqueta | **Requiere rediseño** | Su click comparte `onToggle` con ruta `onMouseUp` del visor; el doble toggle es riesgo inferido, no reproducción probada. No usar para respuestas ni campos de Mesa 1 |
| `DeskToolbar.tsx` | Plumón, deshacer, lupa/práctica, reiniciar, contador/tiempo, envío a comité y aviso de seguridad en práctica | Conceptos de herramienta activa/deshacer pertenecen a Testado; estructura de acciones contextual informa la barra compartida | **Adaptable** | No trasladar Lupa, conteos, lógica de modo, mensajes jurídicos, reloj ni comando “Enviar a comité”. En Mesa 1 cada rail muestra acción propia de su estación |
| `DossierTurnTransitionModal.tsx` | Carpeta/folio, conteo, sello animado y confirmación de transición hacia comité | Recibo de transición de un registro de etapa puede inspirar continuidad | **Requiere rediseño** | El sello institucional, “turno oficial” y trámite de comité modelan flujo del producto anterior. No imitar autoridad ni resultado hasta que el controller actual confirme |
| `ClueModal.tsx` | Orientación por dato asociada a `field.clue`, limitada en práctica por contador | No recomendado como componente/copy; la superficie contextual de ayuda de Mesa 1 queda separada | **No recomendable** | Sus pistas, campos, fundamento y consumo de cupo están ligados al dominio de Testado y no prueban aprobación para Mesa 1. Sólo mostrar orientación del bundle que esté autorizada para ese caso/modo |
| `CommitteeChallenge.tsx` | Reto de opción única tras selección, revela correcto/incorrecto y comunica puntuación/competencia | Ninguno en Mesa 1 actual | **No recomendable** | No migrar test, comité, rúbrica, feedback inmediato, preguntas, criterios ni score |
| `EvaluationSummary.tsx` | Resultado de un dossier, métricas ponderadas, errores por campo, selección para navegar al documento y continuación | Interacción de navegar de feedback a etapa/documento puede inspirar `ResultReview` | **Adaptable** sólo como patrón de orientación entre resumen y evidencia | No importar fórmulas, porcentajes, severidades, copy jurídico o datos. Mantener resultado/causalidad inmutables de Mesa 1 |
| `GlobalResults.tsx` | Agregados de varios dossiers, puntuaciones por dimensión, reinicio, lista de casos y acceso a certificado | Visualización agrupada como patrón, si una futura pantalla requiere varios resultados | **Requiere rediseño** para el producto actual; no se usa como plantilla de evaluación única | Semántica de score, dimensiones, reinicio/identidad y certificar no pertenecen al contrato actual |
| `Certificate.tsx` | Documento imprimible con nombre, institución, puntaje y afirmación de conclusión | Ninguno | **No recomendable** | No crear constancias, certificación ni afirmaciones de competencia desde una referencia estética |

## Adecuación por producto

| Patrón | Mesa 1 | Futuro Testado |
|---|---|---|
| Documento con identidad de pieza, folio y navegación legible | Sí, adaptar al `CaseDefinition`/documentos actuales | Sí, lector de fuente e imágenes originales |
| Zoom/ajustar/paginación | Aplicar si el documento actual lo necesita; no copiar controles sin evaluar legibilidad | Probablemente útil para imágenes/documentos extensos; validar bajo zoom y móvil |
| Drag para seleccionar campos | No: la decisión es estructurada por etapa; las notas de Gate 8C.2 siguen siendo selección textual manual | Sólo si pasa rediseño de interacción, accesibilidad, doble-evento y edición de sobretestado |
| Toggle visible/oculto y etiqueta semántica | No: no corresponde a Recepción/Turnado/Búsqueda/Salida | Es parte central del concepto, pero sólo con etiqueta y dominio autorizados |
| Deshacer | La edición del borrador es vía controles de cada decisión y cancelación/revisión; no un undo global | Sí como historial reversible de marcas previo a registro, rediseñado |
| Hints/clue count | Sólo guía autorizada actual, sin heredar contador ni criterios antiguos | No trasladar automáticamente; guías y contenido requieren aprobación específica |
| Sello/transición | Recibo sobrio después de éxito, con mensaje derivado de estación/controller | No para Testado sin requerimiento propio |
| Resultado cuantificado | Sólo lo que emite el resultado Mesa 1 vigente | No migrar score ni criterio de AI Studio |

## Riesgo de doble activación: precisión de la conclusión

En el código del original, `DocumentViewer` instala `onMouseDown` y `onMouseUp` en el contenedor documental. `handleMouseUp` clasifica cualquier movimiento con deltas menores de 6 px como clic y llama `onToggleField(fieldId)` si `elementFromPoint` encuentra `[data-field-id]`. El botón de campo también recibe el `click`; su `handleClick` hace `stopPropagation()` y llama `onToggle(field.id)`. `App.handleToggleField` hace toggle sobre un `Set` con actualizadores funcionales.

Este recorrido **sugiere fuertemente** que un clic normal puede pedir dos toggles (mouseup del padre y click del botón) y dejar el campo en su estado original, además de agregar dos entradas al historial de undo. Sin embargo, esta matriz no contiene una prueba aislada de la secuencia real en el renderer, por lo que el defecto sigue **NO PROBADO**. No presentar como verificado hasta un test específico que monte los componentes originales y registre invocaciones/estado final con secuencia real de navegador.

## Límite de procedencia

“Reutilización” en este documento significa tomar ideas de interacción/jerarquía para una especificación nueva. No implica copiar archivos, estilos Tailwind, assets, reglas, estructura de datos, servicios o dependencias. Antes de reutilizar código, verificar licencia, dependencias, historial/autoría y contratos completos en una fase independiente.
