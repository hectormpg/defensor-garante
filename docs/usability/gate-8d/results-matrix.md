# Matriz de resultados — reglas de uso futuro

**HUMAN_TESTING=NOT_STARTED.** Los CSV asociados contienen sólo encabezados. No hay resultados, tasas, hallazgos humanos ni veredicto de usabilidad.

## Archivos y diccionario

### participant-plan.csv — planificación de tres plazas

P01 (PILOT), P02 y P03 (FOLLOWUP) son reservas sin personas asignadas. Las tres filas no son resultados. `protocol_version` fija DG-G8D-1.0.0; `execution_status` es NOT_STARTED para P01 y WAITING_FOR_PILOT_REVIEW para P02–P03. Las demás celdas están vacías intencionalmente.

Trabajar sobre una copia después de autorización. `session_id` enlaza con los CSV de tareas y preguntas y con la hoja que registra versión y commit; `actual_product_head`, `actual_device` y `actual_viewport` reflejarán condiciones reales. Los seis campos desde `tools_discovery` hasta `navigation_difficulty` recogerán sólo una síntesis descriptiva sustentada por evidencia: usar «no observado» con motivo cuando corresponda, sin convertirlo en fallo. `observations_ref` y `interpretations_ref` mantienen por separado fuentes y análisis. `pilot_review_decision` permanece vacío hasta que el supervisor revise datos reales de P01; cualquier nueva versión se documenta conforme a [protocol-version.md](protocol-version.md).

Los IDs de plaza son únicos. Una persona no se duplica para completar tres filas. P01–P03 son seudónimos operativos, sin garantía de anonimato si existen grabaciones o contactos; éstos se custodian por separado. No prellenar fechas, tiempos, respuestas, personas ni conclusiones.

### task-results.csv

Una fila por `session_id` y `task_id` (T01–T09), incluso para tareas omitidas en una sesión efectivamente iniciada.

| Campo | Uso |
|---|---|
| session_id | Código seudónimo; sin identidad personal. |
| session_type, prior_exposure | CORE / EXTENSION; exposición previa en categorías o IDs de tareas, sin identidad. Separar sesiones con aprendizaje previo. |
| product_head, device, viewport, input_method | Condiciones reales de exposición. |
| task_id | ID de la tarjeta entregada. |
| outcome | INDEPENDENT / ASSISTED / NOT_COMPLETED / INTERRUPTED / NOT_RUN / NOT_APPLICABLE. |
| start_offset_s, end_offset_s, external_pause_s, active_seconds | Segundos relativos; activo = fin − inicio − pausa externa. Vacíos si no se midió o no se inició. |
| help_level, help_notes | Ayuda máxima A0–A3 y contenido/momento de intervenciones. |
| observed_actions, participant_quote | Acción observable y declaración literal, en campos separados. No inventar una cita a partir de una paráfrasis. |
| observer_interpretation | Hipótesis del observador, separada de acciones, citas y ayudas. |
| evidence_ref | Referencia autorizada a nota, captura o tiempo de grabación; nunca ruta con identidad personal. |
| limitation_reason | Omisión, interrupción, falta de medición o condición no aplicable. |

### questionnaire-results.csv

Una fila por sesión y pregunta Q01–Q16. `response` admite 1–5 para Q01–Q10; `NO_LO_PROBE`, `NO_APLICA` o `SIN_RESPUESTA` para faltantes. `NOT_ASKED` identifica una pregunta no administrada y no equivale a rechazo. Q11–Q16 usan texto libre o esos códigos. `comment` conserva aclaraciones y motivo de omisión; `evidence_ref` identifica la fuente autorizada. No convertir códigos en valores numéricos. En CORE el conjunto administrado previsto es Q01, Q02, Q03, Q04, Q05, Q10 y Q12; el resto se codifica NOT_ASKED.

### findings.csv

Una fila por hallazgo sustentado en observaciones futuras; no prellenar problemas previstos como si hubieran ocurrido.

| Campo | Uso |
|---|---|
| finding_id, task_ids, screen_interaction | Identificador estable y punto del recorrido. |
| observed_problem, player_impact | Conducta observada y efecto sobre la tarea. |
| session_ids, affected_count, exposed_count | IDs seudónimos y conteos de exposición real al fenómeno. |
| evidence_refs | Fuentes rastreables; distinguir citas de inferencias. |
| alternative_explanation | Posible efecto de ayuda, dispositivo, conocimientos, agenda o incidencia técnica. |
| priority | P0 / P1 / P2, con justificación en `priority_reason`. |
| minimum_recommendation | Cambio mínimo propuesto para revisión; sin implementación automática. |
| status | OPEN / NEEDS_REVIEW / ACCEPTED_FOR_PLANNING / RETEST_PENDING / VERIFIED_IN_RETEST. Sólo el último exige nueva evidencia humana. |

Convención CSV: UTF-8, coma como separador; entrecomillar campos con comas, saltos o comillas y duplicar las comillas internas. Las listas de IDs dentro de una celda usan punto y coma. Claves únicas: sesión+tarea, sesión+pregunta y finding_id, respectivamente. Cada referencia de tarea/pregunta debe existir en su catálogo; cada sesión citada en hallazgos debe corresponder a una sesión observada. `affected_count` nunca supera `exposed_count`. No guardar rutas, nombres o transcripciones que identifiquen personas; redactar datos incidentales antes de compartir el paquete externo.

## Análisis posterior a las sesiones

1. Revisar integridad: consentimiento, HEAD, condiciones, tiempos y ayudas. Conservar faltantes; no reconstruir datos de memoria ni con resultados de Playwright.
2. Por tarea, presentar conteos independientes, asistidos, no completados e interrumpidos. Denominador principal de logro = INDEPENDENT + ASSISTED + NOT_COMPLETED; reportar aparte INTERRUPTED, NOT_RUN y NOT_APPLICABLE con sus motivos. Mostrar números absolutos y `n`, especialmente en muestras pequeñas.
3. Para tiempos, informar mediana y rango sólo de intentos con medición válida, indicando `n`, resultado y ayuda. No mezclar tiempos asistidos y autónomos como equivalentes ni usar tiempos automatizados como norma humana.
4. Para Q01–Q10, presentar distribución por respuesta y faltantes. No crear una puntuación global, umbral de aprobación ni índice SUS a partir de estas preguntas.
5. Contrastar éxito operativo con comprensión: localizar un control, completar un caso y explicar el resultado son observaciones distintas. Distinguir uso espontáneo de notas (T03) y uso solicitado (T04).
6. Agrupar episodios por problema y rastrear cada afirmación a sesiones y evidencias. No tratar varias incidencias de una persona como varias personas. Separar hallazgo de hipótesis y registrar evidencia contraria.

## Priorización y revisión

| Prioridad | Criterio |
|---|---|
| P0 | Impide comprender o completar el recorrido; documentar si sólo se supera mediante intervención. |
| P1 | Perjudica de forma importante claridad, aprendizaje o ritmo, aunque existe una forma de continuar. |
| P2 | Mejora de calidad con impacto menor y sin impedir el trabajo. |

Frecuencia y gravedad son dimensiones distintas. Una barrera grave observada una vez puede requerir revisión; una preferencia repetida no se convierte por sí sola en P0. La prioridad debe explicar el impacto observado y la incertidumbre causal.

Para P0, especificar qué tarea esencial queda bloqueada y por qué no hay una vía autónoma razonable. Para P1, identificar la vía de continuación y el perjuicio importante. Para P2, describir la molestia menor o mejora observada. Pedir ayuda una vez no determina automáticamente P0. Una interrupción por agenda, retirada voluntaria o tarea fuera del núcleo no es por sí misma un hallazgo de producto. Los incidentes técnicos pueden clasificarse por impacto, conservando la causa como pendiente cuando no esté demostrada.

No existe umbral humano de aprobación autorizado en los antecedentes disponibles. Tras las sesiones, presentar evidencia, límites, diferencias entre dispositivos y hasta tres correcciones mínimas prioritarias para decisión humana. No declarar automáticamente el piloto listo, cerrar una deuda jurídica ni alterar scoring a partir de estos instrumentos. Las sesiones y cualquier implementación posterior requieren la revisión solicitada.
