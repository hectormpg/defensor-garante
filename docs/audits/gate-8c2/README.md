# Gate 8C.2 — Mesa documental de Recepción Golden

## Propuesta de experiencia

Recepción se organiza en cuatro espacios persistentes: **Documento**, **Herramientas**, **Notas** y **Revisión**. Una franja del expediente permanece visible durante el recorrido. Cambiar de espacio oculta la vista actual sin desmontar el documento ni el formulario, por lo que conserva el borrador y permite volver a consultar la solicitud desde cualquier herramienta.

En **Documento**, el participante selecciona texto fuente y escribe sus propias notas. **Notas** reúne las citas, notas editables, ubicación, y una relación opcional con una de las cuatro valoraciones. La bandeja vive sólo mientras la pantalla de Recepción está montada; al salir no se conserva. Una nota no forma parte del expediente ni de la decisión, y no se usa para determinar respuestas.

Las cuatro valoraciones conservan el formulario y el modelo actuales. Su estado se deriva del borrador: pendiente, con selección, lista para revisión o registrada. Estos rótulos describen el avance del trabajo y no su corrección. **Revisión** resume las cuatro elecciones, permite volver a editarlas y abre una confirmación compacta. En Evaluación la confirmación advierte que el registro es irreversible; cancelar conserva el borrador.

Si CSS Custom Highlight API no está disponible, las citas siguen visibles como texto y el control **Volver al fragmento** recupera la selección nativa del navegador; la ubicación y una marca textual accesible mantienen la referencia sin depender sólo del color.

## Alcance e integridad

Sólo cambia la experiencia de Recepción Golden. Anotaciones y relaciones son estado local de presentación, sin persistencia, scoring, criterios esperados ni respuestas automáticas. Se mantienen decisiones, Case Bank, Knowledge Bundles, evaluación, feedback diferido, revisión histórica, controller, hotspots, oficina 3D, avatar, fallback e imagen maestra.

## Implementación

- Las vistas Documento, Herramientas, Notas y Revisión mantienen montados el formulario y el texto fuente. El expediente activo queda visible, y Herramientas ofrece un acceso directo para consultarlo.
- Cada valoración muestra Pendiente, Con selección, Lista para revisión o Registrada según el borrador y el estado recibido. La habilitación de registro viene de `isRequestTriageDraftValid`; no se duplica la validación ni se consultan criterios de corrección.
- La bandeja personal ordena primero las citas guardadas; cada una conserva nota editable, ubicación, relación opcional y acciones para volver al fragmento o quitar la marca. Sus datos y referencias `Range` sólo existen durante el montaje de Recepción.
- Con CSS Custom Highlight API se dibuja una marca subrayada sobre el texto fuente. Sin esa API, la bandeja conserva la cita y ubicación, y **Volver al fragmento** desplaza el documento, enfoca el párrafo original y aplica una marca de foco temporal con contorno y atributo accesible.
- Revisión resume las cuatro valoraciones y permite edición. El diálogo nativo mantiene el foco, admite Escape y desplazamiento interno. En Evaluación explica la irreversibilidad. Cancelar no modifica las respuestas ni las notas.
- Se actualizaron las pruebas de review-only para recorrer la nueva vista Notas. La navegación y el registro siguen usando los botones, formulario y controller existentes.

## Comparación visual

Gate 8C.1 presentaba solicitud y herramientas en una misma página; en pantallas estrechas se abría y cerraba el documento por separado. Gate 8C.2 separa el trabajo en cuatro espacios, conserva el expediente activo y concentra una sola valoración visible. El texto de solicitud, selecciones y el contrato de dominio no cambian. Comparación móvil: [Gate 8C.1](../gate-8c1/evidence/document-before-390.png) y [Gate 8C.2](evidence/document-390x844.png).

Las imágenes son capturas automatizadas de Chromium, a tamaño exacto del viewport. El recorrido alcanza la oficina tras registrar únicamente Recepción, y conserva las demás etapas según el flujo existente.

| Viewport | Documento | Herramientas | Evidencias personales | Documento recuperado | Revisión | Confirmación | Regreso a oficina |
|---|---|---|---|---|---|---|---|
| 1440×900 | [Documento](evidence/document-1440x900.png) | [Herramientas](evidence/analysis-tools-1440x900.png) | [Notas](evidence/personal-evidence-1440x900.png) | [Fragmento](evidence/document-recovered-1440x900.png) | [Revisión](evidence/decision-review-1440x900.png) | [Confirmación](evidence/confirmation-1440x900.png) | [Oficina](evidence/office-after-registration-1440x900.png) |
| 1366×768 | [Documento](evidence/document-1366x768.png) | [Herramientas](evidence/analysis-tools-1366x768.png) | [Notas](evidence/personal-evidence-1366x768.png) | [Fragmento](evidence/document-recovered-1366x768.png) | [Revisión](evidence/decision-review-1366x768.png) | [Confirmación](evidence/confirmation-1366x768.png) | [Oficina](evidence/office-after-registration-1366x768.png) |
| 390×844 | [Documento](evidence/document-390x844.png) | [Herramientas](evidence/analysis-tools-390x844.png) | [Notas](evidence/personal-evidence-390x844.png) | [Fragmento](evidence/document-recovered-390x844.png) | [Revisión](evidence/decision-review-390x844.png) | [Confirmación](evidence/confirmation-390x844.png) | [Oficina](evidence/office-after-registration-390x844.png) |

## Verificación y límites

La suite E2E valida navegación, ausencia de desbordamiento horizontal, retorno y foco del fragmento, Escape con conservación del borrador, confirmación y retorno a oficina. El script de evidencia recorre la secuencia completa en los tres viewports y guarda capturas. Una prueba aparte deshabilita `CSS.highlights` al iniciar Chromium y verifica que la cita vuelva al foco del párrafo fuente. Las pruebas existentes cubren feedback diferido y restauración review-only. Se verifican nombres accesibles, landmarks, etiquetas, foco y teclado con Playwright; no se ejecutó un lector de pantalla real ni una prueba humana.

Resultados finales: `npm test` 349/349 en 64 archivos; `npm run typecheck` PASS; `npm run build` PASS con 657 módulos; `npm run test:e2e` 22/22 PASS, exit code 0 y puerto liberado; `node docs/audits/gate-8c2/capture.mjs` PASS en las tres resoluciones, exit code 0 y puerto liberado; `git diff --check` PASS. El build mantiene el aviso existente por el chunk de `OfficeScene` de 938.67 kB.

El rediseño continúa limitado a Recepción Golden. No se conserva la bandeja después de salir de Recepción ni al recargar; no se ha añadido almacenamiento. No se modifica Case Bank, scoring, Knowledge Bundles, resultados, decisiones, persistencia, fallback 2D, hotspots, oficina, avatar ni imagen maestra. El hash de `DG-OFFICE-ART-LOCK-001` debe permanecer `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.
