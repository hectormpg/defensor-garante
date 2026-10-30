# Defensor Garante: pedagogía y progresión de casos v1

Estado: especificación de diseño para una fase posterior de implementación. No aprueba reglas nuevas ni crea el segundo caso.

## Propósito

Actualización Gate 5B.2: el Foundational mide la integración entre valorar la búsqueda y decidir la salida. Reconocer una brecha y mantener abierta su atención es la actuación esperada. Si una valoración equivocada conduce a un cierre prematuro, el diagnóstico conserva el error inicial y su consecuencia como una misma cadena profesional; si la persona recupera el criterio correcto en Salida, esa recuperación no recibe una penalización adicional por inconsistencia. Dos errores independientes siguen siendo evidencia distinta. La habilitación visible del caso corresponde a Gate 5B.3.

Los casos de Defensor Garante enseñan y evalúan operaciones de trabajo de una Unidad de Transparencia: comprender lo solicitado, inferir quién puede tener los documentos, valorar evidencia y decidir qué actuación sigue. La progresión describe el propósito pedagógico; no sustituye severidad, score, acreditación ni el campo numérico de dificultad que usa hoy el roster.

## Decisiones de diseño y alternativas consideradas

1. **Convertir el Golden en el caso profesional completo.** Se descarta: su evidencia y opciones actuales son deliberadamente directas y sirven mejor para aprender el recorrido de cuatro etapas.
2. **Construir el siguiente caso sobre nómina o servicios profesionales.** Se descarta para este ciclo: no ofrecen una base tan compacta para combinar solicitud de varios componentes, dos periodos, custodios distintos, evidencia positiva/negativa y publicación parcial sin acercarse al Golden de contratos.
3. **Crear `BECA_APOYO_FOUNDATIONAL_V1` como caso nuevo a partir de la familia `BECA_APOYO`.** Recomendado: la variante Practice existente ya establece el tema sintético de convocatorias, entregas y montos agregados por dos periodos y varias áreas; el caso Foundational añadirá un expediente y evidencia propios, sin promover ni reutilizar sus expected decisions.

La implementación deberá mantener una fuente canónica por caso y un bundle propio/versionado para decisiones específicas. Las opciones y hechos de esta propuesta son una especificación sintética; no describen un programa UG real.

## Taxonomía de propósito

`purpose` deberá ser un metadato separado de `Mesa1Difficulty`/`CaseDefinition.difficulty`. El roster actual codifica dificultad numérica 1–3 y `CaseDefinition` la convierte a INTRODUCTORY/INTERMEDIATE/ADVANCED; esos campos no bastan para distinguir el propósito curricular. El propósito tampoco asigna puntos ni acredita por sí solo.

| Purpose | Objetivo | Inferencia | Evidencia | Ambigüedad | Distractores | Dependencia entre etapas | Error que se busca observar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `INTRODUCTORY` | Aprender el loop OFFICE → TASK → DECISION → OFFICE, registrar decisiones y comprender cierre/review-only. | Directa, una inferencia pequeña por bloque. | Completa, seleccionada para enseñar el control y el concepto. | Casi nula; no exige adivinar. | Pocos; al menos una alternativa no correcta que sea legible, sin trampas. | Secuencia visible; el cierre puede ser demostrativo. | Duda de interacción, omisión de bloque, confusión entre contestado y correcto. |
| `FOUNDATIONAL` | Aplicar la capacitación básica a un expediente familiar y distinguir evidencia suficiente de una mera afirmación. | Una o dos inferencias sustentadas por hechos del caso. | Varios artefactos breves, de más de un custodio y periodo, suficientes para justificar una respuesta. | Acotada: puede faltar una parte de la búsqueda, pero la regla para actuar debe ser clara. | Dos o tres alternativas cercanas a errores reales. | Las decisiones anteriores restringen razonablemente la decisión final. | Lectura incompleta, omisión de custodio, aceptar una búsqueda declarativa, cerrar prematuramente. |
| `APPLIED` | Transferir el método a un supuesto menos familiar o una variante con factores adicionales. | Varias inferencias y comparación de evidencia. | Más extensa, con ruido irrelevante controlado y resultados distintos entre custodios. | Moderada pero resoluble con hechos y regla; no se permite ambigüedad jurídica no resuelta. | Varios distractores defendibles al primer vistazo y refutables al integrar hechos. | Decisiones previas y resultados parciales afectan la actuación posterior. | Generalización mecánica, interpretación de hechos aislados, mala orientación. |
| `INTEGRATED` | Coordinar el expediente completo y justificar una secuencia coherente entre etapas o casos relacionados. | Integración de múltiples decisiones y consecuencias. | Longitudinal, con fuentes complementarias y trazabilidad completa. | Compleja pero cerrada; nunca depende de conocimiento secreto o ambigüedad artificial. | Alternativas profesionales plausibles que fallan por una regla/hecho concreto. | Alta: una decisión previa puede cambiar qué procede después. | Inconsistencia transversal, fundamento desconectado de hechos, cierre sin resolver una etapa material. |

La secuencia futura será `INTRODUCTORY → FOUNDATIONAL → APPLIED → INTEGRATED`. `INTRODUCTORY` será recomendado y rastreable, pero no bloqueará el acceso a la primera evaluación profesional para quien ya tomó la capacitación. Completarlo no dará acreditación. `FOUNDATIONAL` será la primera evaluación orientada a aplicación; por sí solo tampoco bastará para una acreditación formal. La acreditación futura deberá usar el conjunto de evaluaciones de los niveles apropiados y una política de competencias aprobada, no sólo la cantidad de casos completados.

## Golden actual: rol introductorio

`SERVICIOS_CONTRATO_GOLDEN_V1` se conserva, sin cambiar su contenido en esta fase, como `INTRODUCTORY`. Su función es familiarizar a la persona con:

- la oficina como hub y el regreso entre cuatro etapas;
- registrar una decisión estructurada;
- el significado neutral de `Respondido`;
- el cierre de Evaluation, resultado posterior y review-only;
- la persistencia básica al recargar.

En el selector futuro se presentará como **“Caso introductorio · familiarízate con la dinámica de cuatro etapas”**, no como “fácil” ni como prueba suficiente de competencia profesional. La solución actual es visible por correspondencia directa entre la solicitud, los labels, las funciones explícitas de los dos custodios, la evidencia que declara documentos localizados y la salida de continuidad. Por eso su valor está en el onboarding; no se debe interpretar su score como evidencia amplia de criterio profesional.

## Revisión pedagógica del Golden

| Stage | Qué mide hoy | Answer leakage | Valor pedagógico | Decisión |
| --- | --- | --- | --- | --- |
| Reception | Seleccionar cinco componentes expresados en la solicitud; aclaración, competencia y publicación. | Alto: labels y solicitud usan casi los mismos conceptos; el contexto anuncia que sólo hay referencia básica. | Útil para aprender la interacción y vocabulario; limitado para medir descomposición autónoma. | Mantener como Introductory. No cambiar en este Gate. |
| Routing | Elegir DRH Contratos y el rol sintético de dependencia solicitante. | Alto: las descripciones dicen quién tramita/custodia y quién conserva documentación; el distractor “otra área” no es plausible. | Demuestra que un mismo expediente puede requerir más de un custodio. | Mantener como Introductory. Un futuro rediseño podrá rebajar pistas, pero requiere nuevo caso/Bundle review. |
| Search | Valorar dos respuestas que dicen que se localizaron documentos y enumeran los componentes buscados. | Muy alto: la evidencia verbaliza búsqueda en ambos custodios y resultados positivos. | Enseña dónde aparece evidencia por custodio; casi no mide suficiencia. | Mantener como ejemplo positivo y explícito de Introductory. |
| Response | Elegir continuar a análisis documental/Mesa 2. | Alto: expediente localizado + tarea dice preparación posterior; alternativas incorrectas son fáciles de descartar. | Enseña que Mesa 1 acaba antes del testado. | Mantener como cierre de familiarización, no como prueba de integración. |

No se recomienda dificultar retrospectivamente el Golden: su propósito ahora es consistente y preserva la ruta de aprendizaje.

## Caso Foundational propuesto

**ID técnico provisional:** `BECA_APOYO_FOUNDATIONAL_V1`
**Nombre visible provisional:** “Programa de apoyo por dos ciclos”
**Estado:** diseño sintético; no es un CaseVariant ni una Rule aprobada.

### Premisa del expediente

La solicitud ficticia pide para el **Programa Sintético de Apoyo a la Continuidad Escolar**, en los ciclos 2024–2025 y 2025–2026, copia electrónica de: (a) los instrumentos aprobados y convocatorias de cada ciclo; (b) evidencia agregada de apoyos efectivamente entregados; y (c) montos globales ejercidos por ciclo. No solicita datos personales ni análisis de elegibilidad individual.

Un recurso público sintético ofrece convocatorias y reglas básicas de ambos ciclos, pero no los registros agregados de entrega ni todos los montos de ejercicio. Los hechos identifican funciones sin afirmar en una frase que un área “conserva” cada documento:

- una unidad de diseño define los instrumentos y emite las convocatorias;
- un equipo operativo recibe lotes de asignación, registra las entregas y produce cortes de operación;
- una unidad financiera concilia los lotes transferidos con el ejercicio por ciclo;
- un servicio de publicación formatea el recurso público, pero no genera los registros operativos ni la conciliación financiera.

Todos los nombres de programa, oficinas, identificadores y fechas de búsqueda serán sintéticos y se rotularán como tales. No se incluirá un portal/URL real ni nombre de una unidad UG real.

### Stage design

| Stage | Facts shown | Decision required | Correct semantic IDs | Plausible distractors | Cognitive operation | Competency | Rule / LegalReference | Expected error patterns |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reception | Solicitud con tres grupos documentales y dos ciclos explícitos; recurso público sintético que sólo presenta reglas/convocatorias. | Selección múltiple de componentes; si hace falta aclarar; competencia; publicación. | Requested: `PROGRAM_AUTHORIZATION_AND_CALLS`, `AGGREGATE_DELIVERY_EVIDENCE`, `PER_CYCLE_EXPENDITURE_TOTALS`; clarification `REQUEST_SUFFICIENT`; competence `FULL`; publication `PARTIAL`. | `GENERAL_PROGRAM_DESCRIPTION` como componente pedido; `CLARIFICATION_NEEDED`; competencia `PARTIAL`; publicación `YES`. | Descomponer el objeto en clases de registros y separar la existencia de una referencia pública del alcance total. | C1 comprensión; C2 competencia/orientación; C4 máxima publicidad. | Art. 118 para suficiencia de detalles; Arts. 3 y 4 + 130 para competencia; Art. 125 para información disponible al público; Art. 124 sólo para acceso a documentos existentes, sin inferir que la ley exige crear un registro. Nuevas Rules específicas. | Interpretar sólo las convocatorias; aclarar una solicitud ya identificable; convertir publicación parcial en respuesta completa. |
| Routing | Flujo de trabajo: quién define y emite instrumentos; quién recibe lotes y genera cortes operativos; quién concilia transferencias por ciclo; publicación sólo formatea el recurso ya disponible. | Selección múltiple de custodios razonablemente relacionados con los componentes no cubiertos por la página. | `PROGRAM_DESIGN`, `SUPPORTS_OPERATIONS`, `FINANCE_RECONCILIATION`. | `PUBLICATION_SUPPORT`, plausible por alojar/formatear la página, pero no fuente de registros operativos ni financieros; omitir uno de los tres custodios. | Inferir custodia desde función y ciclo del documento, no memorizar organigrama ni copiar labels de la solicitud. | C2 competencia/orientación; C3 búsqueda/exhaustividad. | Art. 126 (turno a todas las áreas pertinentes y búsqueda exhaustiva/razonable). Rule de routing nueva. | Turnar sólo al área que emitió convocatorias; confundir quien publica con quienes originan registros; omitir conciliación financiera. |
| Search | Diseño: consultó el repositorio de instrumentos para ambos ciclos y localizó normas/convocatorias. Operación: informa que no encontró registros en su vista electrónica corriente, sin indicar filtro del ciclo anterior ni revisar lote/expediente de cierre. Finanzas: consultó conciliaciones por código del programa y localizó totales de ambos ciclos. Cada respuesta identifica su método y resultado; ninguna concluye inexistencia jurídica. | Assessment y gaps estructurados; seleccionar la brecha material de búsqueda. | Assessment `INSUFFICIENT`; gaps `UNVERIFIED_PERIOD` y `MISSING_METHOD` (y `UNLISTED_REPOSITORY` sólo si el catálogo permite sustentar esa brecha con el texto exacto de la constancia); acción `REQUEST_ADDITIONAL_SEARCH`. | `SUFFICIENT` porque dos custodios localizaron documentos; `UNCLEAR` pese a que la respuesta operativa sí revela qué dejó sin verificar; concluir inexistencia. | Comparar alcance solicitado contra custodio, ciclos, sistema/expediente y método realmente documentados. | C3 búsqueda/exhaustividad; C4 máxima publicidad. | Art. 126; Art. 124 para no confundir obligación de acceso con obligación de crear un documento nuevo. Rule de búsqueda nueva. | Aceptar una declaración negativa como búsqueda suficiente; no detectar el ciclo faltante; pedir crear una tabla nueva en lugar de buscar los registros que pudieran existir. |
| Response | La página resuelve una parte; instrumentos/convocatorias están localizados; totales financieros existen; evidencia operacional no permite concluir que ambos ciclos fueron revisados. | Elegir actuación que mantenga el expediente abierto para cerrar la búsqueda material pendiente. | `REQUEST_ADDITIONAL_SEARCH`, target `MESA1`. | `CONTINUE_TO_MESA2` porque ya hay documentos localizados; `RESPOND_DIRECTLY` porque algo está publicado y se encontraron totales. | Integrar la parte pública, los resultados positivos y el límite concreto de evidencia antes de cerrar. | C1, C3 y C4. | Art. 126 + Art. 125; Art. 124 sólo para documentos existentes. Rule nueva de salida y consistencia entre etapas. No se requiere Art. 132 para medir esta decisión de actuación, ni reglas de testado/clasificación/Comité. | Cerrar como si todo estuviera localizado; tratar parte publicada como solicitud completa; declarar inexistencia; avanzar al análisis sustantivo sin resolver evidencia de búsqueda. |

Los detalles concretos de repositorios, ciclos consultados y resultados se consideran **contenido sintético propuesto para autoría futura**, no hecho verificado. Al implementarlos deberán congelarse como CaseVariant versionado. El plan de implementación incluye pruebas de que cada selección esperada se sostiene en un hecho explícito y de que ningún distractor es también una respuesta defendible.

## Answer leakage y distractores

| Stage | Riesgo de emparejamiento literal | Control de diseño propuesto | Error plausible que representa |
| --- | --- | --- | --- |
| Reception | Medio: la solicitud inevitablemente nombra clases de documento. | Los labels describen la función documental, no repiten fragmentos completos; opciones expresan tipos/efectos, no respuestas textuales. Mantener la terminología profesional necesaria. | Reducir una solicitud multicomponente a lo primero que se reconoce. |
| Routing | Bajo–medio: áreas sintéticas tienen nombres funcionales. | Presentar funciones dentro de hechos narrativos/flujo, no en cards que digan “custodio de X”; la persona conecta función con artefacto. | Omitir a quien produce o reconcilia el dato; mandar todo al área visible en la página. |
| Search | Medio: una constancia puede mencionar qué falta. | Mostrar evidencias en formatos narrativos breves; pedir juicio sobre ciclos y métodos, no que copie “insuficiente” de una etiqueta. No ocultar el filtro de periodo ni llamar “gap” a la opción. | Confundir “no se encontró” con “se buscó exhaustivamente”. |
| Response | Medio: la evidencia de un ciclo no verificado pesa más al integrar, pero no debe venir acompañada por una instrucción. | Presentar como distractores dos actuaciones que podrían proceder en otros expedientes; el fallo se explica por el gap concreto de este expediente. | Cerrar temprano por un resultado positivo parcial. |

### Auditoría por opción (propuesta; labels no son respuestas)

| Stage/group | ID y label visible propuesto | Correcta | Riesgo de answer leakage y fundamento |
| --- | --- | --- | --- |
| Reception / requested | `PROGRAM_AUTHORIZATION_AND_CALLS` — “Instrumentos de aprobación y convocatorias de cada ciclo” | Sí | Medio: paráfrasis de “instrumentos aprobados y convocatorias”; conserva términos necesarios, evita copiar la frase entera. |
| Reception / requested | `AGGREGATE_DELIVERY_EVIDENCE` — “Cortes agregados de apoyos entregados por ciclo” | Sí | Medio: se relaciona semánticamente con la solicitud, pero obliga a interpretar registros de operación. |
| Reception / requested | `PER_CYCLE_EXPENDITURE_TOTALS` — “Conciliación global de recursos ejercidos” | Sí | Bajo–medio: el label no repite “montos globales”, conserva la idea de cierre financiero. |
| Reception / requested | `GENERAL_PROGRAM_DESCRIPTION` — “Descripción general del programa” | No | Bajo: plausible por la página pública, pero el expediente separa una descripción de los tres grupos documentales pedidos. |
| Reception / clarification | `REQUEST_SUFFICIENT` — “La solicitud permite identificar los documentos y periodos” | Sí | Bajo: la opción afirma una valoración; los IDs de ciclo y tipos de documento permiten comprobarla. |
| Reception / clarification | `CLARIFICATION_NEEDED` — “Hace falta delimitar el alcance” | No | Bajo: opción común, no respaldada por una ambigüedad concreta en fechas/tipos. |
| Reception / competence | `FULL` — “La institución tiene competencia completa” | Sí | Bajo: se apoya en el sujeto y ámbito documentados, no en una palabra del label. |
| Reception / competence | `PARTIAL` — “La institución sólo tiene competencia sobre una parte” | No | Bajo: distractor profesional, pero ningún hecho desplaza parte del expediente fuera de la institución. |
| Reception / competence | `NONE` — “La institución no tiene competencia” | No | Bajo: la propia identidad del sujeto en el expediente y los tipos de documentos lo contradicen. |
| Reception / competence | `UNDETERMINED` — “No es posible determinarlo aún” | No | Bajo: el expediente identifica el sujeto y la función institucional; no depende de conocer un organigrama real. |
| Reception / publication | `PARTIAL` — “Una parte puede consultarse en el recurso público” | Sí | Medio: el recurso es explícito; no indica si el jugador reconoce que los otros componentes faltan. |
| Reception / publication | `YES` — “Toda la información solicitada ya está disponible” | No | Bajo: contradice los componentes no cubiertos por la referencia. |
| Reception / publication | `NO` — “Nada de lo solicitado está publicado” | No | Bajo: ignora las convocatorias y reglas de la referencia sintética. |
| Reception / publication | `UNCERTAIN` — “Aún no puede determinarse” | No | Bajo: el alcance del recurso público está descrito suficientemente para la valoración del ejercicio. |
| Routing | `PROGRAM_DESIGN` — “Unidad de diseño del programa” | Sí | Bajo–medio: nombre funcional; la relación se infiere de los actos de aprobar/emitar instrumentos. |
| Routing | `SUPPORTS_OPERATIONS` — “Equipo de operación de apoyos” | Sí | Bajo–medio: exige conectar recepción de lotes, entrega y cortes de operación. |
| Routing | `FINANCE_RECONCILIATION` — “Unidad de conciliación financiera” | Sí | Bajo–medio: exige conectar conciliación y montos por ciclo. |
| Routing | `PUBLICATION_SUPPORT` — “Servicio de publicaciones institucionales” | No | Medio: plausible porque formatea la página; los hechos delimitan que no origina registros operativos/financieros. No se usa como distractor si los hechos reales no sostienen esa delimitación. |
| Search | `SUFFICIENT` — “La evidencia permite cerrar la búsqueda” | No | Medio: dos respuestas positivas pueden inducir a cerrar sin detectar el ciclo operativo no verificado. |
| Search | `INSUFFICIENT` — “Falta completar o documentar una parte de la búsqueda” | Sí | Medio: se llega al ID al comparar alcance, filtro temporal y método; no hay un literal “insuficiente” en evidencia. |
| Search | `UNCLEAR` — “No hay datos suficientes para valorar la constancia” | No | Bajo: el registro operativo sí declara un alcance acotado; la incertidumbre no es total. |
| Search / gaps | `UNVERIFIED_PERIOD` — “Un ciclo solicitado no aparece acreditado en la consulta operativa” | Sí | Medio: requiere comparar ciclos solicitados con el filtro reportado. |
| Search / gaps | `MISSING_METHOD` — “La respuesta no permite saber qué consulta cubrió el segundo ciclo” | Sí | Medio: deriva de la ausencia de detalle de método/archivo, no de palabra copiada. |
| Search / gaps | `UNLISTED_REPOSITORY` — “No se identifica la fuente histórica revisada” | Sólo si evidencia final lo sustenta | Medio: no incluir como expected por defecto; el autor debe describir evidencia que pruebe esta ausencia. |
| Response | `REQUEST_ADDITIONAL_SEARCH` — “Completar la búsqueda de registros operativos del ciclo pendiente” | Sí | Medio: integra los resultados positivos con el gap; no debe repetir la constancia ni anunciar la acción. |
| Response | `CONTINUE_TO_MESA2` — “Continuar a análisis documental” | No | Medio: suena profesional porque ya hay archivos, pero el resultado operativo no está suficientemente establecido. |
| Response | `RESPOND_DIRECTLY` — “Preparar una respuesta con lo ya localizado” | No | Medio: plausible por el material público y financiero, incorrecta para cerrar todo lo solicitado mientras falta una búsqueda material. |

Un distractor no se considera profesionalmente plausible si sólo es absurdo. Tampoco se conserva si, tras revisar hechos y reglas, puede defenderse como correcta. Si una opción es razonable pero corresponde a un subpaso que el caso no modela, los hechos deben explicar por qué ese subpaso queda fuera.

## Competencias y soporte normativo

| Competency | Evidencia de medición propuesta |
| --- | --- |
| C1 — Comprensión de la solicitud | Tres grupos de registros y los dos ciclos se capturan sin ampliar/reducir el alcance. |
| C2 — Competencia y orientación | Reconoce competencia institucional completa y distingue la unidad que publica de custodios de origen. |
| C3 — Búsqueda y exhaustividad | Turna a las tres funciones pertinentes y no trata el reporte operativo incompleto como búsqueda suficiente. |
| C4 — Máxima publicidad | Reconoce `PARTIAL`, conserva accesible la parte publicada y no la usa para omitir la búsqueda del resto. |

No medir C5–C12: el supuesto no necesita datos personales, clasificación, testado, reserva, Comité, recursos ni cumplimiento.

Las LegalReferences actuales de la Ley estatal 2026 (arts. 3, 4, 118, 124, 125, 126 y 130) son candidatas para las proposiciones enumeradas. No se copian referencias como Rules listas para el caso: los IDs, expected decisions, condiciones y explicaciones son distintos. Cada regla nueva requiere su propio test y validación del Knowledge Bundle. No se aprueba ninguna regla en este diseño. No se añade Art. 132 porque no se evalúa plazo; tampoco Art. 131 ni disposiciones de testado.

### Limitaciones actuales de score

El scorer v1 puede diferenciar expected outcomes por regla y acumular resultados por decisión/competencia sin rediseñar sus umbrales. No puede expresar todavía la dependencia central de este caso: la respuesta `REQUEST_ADDITIONAL_SEARCH` es correcta **por** el gap de la etapa Search, y `CONTINUE_TO_MESA2` sería incorrecto si ese gap persiste. `evaluateSession` evalúa cada Decision por separado; las condiciones y outcomes disponibles no consultan las decisiones de otras etapas. Además, el `MESA1_ACCREDITATION_POLICY` actual conserva 85 global pero no configura competencias críticas, y las reglas Golden actuales asignan C1. Por tanto:

- Antes de afirmar que el Foundational mide integración, se necesita una extensión mínima de evaluación a nivel de caso/Attempt que valide relaciones entre etapas y produzca trazabilidad al Rule pertinente sin duplicar penalizaciones.
- El nuevo bundle debe mapear Rules de manera deliberada a C1–C4 y tener pruebas de error por competencia. No cambiar umbrales ni configurar acreditación crítica en esta fase de diseño.
- Hasta que currículo y política sean aprobados, este caso puede ser evaluación formativa Foundational, pero no la única prueba de acreditación profesional.

## Aleatorización futura

No habrá generador dinámico. Case Bank y opciones conservarán IDs semánticos estables bajo seed. Variación futura, sólo mediante variantes authored/reviewed equivalentes: alias de programa/personas ficticias, nombres de ciclos, tipos de registros, función asignada a cada custodio, orden visual de opciones y distractores aprobados. No variar reglas, disponibilidad normativa, relación de custodia ni esperados sin versión de caso/Bundle nuevos y pruebas que demuestren equivalencia semántica.

## Contrato de interacción y presentación

El caso conserva el loop `OFFICE → interacción dirigida → Task → decisión estructurada → submit → OFFICE → siguiente etapa`. Usa `SingleDecision`/`MultiDecision`, IDs de catálogo y la evidencia apropiada a cada stage. No requiere nuevo tipo de interacción, texto libre, otro sistema de transición ni cambios de OfficeScene. La presentación muestra la oficina como hub; el propósito y dificultad se presentan en el selector, sin score anticipado ni respuesta esperada.

## No objetivos de esta especificación

No implementar el CaseVariant, reglas, bundle, score, acreditación, selector, nueva Home, escena, assets ni generador. No usar hechos de una variante Practice como expected truth del nuevo caso. No introducir Testado, confidencialidad, reserva, Comité, recurso, Mesa 2 o un directorio UG global.
