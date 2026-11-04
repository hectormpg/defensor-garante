# Gate 8C.1 — Recepción como actividad de análisis

## Diseño aprobado por el alcance del Gate

La Recepción Golden se convierte en una mesa de trabajo documental manteniendo el vocabulario visual de Gate 8C: carpeta azul, papel claro, oro y amarillo institucionales. El participante puede seleccionar texto original y crear marcas manuales con una nota propia; las marcas se pueden quitar y existen sólo mientras la pantalla está abierta. La solicitud conserva su texto fuente intacto.

Las cuatro valoraciones actuales permanecen como herramientas independientes. Un resumen persistente de las selecciones refleja las etiquetas de las opciones elegidas y permite volver a editarlas. El resumen no opina sobre su corrección. La confirmación existente muestra ese resumen antes del registro y conserva cancelación, bloqueo de Evaluation y envío mediante el formulario/controller actuales. En móvil siempre se ve el nombre del expediente y un acceso claro al documento.

El botón `Finalizar evaluación` continuará sujeto exclusivamente a `Mesa1Controller.canFinalizeEvaluation()`. La interfaz explicará qué etapa falta tomando `Mesa1EvaluationProgress.nextStage`; no añadirá una segunda validación. El controller ya rechaza el envío de una evaluación estructurada incompleta.

## Enfoques considerados

1. **Marcas nativas sobre selección textual — elegido.** Conserva exactamente el documento, permite seleccionar texto con la selección nativa del navegador y guarda rangos y notas sólo en estado local. No exige arrastrar elementos.
2. **Documento segmentado en fragmentos clicables.** Haría la anotación muy visible, pero requeriría reescribir/segmentar narración y documentos, con riesgo de alterar o perder texto fuente.
3. **Lista de citas sin marca en el documento.** Es simple y accesible, pero no comunica qué fragmento corresponde a cada nota al volver al expediente.

## Límites

- Sólo cambia la presentación de Recepción Golden; las otras etapas y casos conservan su interfaz.
- Las anotaciones no completan campos, no se guardan en decisiones y no participan en scoring.
- No se agrega fundamento, pista, respuesta esperada ni nueva regla jurídica.
- El texto original se mantiene en el expediente y la Evaluación conserva feedback diferido.
- La oficina 3D, hotspots, avatar, fallback e imagen maestra no se modifican.

## Interacción implementada

- La persona selecciona texto del expediente con las herramientas nativas del navegador, escribe una nota propia y marca el fragmento. La selección se resalta sobre el documento y la cita permanece junto a una nota editable y removible.
- Las marcas y notas sólo existen mientras está montada la pantalla. No se incluyen en el formulario, la decisión, la persistencia ni el scoring. Añadir o retirar una nota no selecciona una respuesta.
- La ficha mantiene las cuatro valoraciones existentes. El resumen de registro presenta los nombres de las opciones seleccionadas, ofrece edición directa por grupo y no consulta ni expone sus valores esperados.
- En móvil, el nombre del expediente queda visible aunque el documento esté plegado; el control para abrirlo permanece al inicio de la ficha.
- La pantalla bloquea la edición de anotaciones en review-only junto con las respuestas.

## Cierre de evaluación

La investigación encontró que `Finalizar evaluación` se muestra en la oficina después de Recepción, pero está deshabilitado. `Mesa1Controller.canFinalizeEvaluation()` exige todas las etapas estructuradas y `submitEvaluation()` rechaza el envío incompleto; la prueba existente del controller ya comprobaba ese rechazo. La regresión E2E demuestra que tras registrar sólo Recepción el botón está deshabilitado, no aparece Resultado y se puede continuar a Turnado. Se añadió el texto: “El cierre se habilita al registrar las cuatro etapas del expediente.” La validación del dominio sigue siendo la única autoridad.

## Evidencia visual

Las capturas comparan el flujo Gate 8C anterior al cambio con el expediente anotado, el resumen justo antes del registro y el resultado final. Las capturas son generadas por Playwright, no por participantes humanos.

| Resolución | Expediente anterior | Expediente anotado | Revisión de valoraciones | Resultado |
|---|---|---|---|---|
| 1440×900 | [Antes](evidence/document-before-1440.png) | [Anotado](evidence/document-annotated-1440.png) | [Revisar](evidence/decision-review-1440.png) | [Resultado](evidence/result-1440.png) |
| 1366×768 | [Antes](evidence/document-before-1366.png) | [Anotado](evidence/document-annotated-1366.png) | [Revisar](evidence/decision-review-1366.png) | [Resultado](evidence/result-1366.png) |
| 390×844 | [Antes](evidence/document-before-390.png) | [Anotado](evidence/document-annotated-390.png) | [Revisar](evidence/decision-review-390.png) | [Resultado](evidence/result-390.png) |

`capture.mjs` reproduce el recorrido con el servidor aislado administrado. Incluye la marca visible, la nota editada por el participante, la revisión de las cuatro valoraciones y el Resultado posterior a las etapas restantes.

## Verificación y límites

- Golden, Foundational, Triplex, Práctica, fallback 2D, persistencia, revisión histórica, seis hotspots y la oficina 3D conservan sus contratos. Sólo Recepción Golden recibe el escritorio documental.
- La marca en línea usa CSS Custom Highlight API del navegador; la lista de citas y notas es accesible como contenido DOM. La matriz automatizada se ejecuta en Chromium.
- El detector visual señaló Arial, heredado de la primera versión del escritorio; se cambió a `system-ui` sin añadir fuentes ni dependencias.
- En móvil el documento conserva su contenido y requiere desplazamiento vertical para leerlo. El resumen completo usa un diálogo desplazable para no ocultar los cuatro grupos.
- No se ha hecho una prueba humana de descubrimiento ni de comprensión. Las capturas y E2E no sustituyen esa revisión.
- La imagen maestra no se editó. SHA-256 esperado: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

## Verificación final

- `npm test`: PASS, 347/347 pruebas en 64 archivos.
- `npm run typecheck`: PASS.
- `npm run build`: PASS, 657 módulos. Permanece el aviso de tamaño del chunk `OfficeScene` (938.67 kB), fuera del alcance de este Gate.
- `npm run test:e2e`: PASS, 20/20 en 51.2 s; el runner liberó el puerto 58951 y salió con código 0.
- `git diff --check`: PASS.

El SHA-256 de la imagen maestra se verificó como `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.
