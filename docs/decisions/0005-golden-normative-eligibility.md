# ADR 0005: Golden normative eligibility gate

Estado: aceptado e implementado. Golden Evaluation es elegible mediante validación fail-closed; interfaz, flujo longitudinal y E2E Golden están implementados.

El caso sintético `SERVICIOS_CONTRATO_GOLDEN_V1` se materializa desde `goldenContractCase.ts` como CaseVariant versionado. Las nueve variantes existentes conservan `PRACTICE_ONLY`. Con el bundle congelado `golden-mesa1-contracts-v1` v1.1.0, el Golden es el único de ese catálogo elegible para Evaluation. El selector, el flujo de cuatro etapas y el E2E Golden están habilitados.

La Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato expedida el 8 de abril de 2026 es la fuente normativa: artículos 3, 4, 118, 124, 125, 126 y 130. Los artículos 3 y 4 sustentan el ámbito de sujetos obligados y acceso a información de organismos autónomos; el artículo 130 conserva su función para incompetencia/competencia parcial. El proceso de contratos de la Dirección de Recursos Humanos de la Universidad de Guanajuato se identifica como `INSTITUTIONAL_PROCESS`; aporta contexto de custodia plausible, no fundamento jurídico de transparencia. Personas, referencia pública, expediente y búsquedas del caso son sintéticos.

Cada regla Golden aprobada referencia una disposición vigente de la fuente normativa y una decisión esperada del caso. El artículo 124 sustenta el acceso a documentos existentes; el paso de expediente localizado a análisis documental es una transición didáctica interna, no una obligación textual de remitirlo a una mesa determinada. No se incorporan reglas de testado, clasificación, versión pública ni Comité.

`PARTIAL` significa que sólo algunos componentes solicitados se encuentran publicados; no representa acceso restringido ni versión pública. Los IDs son semántica evaluable; labels y `requestSummary` son presentación. El turno compara el conjunto de IDs sin depender de su orden.

El gate de elegibilidad comprueba congelación profunda del caso y bundle, seed válida, versión/bundle, expected decisions, cobertura de las decisiones por reglas aprobadas, referencias CURRENT y fuentes normativas IN_FORCE. El inicio de intentos del bundle institucional aplica el gate; la restauración verifica el catálogo serializado contra el caso canónico antes de congelarlo nuevamente. El bundle tiene fingerprint y estado FROZEN mediante los contratos existentes.

La orquestación de Evaluation conserva un solo Attempt, usa sus checkpoints y bloquea etapas en orden. La validación de elegibilidad y el bundle son contratos de dominio reales; no se habilitó Evaluation para las nueve variantes Practice. La integridad histórica y la validación en la frontera de envío se documentan en ADR 0006.
