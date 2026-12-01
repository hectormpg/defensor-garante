# Gate 8L — Ajuste del escritorio experimental de Turnado

## Objetivo

Hacer que el directorio de la vertical slice experimental funcione como herramienta de consulta y que la revisión muestre el documento completo antes de registrar, conservando la ruta y el contrato actuales.

## Estado actual observado

El Case Bank de `NOMINA_DIRECT_ROUTING_V1` provee tres nombres de área, pero `mesa1OptionsForCase` no incluye fichas de repositorios o documentos para esas opciones. No se modificará el Case Bank. El escritorio experimental tendrá fichas auxiliares propias, etiquetadas como ficticias, balanceadas y sin indicar un destinatario correcto ni atribuir competencias reales.

El texto sintético de Práctica en Recepción especifica el periodo «del 1 de enero al 31 de marzo de 2025». Si la ficha registrada trae otro fragmento, el borrador y la revisión compararán ambas citas en una observación didáctica de integridad textual; la cita de Recepción permanecerá literal e inmutable.

## Diseño

- Mantener el escritorio y la ruta opt-in existentes.
- Convertir cada fila del directorio en una ficha consultable. La acción de asignación aparece dentro de la ficha abierta, tras mostrar ejemplos documentales hipotéticos y por qué podrían relacionarse con la solicitud.
- Redactar la instrucción como dos frases breves a partir exclusivamente de las citas registradas de objeto, periodo y modalidad. Mostrar destinatarios por separado y conservar la sección de referencias con citas y procedencia.
- Ampliar el diálogo de revisión con el documento que se registrará, las áreas, la observación textual cuando aplique y las referencias de Recepción. Desde ahí se pueden editar asignaciones o confirmar.
- El registro continúa enviando únicamente `selectedAreaIds`; el documento registrado permanece de solo lectura.
- Añadir verificación E2E de consulta, cambio documental, periodo heredado en revisión/registro, contrato, regresión estándar/Evaluación, vista móvil y una captura de la oficina 3D existente.

## Alcance y exclusiones

Sólo se modifica la presentación experimental de Turnado, sus fichas ficticias locales, pruebas y evidencias. No se modifica el Case Bank, controller, scoring, reglas jurídicas, Evaluación, flujo estándar, arte/oficina 3D, ni se implementa Búsqueda o Salida.

## Baselines

El inventario de 107 artefactos registrado para el cierre anterior es mixto: 30 PNG, 14 documentos y 63 archivos fuente. El reporte anterior de 132 se refiere a capturas históricas protegidas. Son inventarios de distinto alcance y no se inferirá que los hashes de 107 acreditan la integridad de 132. Se conservarán y verificarán por separado cuando exista el inventario de hashes correspondiente.

## Criterio de cierre

`HUMAN_GAMEPLAY_APPROVAL=PENDING`; evidencia técnica y visual lista para revisión humana. No se inicia Búsqueda ni Salida.
