# Golden Content Pack v1 — revisión inicial de fuentes

Estado de la revisión inicial: la investigación por sí sola no autorizaba Evaluation. La aprobación posterior está condicionada al bundle congelado y validado descrito al final de este documento.

- [Decreto de 8 de abril de 2026, Periódico Oficial de Guanajuato](https://transparencia.guanajuato.gob.mx/bibliotecadigital/anexos/Ley_de_Transparencia_Acceso_Informacion_Publica_Guanajuato.pdf): texto expedido de la Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato. Los artículos 124, 125 y 126 tratan, respectivamente, documentos existentes, información disponible al público y turno a todas las áreas competentes para búsqueda exhaustiva y razonable. Verificar vigencia consolidada y cada proposición antes de asociar estados CURRENT/IN_FORCE o aprobar reglas.
- [Contratos, Dirección de Recursos Humanos de la Universidad de Guanajuato](https://drh.ugto.mx/contratos.html): contexto institucional sobre trámite de contratos de prestación de servicios profesionales. Es fuente de proceso institucional, no fuente normativa de transparencia. No acredita por sí sola el contenido del expediente sintético ni la custodia de cada documento concreto.

El caso encargado es sintético; sus personas, contratación, referencia pública y evidencia de búsqueda no son hechos reales. El rol DEPENDENCIA_SOLICITANTE es sintético. La autoridad garante no es área de búsqueda.

## Estado implementado y trazabilidad de competencia

La revisión inicial y sus cautelas se conservan como historial. El Golden ya está aprobado para Evaluation mediante `GOLDEN_MESA1_CONTRACTS_V1` congelado. El bundle usa los artículos 3, 118, 124, 125, 126 y 130 de la Ley de 2026 según la decisión: artículo 3 para la categoría de sujetos obligados; artículo 130 para incompetencia/competencia parcial; artículo 118 para aclaración; artículos 124–126 para documentos existentes, información publicada, turno y búsqueda. No se incluye artículo 132 porque el Golden no evalúa plazo.

La regla de competencia total referencia conjuntamente los artículos 3, 4 y 130, con proposiciones separadas: 3 y 4 para sujeto obligado/acceso a información de organismos autónomos; 130 para incompetencia o competencia parcial. DRH/Contratos sigue siendo sólo `INSTITUTIONAL_PROCESS` y no participa en el fundamento jurídico. Datos del prestador, contrato, referencia pública y evidencia de consultas siguen siendo sintéticos. El bundle es v1.1.0; su fingerprint y freeze se recalculan desde el contenido.

## Conclusiones de la revisión inicial (históricas; sustituidas por la validación del bundle)

No existe todavía el caso ni el bundle golden. Las nueve variantes actuales permanecen PRACTICE_ONLY. El enum PublicInformationAssessment sólo ofrece YES, NO y UNCERTAIN: la publicación parcial necesita representación tipada y migración probada. El evaluador compara la totalidad de selectedValue con el outcome; RequestTriageTask incluye requestSummary derivado de labels en ese valor. Antes de aprobar reglas, separar ese resumen de la respuesta evaluada o garantizar que no afecte igualdad ni scoring; probar cambio de labels y orden. La salida CONTINUE_TO_MESA2 representa continuidad a análisis sustantivo, sin prejuzgar testado.

También faltan reglas específicas, referencias completas, validación de elegibilidad fail-closed, integración de SingleDecision/MultiDecision, flujo Evaluation cerrado y E2E específico. La revisión de artículos de solicitud/aclaración, competencia, funciones de UT y respuesta todavía debe completarse; no asignarles artículos por analogía ni marcar reglas como aprobadas sólo por existir un documento fuente.

## Actualización histórica anterior al Golden Content Pack

Desde los commits 221a9d6 y 00f40e4, Recepción incluye `PARTIAL` junto a `YES`, `NO` y `UNCERTAIN`; representa publicación de algunos componentes, no clasificación, testado ni versión pública. Las reglas de Recepción con outcomes estructurados comparan campos semánticos y el conjunto de IDs sin usar `requestSummary`. Estas actualizaciones corrigen las dos observaciones anteriores; el Golden y su validación aún no existen.

Los artículos 124, 125 y 126 identificados arriba son candidatos de trazabilidad para documentos existentes, información pública y búsqueda/turno. La relación final entre cada regla, la referencia y su fuente debe validarse cuando se construya el bundle. DRH/Contratos permanece como contexto institucional, no como ley de transparencia. Ninguna referencia a la legislación estatal abrogada debe reutilizarse para el Golden.

La validación final de referencias se registra en la sección "Estado implementado y trazabilidad de competencia". En particular, los artículos 3 y 4 se incorporaron para el alcance de sujetos obligados y el acceso a información en organismos autónomos; el artículo 130 sigue cubriendo incompetencia/competencia parcial. Los artículos 118, 124, 125 y 126 están asociados a reglas Golden específicas. El artículo 132 no se incluyó porque el resultado de Mesa 1 no evalúa plazos.
