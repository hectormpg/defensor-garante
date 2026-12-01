# Gate 8D — Preparación de prueba humana de jugabilidad

Estado: **PROTOCOLO CONGELADO PARA PILOTO SUPERVISADO; SESIONES NO INICIADAS**.

Versión: **DG-G8D-1.0.0**. Véanse [control de versión](protocol-version.md), [guía de ejecución local](execution-guide.md) y [matriz P01–P03](participant-plan.csv). Estos IDs son reservas de planificación; no identifican personas reclutadas ni sesiones realizadas.

Versión de producto de referencia: `d66b6cb571d4bcb662aa02e49e03add785f0b064`, rama `feat/mesa-1`. Gates 8C, 8C.1 y 8C.2 están aprobados. Este paquete contiene exclusivamente documentación e instrumentos vacíos.

## Propósito y fuentes

En la sesión principal de 20–30 minutos, observar si una persona recién capacitada puede entender el compromiso de cada modo, trabajar sobre el expediente Golden y registrar Recepción conscientemente. El catálogo conserva módulos para explorar el resto de Golden, feedback, restauración y Foundational en sesiones separadas.

La pauta previa disponible está en [Gate 8A, preparación para pruebas con usuarios](../../audits/gate-8a/README.md). Se complementa con el comportamiento documentado en [Gate 8B](../../audits/gate-8b/README.md) y [Gate 8C.2](../../audits/gate-8c2/README.md). No se localizó un protocolo formal adicional en el repositorio; las decisiones operativas que siguen son propuestas para revisión, sin atribuirles aprobación previa.

## Instrumentos

1. [Guion del moderador](moderator-guide.md): preparación, consentimiento, secuencia, preguntas neutrales y reglas de intervención.
2. [Tareas del participante](participant-tasks.md): tarjetas para entregar de una en una.
3. [Hoja de observación](observation-sheet.md): plantilla por sesión y códigos comunes.
4. [Cuestionario posterior](post-session-questionnaire.md): claridad, utilidad documental, ritmo y aprendizaje percibido.
5. [Matriz de resultados](results-matrix.md): diccionario, análisis y criterios de priorización.
6. CSV vacíos: [tareas](task-results.csv), [cuestionario](questionnaire-results.csv) y [hallazgos](findings.csv). Sólo contienen encabezados; cero participantes y cero resultados.

## Diseño congelado para el piloto

- Ronda autorizada para preparación: tres plazas P01–P03, con P01 como piloto. P02–P03 esperan la revisión humana de los resultados reales de P01. No se presume reclutamiento, representatividad ni saturación.
- Duración principal: 20–30 minutos, con una agenda objetivo de 26 minutos y hasta cuatro de reserva. Sólo T01–T05 y siete preguntas principales. Las nueve tareas completas no caben razonablemente en este plazo. T06–T09 se reservan para sesiones de extensión, pendientes de autorización; no se añaden al núcleo aunque alguien termine rápido.
- Usar una copia local del producto y perfiles de navegador de prueba sin progreso ajeno. Registrar versión, navegador, dispositivo, viewport y modalidad de entrada de cada sesión.
- Priorizar el dispositivo habitual del participante. Distribuir, si es viable, exposición a 1440×900, 1366×768 y 390×844 entre sesiones. Las resoluciones son condiciones de observación, no muestras equivalentes; cambiar de dispositivo después introduce aprendizaje y debe registrarse.
- Primera exposición sin tutorial del moderador. Registrar exposición previa cuando se realicen extensiones: observar Foundational después de Golden introduce aprendizaje y no permite comparar causalmente ambos casos ni los dispositivos como experimento controlado.
- No asignar respuestas, provocar errores jurídicos ni revelar opciones esperadas. Las puntuaciones del juego se registran sólo como contexto; no miden éxito de usabilidad ni acreditan aprendizaje.

## Condiciones de inicio de las sesiones

Revisión humana de este paquete, confirmación de participantes y logística, consentimiento, entorno reproducible y responsable de custodia de los registros. Acordar antes de recopilar datos quién accede a ellos y su plazo de conservación. Una grabación requiere autorización específica y es opcional; su rechazo no impide participar.

No se han convocado participantes, iniciado sesiones, completado matrices ni inferido hallazgos humanos. Este Gate termina con la entrega del paquete para revisión. No autoriza cambios de producto ni otra fase.

La [revisión documental](preparation-review.md) registra las correcciones, el alcance de los indicadores y los puntos que debe confirmar el revisor externo. El [guion completo](moderator-guide.md) conduce el núcleo y define cómo reservar los módulos restantes.

GATE_8D_PREPARATION=PASS

PARTICIPANT_PROTOCOL=FROZEN_DG_G8D_1_0_0

OBSERVATION_INSTRUMENTS=PREPARED_FOR_SUPERVISED_PILOT

HUMAN_TESTING=NOT_STARTED
