⚠️ DEGRADED: single-context (revisión nativa de un agente; sin evaluación independiente de subagentes).

# Gate 8A — Auditoría de experiencia de Mesa 1

Fecha: 2026-11-04. Rama `feat/mesa-1`. HEAD auditado: `77114624ff4009845e9f89bf5f1695bb70121c8a`.

## 1. Evaluación ejecutiva del gameplay

Mesa 1 tiene un bucle profesional reconocible: interpretar una solicitud, identificar custodios, contrastar evidencia de búsqueda y decidir cómo continuar el expediente. Esa actividad sostiene el juego. La oficina representa las herramientas del trabajo y las cuatro etapas dan un objetivo y una secuencia claros. No necesita navegación manual para cumplir su función.

El flujo técnico se completa y conserva Evaluación, pero la experiencia para principiantes todavía necesita mejoras. La principal brecha es la promesa de aprendizaje en Práctica: el caso recorrido permite registrar decisiones y avanzar sin explicar sus aciertos o errores. Foundational ofrece una consecuencia profesional valiosa, aunque su resultado obliga a recorrer un informe extenso para encontrar el error principal. La oficina aporta contexto espacial, pero el formulario y las tarjetas concentran casi toda la actividad cognitiva; aún se siente como un expediente interactivo con un vestíbulo 3D.

**Veredicto:** apto para sesiones diagnósticas moderadas con usuarios, con estas limitaciones declaradas; requiere mejoras antes de una experiencia autónoma para principiantes. No hay evidencia de aprendizaje, disfrute o comprensión humana en esta auditoría.

## Método, alcance y límites

- Inspección de código, contenido sintético, capturas reales de Chromium/WebGL y recorridos automatizados mediante Playwright. Revisión UX guiada por Impeccable; detector estático sobre Mesa1Experience, TaskWorkspace, ResultReview y PracticeFeedback: `[]`. Ese resultado no evalúa pedagogía ni prueba ausencia de problemas UX.
- Capturas principales a 1448×1086; son páginas completas, por lo que muestran contenido que requiere desplazamiento. Inspección adicional de la oficina a 1366×768 sin captura de página completa.
- Golden correcto completo, Foundational con error deliberado en Búsqueda y Salida, Práctica completa del caso seleccionado por semilla 4242, seis estaciones y un clic físico sobre la bandeja. La suite E2E complementa el recorrido con Foundational correcto, restauración, review-only y paridad con fallback 2D.
- Los selectores automatizados conocen los nombres y respuestas. Su éxito no demuestra que una persona descubra los objetos o comprenda las opciones. No hubo participantes humanos, prueba de lector de pantalla, medición de lectura, FPS, sonido, emociones o retención. Tampoco se verificaron las normas externas ni se certifica su vigencia jurídica.
- El primer intento de captura falló por un selector exacto que no contemplaba la descripción de una tarjeta; se corrigió sólo el instrumento documental y se repitió el recorrido. No se registra como fallo del producto.
- No se modificó código del producto, contenido, scoring, arquitectura ni referencia maestra. Los scripts de esta carpeta sólo reproducen la observación y guardan evidencia.

## 2. Recorrido real del jugador

| Paso ejecutado | Observación verificable | Evidencia |
|---|---|---|
| Entrada al producto | Presenta el rol profesional y un único acceso a Mesa 1; la siguiente pantalla repite el resumen de las cuatro tareas. | [Entrada](evidence/entry.png), [modos](evidence/mode-practice.png) |
| Selección de modo | Práctica aparece seleccionada inicialmente. Evaluación abre tarjetas con distinción explícita entre introductorio y fundacional; también existe Triplex, fuera de la comparación pedagógica central de este informe. | [Selección de Evaluación](evidence/mode-evaluation.png) |
| Oficina inicial de Golden | Recepción disponible; otras etapas pendientes. Los seis objetos siguen representados, con escritorio y biblioteca deshabilitados durante Evaluación. No hay instrucción directa de «empieza por la bandeja» ni explicación local de esos dos bloqueos. | [Oficina y bloqueos](evidence/golden-office-locked.png) |
| Recepción | Se leen solicitud y contexto, se seleccionan componentes y tres valoraciones. Las tarjetas cambian a azul/oro y los grupos muestran «Respondido». Registrar permanece deshabilitado hasta cumplir los campos requeridos. | [Inicial](evidence/golden-reception.png), [seleccionado](evidence/golden-selected.png) |
| Registro y restauración | Registrar devuelve a oficina con «Respuesta registrada». Tras recargar y entrar, Recepción sigue respondida y Turnado queda disponible. La captura inmediata de restauración muestra el fallback de carga; no demuestra un fallo permanente de WebGL. | [Restauración](evidence/golden-restored.png) |
| Turnado | Tarjetas con roles documentales y selección múltiple; registrar abre la siguiente etapa desde la oficina. | [Golden](evidence/golden-routing.png), [Foundational](evidence/foundational-routing.png) |
| Búsqueda | Golden presenta dos respuestas consistentes; Foundational exige contrastar tres respuestas, dos ciclos y paquetes de cierre. Elegir suficiencia incorrectamente permite continuar sin anticipar la corrección. | [Golden](evidence/golden-search.png), [Foundational](evidence/foundational-search.png) |
| Salida y finalización | Se registra la actuación; luego debe pulsarse «Finalizar evaluación» en oficina. Golden elige continuar a análisis de Mesa 2 como actuación del expediente; no abre otra mesa. | [Salida](evidence/golden-output.png), [finalizar](evidence/golden-finalize.png) |
| Resultado | Golden: 100/100 y advertencia de que no acredita competencia profesional. Foundational con error: 67/100, umbral 85, error principal en Búsqueda y consecuencia en Salida. | [Golden](evidence/golden-result.png), [Foundational con error](evidence/foundational-error-result.png) |
| Review-only | Las decisiones ya registradas aparecen seleccionadas y deshabilitadas; desaparece el botón para registrarlas. Resultado y revisión sobreviven a la recarga. | [Golden](evidence/golden-review-only.png), [Foundational restaurado](evidence/foundational-restored-review.png) |
| Práctica y seis estaciones | Bandeja y escritorio abren Recepción; directorio, archivo y salida corresponden a las otras etapas. Biblioteca abre un aviso sin fuentes disponibles. Salida antes de cumplir prerrequisitos permanece en oficina y explica el bloqueo. | [Escritorio](evidence/practice-desk.png), [biblioteca](evidence/practice-library.png), [bloqueo](evidence/practice-output-blocked.png) |
| Cierre de Práctica | Las cuatro etapas quedan marcadas, pero la última retroalimentación repite la misma pantalla «Sin calificación». No aparece un cierre específico del caso. Una recarga posterior a registrar Recepción regresa a la selección de modo. | [Feedback](evidence/practice-feedback.png), [fin](evidence/practice-end.png), [cuatro etapas](evidence/practice-completed-office.png), [recarga](evidence/practice-reload.png) |

La suite oficial `npm run test:e2e` terminó normalmente: **15/15 PASS, exit code 0, 45,8 s de Playwright, puerto 55364 liberado**. El script de recorrido y el probe adicional también finalizaron con código 0 y puertos liberados. Son tiempos automatizados; no estiman cuánto tarda una persona en jugar.

## 3. Fricciones de UX para principiantes

La identidad del rol, los títulos de tarea y el progreso en cuatro etapas orientan bien. Se reconoce cuándo una respuesta se registró porque cambia el estado y se vuelve a oficina. La revisión bloqueada distingue una respuesta enviada de una tarjeta simplemente seleccionada.

Faltan instrucciones operativas breves donde se toman decisiones: una selección múltiple no indica expresamente «puedes elegir varias» y «Respondido» aparece con una selección no vacía, aunque todavía puedan faltar componentes. Es una marca de completitud del campo, no de corrección; un principiante podría atribuirle un significado más fuerte. La documentación de bloqueo se encuentra repartida entre la barra de progreso y notas inferiores.

La selección de modo explica el propósito de los casos, pero antes de iniciar no explica con igual claridad el compromiso: cuándo llega el feedback, qué respuestas quedan bloqueadas y qué progreso se conserva. La repetición del resumen de Mesa 1 en las dos pantallas de entrada podría sustituirse por esa información útil. La pista de Práctica observada («compara lo solicitado con los hechos y documentos disponibles») es pertinente pero demasiado general para explicar una duda concreta.

## 4. Valor pedagógico de Golden INTRODUCTORY

Golden enseña la secuencia completa con un expediente acotado. Solicitud, opciones y custodios guardan una correspondencia directa; la referencia pública parcial permite practicar la distinción entre existencia de una publicación y cobertura completa. La búsqueda suficiente introduce el paso posterior del expediente. Su resultado declara expresamente que no acredita competencia profesional; conservar esta distinción.

Su dificultad de discriminación es baja y adecuada como introducción: los cinco componentes ofrecidos en Recepción son los cinco solicitados; el distractor de Turnado explica que los hechos no lo identifican como custodio. No debe presentarse un 100/100 aquí como evidencia de dominio profesional. No se observó revelación accidental de «decisión esperada» o feedback antes de finalizar; las afirmaciones sobre publicación parcial pertenecen al contexto documental y son evidencia disponible para decidir. La facilidad está en el diseño introductorio, no en una fuga demostrada de resultados.

La limitación didáctica principal es que enseña la mecánica por ejecución, sin una breve explicación anticipada de cómo seleccionar varias tarjetas, registrar y continuar. El informe final añade terminología técnica y extensión innecesarias para una primera experiencia.

## 5. Valor pedagógico de Foundational FOUNDATIONAL

Foundational exige más aplicación profesional que Golden: descomponer tres necesidades documentales en dos ciclos; identificar tres custodios por su función; distinguir instrumentos publicados, apoyos efectivamente entregados y conciliaciones; valorar si la búsqueda cubrió el ciclo anterior y los paquetes de cierre. La relación Búsqueda → Salida representa una consecuencia comprensible de una decisión profesional.

En el error deliberado se aceptó la búsqueda y se eligió continuar con análisis documental. El resultado mostró 67/100, «Error principal» en Búsqueda y «Consecuencia relacionada» en Salida, con una explicación causal explícita. Las respuestas correctas se presentan después del cierre. Es una base pedagógica valiosa, pero el bloque de Búsqueda enumera la decisión esperada y fundamentos sin una explicación específica adicional que vincule paso a paso cada brecha con la constancia. Las etiquetas genéricas de hechos y las competencias C1/C3/C4 dificultan interpretar el resultado sin apoyo.

Los distractores son plausibles en el plano general: confundir una referencia pública con cobertura total, aceptar sólo la vista electrónica o continuar prematuramente. Algunos se descartan con facilidad por su redacción: «Servicio de publicaciones» declara que no interviene en operación ni conciliación. La descripción de la búsqueda dice expresamente qué no documentó la constancia; sirve para aprender a leer evidencia, pero la transferencia a un expediente menos guiado deberá medirse con personas antes de ampliar dificultad o casos.

La carga observada es de **229 palabras en Recepción** y **293 en Búsqueda**, incluyendo controles. No prueba por sí sola lectura excesiva. El problema visible es la organización: repetición de solicitud/referencia y ausencia de etiquetas útiles. En cambio, el resultado de error tiene **732 palabras y 5391 px de altura**, donde la explicación de la causa aparece después de las reglas de Recepción y Turnado.

## 6. Transiciones, interacción 3D y game feel

- **Función de la oficina:** es un mapa de herramientas y de progreso, con acceso por objetos y alternativa de controles con nombre. Bandeja, directorio, archivo e impresora comunican funciones profesionales. Escritorio duplica Recepción en Práctica y biblioteca conduce a una consulta vacía; esas dos estaciones no tienen todavía el mismo peso jugable.
- **Selección de objetos:** un clic físico sobre la bandeja abrió correctamente Recepción. Sobre ella el cursor calculado del canvas fue `auto`; no se observó una señal de hover específica en el código de hotspots. Esto prueba que el clic funciona, no que un jugador lo descubra. Los controles textuales proporcionan una alternativa fiable.
- **Visibilidad inicial:** a 1366×768 la barra con los seis controles comienza en Y=912, fuera del primer viewport. La captura muestra la oficina pero no sus accesos con nombre. Esto aumenta la dependencia de descubrir el clic directo o desplazarse.
- **Transición:** el programador fija 520 ms (`InteractionOverlay.tsx`). En cuatro selecciones por menú, clic→título de tarea se midió en 967, 994, 1066 y 1642 ms; el clic físico requirió 1618 ms. Son muestras individuales con WebGL y automatización, no latencias percentiles ni tiempo de animación puro. El mensaje «Acercándose a…» y el cambio de encuadre dan contexto; no está demostrado que esa espera mejore la inmersión.
- **Avatar:** acompaña la selección en el espacio, no participa en la decisión ni transporta documentos de forma persistente. Al entrar en tarea se desmonta OfficeScene; al volver se crea otra escena, cámara y rig que interpolan a la pose activa. Esto limita la continuidad visible entre tareas. La valoración de suavidad requiere observación humana o registro temporal adicional; una captura no la certifica.
- **Retorno:** conservar la estación activa ayuda a ubicarse y reabrir la decisión; la vista general no se restablece explícitamente al retornar. No se encontró un P0 por ello.
- **Tarjetas:** azul/oro y `aria-pressed` hacen reconocible la selección. El estado «Pendiente/Respondido» ayuda a completar campos. Faltan instrucciones de multiplicidad y una separación verbal más clara entre seleccionado y registrado.
- **Confirmación y consecuencias:** Registrar es un acto explícito que devuelve a oficina en Evaluación. Allí «Respondida/Disponible/Etapa pendiente» refleja avance. La consecuencia profesional aparece al finalizar; es adecuada para Evaluación, pero Práctica necesita una expectativa coherente sobre la ayuda realmente disponible.
- **Resultado:** la profundidad y la terminología perjudican el ritmo. El informe Golden mide **571 palabras y 5077 px**. No se recomienda añadir partículas, halos permanentes, WASD o recompensas decorativas para resolverlo.

## 7. Hallazgos priorizados

**P0 — Bloqueantes:** ninguno observado en los recorridos cubiertos. Esto no equivale a ausencia universal de problemas ni a validación humana.

| ID / prioridad / tipo | Pantalla o interacción y problema observado | Evidencia | Impacto en el jugador | Corrección mínima recomendada para un gate posterior |
|---|---|---|---|---|
| G8A-01 · P1 · Pedagogía/expectativa | Práctica promete revisión formativa pero el caso recorrido no evalúa ni explica decisiones. El título «Áreas para reforzar» contiene sólo un aviso sobre reglas no verificadas. | [Feedback](evidence/practice-feedback.png), [texto](evidence/practice-feedback.txt); `PracticeFeedback.tsx` | Puede interpretar que el sistema revisó su actuación cuando únicamente la registró; no sabe qué aprender del error. | Explicar antes de iniciar y después de registrar que es práctica de flujo sin valoración; mostrar qué acción se registró y cuál sigue. No inventar correcciones jurídicas ni calificaciones. Cualquier feedback de contenido posterior requerirá su revisión correspondiente. |
| G8A-02 · P1 · Flujo/claridad | La oficina no señala una acción inicial o siguiente explícita; Evaluación muestra estaciones deshabilitadas, incluyendo escritorio/biblioteca, sin motivo local. Práctica sí da una explicación al intentar Salida prematuramente. | [Oficina inicial](evidence/golden-office-locked.png), [bloqueo de Práctica](evidence/practice-output-blocked.png) | El principiante debe deducir la equivalencia Recepción↔bandeja y distinguir pendiente de no disponible en ese modo. | Añadir una línea contextual «Siguiente: …» y el motivo textual de los bloqueos, preservando la secuencia vigente. |
| G8A-03 · P1 · Feedback/lectura | El resultado comienza con identificador largo, semilla, reglas y severidad `SIGNIFICANT`; C1…C4 carecen de nombres. El error principal queda muy abajo. | [Resultado de error](evidence/foundational-error-result.png), [texto](evidence/foundational-error-result.txt); `ResultReview.tsx` | Aumenta el esfuerzo para responder «qué hice mal y qué debo cambiar». Las decisiones correctas también muestran «severidad», con potencial confusión. | Mostrar primero resumen en lenguaje profesional, causa y consecuencia, y una acción de aprendizaje. Dejar trazabilidad íntegra en detalle secundario; nombrar competencias desde el catálogo existente. |
| G8A-04 · P1 · Comprensión del expediente | Los cuatro hechos Foundational aparecen como «Dato del expediente», dos de ellos sólo «Sí». | [Recepción](evidence/foundational-reception.png), [texto](evidence/foundational-reception.txt); `CaseFacts.tsx` no mapea las claves de este caso | La persona no puede saber qué afirma cada «Sí» ni aprovechar esos hechos. | Añadir etiquetas de presentación fieles a las claves existentes o retirar de la vista redundancias técnicas; revisión de copy sin cambiar los hechos. |
| G8A-05 · P1 · Cierre/avance | Completar Salida en Práctica lleva al mismo feedback por decisión. Las cuatro marcas de completitud sólo se ven al volver a oficina; no hay cierre propio ni siguiente paso principal. | [Fin](evidence/practice-end.png), [oficina completada](evidence/practice-completed-office.png) | La persona puede seguir revisando sin saber que terminó el caso o abandonar sin reconocer el logro operativo. | Mensaje de caso completado y acciones explícitas de revisión/otro caso después de la cuarta etapa, basadas en el estado ya existente. |
| G8A-06 · P1 · Instrucciones de entrada | Antes de iniciar faltan explicaciones breves de registro irreversible en Evaluación, feedback al final y conservación de progreso. Práctica recargada vuelve a modos. | [Modos](evidence/mode-evaluation.png), [recarga de Práctica](evidence/practice-reload.png), [probe](evidence/probe.json) | Puede confundir selección con envío, o esperar que una práctica sobreviva a una interrupción. | Explicar el contrato de cada modo antes del inicio y la conservación real; no cambiar persistencia en esta corrección de UX. |
| G8A-07 · P2 · Interacción/descubrimiento | La bandeja es clicable pero sin cursor específico; los controles con nombre quedan bajo el viewport de laptop. | [Laptop](evidence/office-laptop-viewport.png), [clic físico](evidence/physical-inbox-click.png), [medidas](evidence/probe.json) | Puede no descubrir cómo interactuar o recurrir a desplazamiento innecesario. | Instrucción inicial y controles accesibles en el viewport; señal discreta de hover/foco si se autoriza, sin halos permanentes. Validar descubrimiento con personas. |
| G8A-08 · P2 · Selección/confirmación | En preguntas de selección múltiple no se indica explícitamente que se puede elegir más de una. «Respondido» indica no vacío y no implica exhaustividad. | [Tarjetas seleccionadas](evidence/golden-selected.png); `ChoiceGroup` y `CompletionStatus` | Riesgo de registrar una respuesta incompleta creyendo que el grupo ya está validado. | Añadir «selecciona todas las que correspondan» y explicar que sólo Registrar envía la decisión, sin revelar cuántas son correctas. |
| G8A-09 · P2 · Coherencia de estaciones | Escritorio duplica Recepción y biblioteca ofrece únicamente un aviso de falta de fuentes. | [Escritorio](evidence/practice-desk.png), [biblioteca](evidence/practice-library.png) | La exploración no siempre produce una acción profesional distinta y puede sentirse como callejón sin salida. | Explicar el papel del escritorio y anticipar el estado de consulta de biblioteca en los controles. Conservar los seis IDs y no inventar fuentes. |
| G8A-10 · P2 · Continuidad/ritmo | La escena se desmonta al abrir las tareas y se crea otra al volver; el avatar da una señal espacial breve, con acceso medido cercano a 1–1,6 s. | `Mesa1Experience.tsx`, `OfficeSceneContent.tsx`, [medidas](evidence/observations.json) | Puede percibirse como repetición entre formularios más que como continuidad del trabajo; es una hipótesis de percepción. | Medir primero si el jugador usa y comprende la transición; ajustar sólo si las sesiones humanas muestran espera o desorientación. Sin rediseño artístico por este hallazgo. |

Los hallazgos G8A-01/04/05 describen resultados visibles, no fallos del motor ni de scoring. G8A-07/10 son oportunidades de interacción y percepción; no justifican efectos decorativos. Los distractores explícitos de Golden no se clasifican como bug, dado su propósito introductorio.

## 8. Tres mejoras prioritarias para el siguiente gate

1. **Contrato honesto de Práctica y cierre del caso** — G8A-01/05/06. Alinear lo prometido con la ayuda disponible, confirmar qué se registró y ofrecer un cierre reconocible. Criterio posterior: un principiante explica qué recibió como feedback y reconoce cuándo terminó, sin asumir validación jurídica inexistente.
2. **Guía operativa de la oficina y tareas** — G8A-02/04/08. Acción siguiente, motivos de bloqueo, etiquetas de hechos y selección múltiple. Criterio posterior: el jugador encuentra Recepción, registra una decisión y continúa sin indicaciones del moderador.
3. **Resultado pedagógico antes de trazabilidad** — G8A-03. Resumen de causa/consecuencia y competencias con nombres, conservando todos los fundamentos y datos de auditoría en el detalle. Criterio posterior: el jugador identifica el error de Búsqueda y explica por qué afectó Salida con sus propias palabras.

Estas propuestas requieren autorización e implementación posterior; no se realizaron cambios de producto en Gate 8A.

## 9. Elementos que deben conservarse

- La actividad profesional como núcleo: interpretar, turnar, valorar búsqueda y decidir salida.
- Diferencia INTRODUCTORY/FOUNDATIONAL y advertencias que limitan el alcance de la acreditación.
- Progresión en cuatro etapas, confirmación explícita de registro y separación entre borrador y respuesta enviada.
- Feedback diferido en Evaluación, ausencia de pistas y revisión bloqueada después del cierre.
- Evaluación causal Búsqueda→Salida, sin convertir una consecuencia en una explicación contradictoria.
- Restauración comprobada de Evaluación, revisión por etapa y alternativa 2D con paridad funcional.
- Seis IDs de estaciones, cámara dirigida, selección por objetos y controles semánticos, sin navegación manual.
- Maestra `DG-OFFICE-ART-LOCK-001`: SHA-256 verificado intacto `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

## 10. Preparación para pruebas con usuarios

**PRODUCT_EXPERIENCE=NEEDS_IMPROVEMENT.** No se observó un bloqueo funcional P0 en los recorridos cubiertos y la versión puede emplearse ya en investigación moderada, explicando el alcance de Práctica. No se considera lista como experiencia autónoma pedagógicamente validada.

La siguiente prueba con personas debería observar, sin enseñar primero los controles: descubrir la bandeja; distinguir modos y compromiso de registro; completar Golden; resolver Foundational y explicar el error causal; reconocer el cierre; salir y restaurar Evaluación. Registrar vacilaciones, solicitudes de ayuda, interpretación de «Respondido», lectura real, comprensión del feedback y reacción a las transiciones. No convertir los tiempos de Playwright en objetivos humanos ni usar 100/100 de Golden como evidencia de aprendizaje.

Se recomienda **Gate 8B — Claridad del flujo y feedback pedagógico**, con alcance acotado a presentación y copy revisado, seguido de una prueba moderada. La ampliación de casos, efectos y Mesa 2 debe esperar a esa revisión.

## Evidencia y reproducción

- [capture.mjs](capture.mjs): recorrido de Golden, Foundational con error y Práctica; guarda PNG de página completa, texto visible y [medidas](evidence/observations.json).
- [probe.mjs](probe.mjs): viewport laptop, clic físico de bandeja, recarga de Práctica y [medidas](evidence/probe.json).
- Ambos se ejecutaron como proceso de pruebas con `runManaged` de `scripts/e2e-runner.mjs`; éste inició Vite, asignó puerto aislado, propagó el resultado y liberó el puerto. No requieren nuevas dependencias.
- Los `.txt` son texto visible del caso sintético, no transcripciones humanas. Los identificadores de intento son generados por el producto para esos recorridos automatizados.
- Sólo se añadieron este informe y su evidencia documental. HEAD de producto conservado; no se creó commit ni se inició implementación.

GAMEPLAY_REVIEW=COMPLETE

PRODUCT_EXPERIENCE=NEEDS_IMPROVEMENT

RECOMMENDED_NEXT_GATE=GATE_8B_CLARIDAD_DE_FLUJO_Y_FEEDBACK_PEDAGOGICO
