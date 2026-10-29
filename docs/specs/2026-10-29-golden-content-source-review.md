# Golden Content Pack v1 — revisión inicial de fuentes

Estado: investigación inicial; no autoriza Evaluation ni sustituye validación normativa del bundle.

- [Decreto de 8 de abril de 2026, Periódico Oficial de Guanajuato](https://transparencia.guanajuato.gob.mx/bibliotecadigital/anexos/Ley_de_Transparencia_Acceso_Informacion_Publica_Guanajuato.pdf): texto expedido de la Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato. Los artículos 124, 125 y 126 tratan, respectivamente, documentos existentes, información disponible al público y turno a todas las áreas competentes para búsqueda exhaustiva y razonable. Verificar vigencia consolidada y cada proposición antes de asociar estados CURRENT/IN_FORCE o aprobar reglas.
- [Contratos, Dirección de Recursos Humanos de la Universidad de Guanajuato](https://drh.ugto.mx/contratos.html): contexto institucional sobre trámite de contratos de prestación de servicios profesionales. Es fuente de proceso institucional, no fuente normativa de transparencia. No acredita por sí sola el contenido del expediente sintético ni la custodia de cada documento concreto.

El caso encargado es sintético; sus personas, contratación, referencia pública y evidencia de búsqueda no son hechos reales. El rol DEPENDENCIA_SOLICITANTE es sintético. La autoridad garante no es área de búsqueda.

## Trabajo pendiente y compatibilidad

No existe todavía el caso ni el bundle golden. Las nueve variantes actuales permanecen PRACTICE_ONLY. El enum PublicInformationAssessment sólo ofrece YES, NO y UNCERTAIN: la publicación parcial necesita representación tipada y migración probada. El evaluador compara la totalidad de selectedValue con el outcome; RequestTriageTask incluye requestSummary derivado de labels en ese valor. Antes de aprobar reglas, separar ese resumen de la respuesta evaluada o garantizar que no afecte igualdad ni scoring; probar cambio de labels y orden. La salida CONTINUE_TO_MESA2 representa continuidad a análisis sustantivo, sin prejuzgar testado.

También faltan reglas específicas, referencias completas, validación de elegibilidad fail-closed, integración de SingleDecision/MultiDecision, flujo Evaluation cerrado y E2E específico. La revisión de artículos de solicitud/aclaración, competencia, funciones de UT y respuesta todavía debe completarse; no asignarles artículos por analogía ni marcar reglas como aprobadas sólo por existir un documento fuente.

## Actualización posterior a la revisión inicial

Desde los commits 221a9d6 y 00f40e4, Recepción incluye `PARTIAL` junto a `YES`, `NO` y `UNCERTAIN`; representa publicación de algunos componentes, no clasificación, testado ni versión pública. Las reglas de Recepción con outcomes estructurados comparan campos semánticos y el conjunto de IDs sin usar `requestSummary`. Estas actualizaciones corrigen las dos observaciones anteriores; el Golden y su validación aún no existen.

Los artículos 124, 125 y 126 identificados arriba son candidatos de trazabilidad para documentos existentes, información pública y búsqueda/turno. La relación final entre cada regla, la referencia y su fuente debe validarse cuando se construya el bundle. DRH/Contratos permanece como contexto institucional, no como ley de transparencia. Ninguna referencia a la legislación estatal abrogada debe reutilizarse para el Golden.
