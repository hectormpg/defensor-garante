# Hoja de observación — plantilla vacía

Duplicar esta hoja sólo cuando se autoricen y realicen sesiones. Los espacios vacíos significan sin datos. No completar con capturas automatizadas ni con expectativas del observador.

## Contexto de sesión

ID seudónimo: ______ · Fecha: ______ · Moderador/observador (rol o código): ______

Versión del protocolo: ______ · Commit documental: ______ · Plaza P01/P02/P03: ______

Identificar la sesión real con P01-S01, P02-S01 o P03-S01 cuando comience bajo consentimiento; un eventual nuevo encuentro aumenta el sufijo. No prellenar fecha, tiempos, datos o resultados de una persona aún no participante.

HEAD real: ______ · Navegador/versión: ______ · Dispositivo/viewport: ______

Entrada usada (ratón/táctil/teclado/tecnología de asistencia): ______

Capacitación reciente (categoría): ______ · Familiaridad digital declarada: ______

Consentimiento para participar: ______ · Grabación autorizada por separado: ______

Perfil de prueba preparado: ______ · Incidencias de entorno: ______

Tipo de sesión (CORE / EXTENSION): ______ · Exposición previa al juego (sí/no y tareas): ______

Información de uso/acceso/conservación explicada: ______ · Aceptación y momento: ______

No recoger firma o identidad en esta hoja. Mantener cualquier registro de contacto separado de las observaciones, con acceso restringido al responsable acordado. Usar códigos de sesión para cualquier vínculo necesario.

## Registro por tarea

Usar las mismas columnas en [task-results.csv](task-results.csv). Una fila por sesión y tarea. Inicio y fin son marcas relativas al comienzo de sesión; `active_seconds` excluye pausas externas. El tiempo con ayuda se conserva como parte de la interacción y se identifica mediante `help_level`.

En CORE, T06–T09 se registran NOT_RUN con motivo «fuera del núcleo». En T04 registrar en `observed_actions` los subpasos expuestos y omitidos: cita, retorno y edición son el núcleo; vínculo y retirada son opcionales. El resultado de T04 no acredita operaciones que no se probaron.

| ID | Qué observar | Señal de logro de interfaz; independiente de corrección jurídica |
|---|---|---|
| T01 | Explicación espontánea de modos, bloqueo, feedback y recarga | Distingue finalidad y expectativas; registrar cada dimensión por separado. |
| T02 | Descubrimiento de la estación inicial y razón de bloqueos | Llega a Recepción y expresa el siguiente paso disponible. |
| T03 | Lectura, cambios Documento/Herramientas, notas espontáneas | Consulta el documento y conserva su borrador al alternar; anotar si descubre notas sin indicación. |
| T04 | Cita, nota, retorno y edición; retirada y vínculo opcionales | Guarda, recupera y edita una nota; no penalizar sondeos opcionales omitidos. |
| T05 | Cuatro valoraciones, edición, cancelación y compromiso de registro | Revisa, cancela conservando borrador y confirma conscientemente; comprende el bloqueo posterior. |
| T06 | Orientación, acceso a etapas y finalización | Completa el flujo y reconoce el cierre; no exige puntuación determinada. |
| T07 | Resultado, detalle secundario y review-only | Explica lo que efectivamente muestra el producto y reconoce revisión bloqueada. |
| T08 | Recarga, recuperación del resultado y revisión | Encuentra su resultado y una decisión conservada. |
| T09 | Uso profesional de hechos, evidencia y feedback Foundational | Completa o avanza con su criterio; describe resultado propio. Relación causal sólo si se mostró. |

Por cada tarea registrar:

- ID: ____ · Inicio: ____ · Fin: ____ · Pausas externas (segundos/motivo): ____
- Resultado: ____ · Ayuda máxima A0–A3: ____ · Intervenciones exactas y momento: ____
- Acciones observadas y ruta: ____ · Retrocesos/clics sin efecto: ____
- Cita textual breve (si se registró literalmente): ____
- Evidencia autorizada y marca temporal: ____
- Interpretación del observador, separada de la observación: ____
- Problema candidato y alcance: ____ · Evidencia contraria/explicación alternativa: ____

Resultados permitidos: `INDEPENDENT` (logro con A0), `ASSISTED` (logro tras A1–A3), `NOT_COMPLETED` (intentada sin logro), `INTERRUPTED` (pausa definitiva o agenda), `NOT_RUN` (no iniciada), `NOT_APPLICABLE` (condición ausente). Explicar siempre el motivo de los tres últimos. No usar `INDEPENDENT` si hubo ayuda posterior al inicio.

Sondeos N de verbalización neutral: registrar texto y momento en `help_notes`, diferenciados de A1–A3. `help_level=A0` puede coexistir con N si no aportó orientación. Una interpretación se guarda en `observer_interpretation`; `observed_actions` contiene únicamente hechos observables.

## Observaciones transversales

Registrar episodios con su tarea, momento, acción y efecto:

| Dimensión | Pregunta de observación |
|---|---|
| Oficina jugable | ¿Encuentra estaciones y las relaciona con trabajo profesional? |
| Avatar y transiciones | ¿Aportan continuidad, desorientan, producen espera o malestar? |
| Documento y notas | ¿Vuelve a una cita para sustentar su razonamiento o sólo cumple la tarea dirigida? |
| Selección y registro | ¿Distingue borrador, selección, revisión y decisión irreversible? |
| Avance | ¿Sabe qué terminó y cómo continuar? |
| Feedback | ¿Comprende causa, consecuencia y orientación sin confundir la traza con el mensaje principal? |
| Accesibilidad | ¿Hay barreras de foco, lectura, teclado, tacto, zoom o tecnología de asistencia realmente utilizada? |

No inferir emociones por gestos aislados ni atribuir tiempos de lectura sin observarlos. Separar fallo técnico, fricción de interfaz, dificultad de contenido y falta de conocimiento. Si se desconoce la causa, marcarla como pendiente.
