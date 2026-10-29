# ADR 0005: Golden normative eligibility gate

Estado: aceptado para el gate de contenido; interfaz y flujo de Evaluation pendientes.

El caso sintético `SERVICIOS_CONTRATO_GOLDEN_V1` se materializa desde `goldenContractCase.ts` como CaseVariant versionado. Las nueve variantes existentes conservan `PRACTICE_ONLY`. Con el bundle congelado `golden-mesa1-contracts-v1`, el Golden es el único de ese catálogo elegible para Evaluation. No se habilita todavía un selector ni se afirma un flujo de juego completado.

La Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato expedida el 8 de abril de 2026 es la fuente normativa: artículos 118, 124, 125, 126 y 130. El proceso de contratos de la Dirección de Recursos Humanos de la Universidad de Guanajuato se identifica como `INSTITUTIONAL_PROCESS`; aporta contexto de custodia plausible, no fundamento jurídico de transparencia. Personas, referencia pública, expediente y búsquedas del caso son sintéticos.

Cada regla Golden aprobada referencia una disposición vigente de la fuente normativa y una decisión esperada del caso. El artículo 124 sustenta el acceso a documentos existentes; el paso de expediente localizado a análisis documental es una transición didáctica interna, no una obligación textual de remitirlo a una mesa determinada. No se incorporan reglas de testado, clasificación, versión pública ni Comité.

`PARTIAL` significa que sólo algunos componentes solicitados se encuentran publicados; no representa acceso restringido ni versión pública. Los IDs son semántica evaluable; labels y `requestSummary` son presentación. El turno compara el conjunto de IDs sin depender de su orden.

El gate de elegibilidad comprueba congelación profunda del caso y bundle, seed válida, versión/bundle, expected decisions, cobertura de las decisiones por reglas aprobadas, referencias CURRENT y fuentes normativas IN_FORCE. El inicio de intentos del bundle institucional aplica el gate; la restauración verifica el catálogo serializado contra el caso canónico antes de congelarlo nuevamente. El bundle tiene fingerprint y estado FROZEN mediante los contratos existentes.

Este ADR no habilita la orquestación visual ni el E2E Golden: ambas tareas siguen pendientes. Los contratos existentes de `Source`, `LegalReference`, `Rule`, `KnowledgeBundle`, versión de caso, `validateMesa1KnowledgeBundle` y el selector de roster se reutilizan; se añadió el tipo de fuente institucional y el gate diagnóstico específico de decisiones estructuradas.
