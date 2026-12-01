# Gate 8H.1 — Recepción documental jugable

Base: `f919bc9d5efc6d83211c0c51f028747a911acfbc`.

Commit de implementación: `09bd6b24ef387d664020e1d02dc54784eb8fd1db`. [validation.json](validation.json) registra las comprobaciones finales y [review.md](review.md) conserva la revisión independiente.

## Probar la versión

```powershell
npm run dev -- --host 127.0.0.1 --port 4173
```

Abrir `http://127.0.0.1:4173/?mesa1Seed=4242`, entrar a Mesa 1, iniciar Práctica, seleccionar Recepción y abrir la actividad. El seed de desarrollo reproduce «Solicitud sobre remuneraciones institucionales». La nueva presentación se limita a Recepción, Práctica y variante `NOMINA_DIRECT_ROUTING_V1`. Mesa de expediente, Golden y las demás variantes conservan su presentación anterior.

## Experiencia implementada

La solicitud se presenta sobre la superficie institucional de Testado. El documento contiene el texto, hechos y documentos del caso existente; no se agregó información jurídica ni contenido al Case Bank. Se puede seleccionar texto con el ratón o usar el control de párrafo mediante teclado/toque, anotar la cita, relacionarla con una valoración y volver al fragmento original. La cita se verifica al reconstruir la selección después de regresar a la oficina.

Las herramientas llevan a las cuatro valoraciones sobre el documento. No hay pestañas ni Plumón de Testado. Las opciones, orden determinista, selección múltiple/simple, validación y construcción de la decisión se reutilizan. Las opciones aparecen como filas en el área de trabajo lateral. Su estado indica si se preparó una selección, sin indicar corrección.

«Registrar decisión» y «Revisar y registrar» llevan a la misma revisión previa. Cada valoración puede editarse desde la confirmación. Escape cancela y devuelve el foco; confirmar utiliza el submit original y transita al registro/retroalimentación existente. Volver a la oficina conserva las valoraciones y las citas añadidas a la bandeja durante el intento. No se incorpora ninguna nota al contrato de decisión ni se persiste el progreso de Práctica al recargar.

## Componentes compartidos

- `src/features/documents/DocumentViewport.tsx`: superficie, ajuste de página/ancho, zoom y controles extraídos de Testado. Testado y Recepción usan la misma implementación.
- `src/features/documents/DocumentAnnotations.tsx`: selección, citas, resaltado opcional y notas extraídos de Golden. Golden mantiene su importación mediante una reexportación compatible. Las citas guardadas usan offsets y verificación del texto para sobrevivir al cambio de DOM.
- `src/features/documents/DecisionReviewDialog.tsx`: resumen editable y confirmación de actuaciones para futuras actividades.
- `ReceptionDocumentDesk`: composición de Recepción; consume el formulario y la decisión existentes.

La extracción de Testado afecta únicamente a su presentación. `state.ts`, `payroll.ts` y las condiciones de intervención/registro se conservan intactos. Las cinco reglas de CSS de la superficie se trasladaron sin cambio de valores.

## Comparación anterior / nueva

[before/](before/) contiene capturas reales del producto base: solicitud, borrador, registro y Testado a 1440 y 390 px. `result-*.json` conserva el resultado visible anterior con las decisiones utilizadas. [capture-before.mjs](capture-before.mjs) exige el HEAD base y se ejecutó antes de modificar el producto.

La prueba nueva realiza las mismas selecciones y compara exactamente el resultado registrado con esos JSON. Además, las unitarias comparan los payloads completos de **224 combinaciones válidas** entre el formulario clásico y el documental, incluido el timestamp determinista. El constructor y callback de registro se conservan.

Para aislar la comparación del visor de las diferencias de scroll del recorrido completo, la prueba obtiene la UI y CSS anteriores mediante `git show` del commit base y los monta en un documento HTML estándar con React StrictMode, viewport y motor idénticos. Compara los píxeles del área documental de Testado, sin tolerancia. Los archivos temporales de ese montaje quedan en `test-results`. Las capturas `before/testado-isolated-*.png` documentan la referencia reproducida; las capturas iniciales del recorrido completo se conservan separadas.

## Validación

| Comprobación | Resultado |
| --- | --- |
| Unitarias | 361 PASS, 66 archivos |
| E2E completas | 47 PASS, puerto liberado |
| Typecheck | PASS |
| Build | PASS |
| Integridad | 411 archivos protegidos, 0 diferencias |
| Detector de interfaz | Sin hallazgos mecánicos |
| Revisión independiente | Sin defectos críticos o importantes |
| Aprobación humana de juego | PENDING |

Logs: [unitarias](unit-tests.log), [E2E](e2e.log), [typecheck](typecheck.log), [build](build.log). Los avisos de npm/Three.js y del tamaño del chunk 3D se conservan en los logs.

La revisión independiente dejó tres observaciones menores para la revisión humana: la barra móvil ocupa espacio antes de la narrativa; la nota aún no añadida a la bandeja no sobrevive al retorno; los controles compartidos conservan los estilos globales de Testado, que actualmente se carga de forma anticipada. Ninguna bloquea el recorrido comprobado. No se inició una ampliación del alcance para corregirlas.

## Capturas

En [evidence/](evidence/):

Comparaciones directas: [Recepción anterior de escritorio](before/reception-1440.png), [escritorio nuevo](evidence/01a-viewport-1440.png), [vista móvil](evidence/01a-viewport-390.png), [citas y notas](evidence/02-evidence-1440.png), [confirmación](evidence/03-review-1440.png). [evidence-manifest.json](evidence-manifest.json) enumera las 31 capturas con dimensiones y SHA-256.

| Archivo | Estado |
| --- | --- |
| `01-document-{1366,1440,390}.png` | Escritorio documental completo |
| `01a-viewport-{1366,1440,390}.png` | Primer viewport real |
| `02-evidence-{1366,1440,390}.png` | Selecciones y anotaciones personales |
| `03-review-{1366,1440,390}.png` | Confirmación con resumen editable |
| `04-registered-{1366,1440,390}.png` | Registro/resultado existente, igual al anterior |
| `05-office-{1366,1440,390}.png` | Retorno con Recepción registrada |
| `06-touch-fallback-390.png` | Anotación táctil sin API de resaltado |
| `testado-{1440,390}.png` | Visor compartido en Testado |

Se comprueban selección nativa con ratón, selección de párrafo por teclado, toque, notas, navegación a fragmentos después de reabrir, borrador, modificación, confirmación, Escape y retorno. La batería anterior conserva cobertura de Golden, oficina 3D/HUD, fallback 2D, Evaluación, Testado y las otras etapas. Las capturas históricas de Gate 8G.1 se redirigen a resultados de prueba para conservar sus artefactos.

## Producto del piloto e integridad

El producto del piloto se identifica por el commit **`d66b6cb571d4bcb662aa02e49e03add785f0b064`**, protocolo **`DG-G8D-1.0.0`**. Ese objeto Git existe y permanece intacto. Los documentos del protocolo Gate 8D no se modificaron. Para recuperar su código sin cambiar este worktree se puede usar `git archive d66b6cb571d4bcb662aa02e49e03add785f0b064`.

[integrity-baseline.json](integrity-baseline.json) conserva hashes anteriores de 411 archivos: dominio, motor/scoring, controller, contenido/Case Bank/Knowledge Bundles, persistencia, oficina 3D, HUD, master, protocolo y auditorías históricas. Incluye los valores de entrada de las **20 capturas preexistentes modificadas de Gate 8F.2**, que siguen sin incluirse en los commits nuevos. Las cinco piezas de UI que requieren extracción/integración se excluyen expresamente de la comparación binaria y se verifican mediante diff, pruebas y capturas.

```powershell
node docs/audits/gate-8h1/verify-integrity.mjs
```

[integrity-result.json](integrity-result.json) registra la comprobación posterior a la implementación.

Las comprobaciones de interfaz se hicieron en Chromium; el toque se emula en el navegador. La validación no sustituye juego humano, lectores de pantalla reales ni pruebas físicas en iOS/Android. No se desplegó ni integró la rama.

```text
GATE_8H1=PASS
PROFESSIONAL_DESK=PASS
DOCUMENT_INTERACTION=PASS
GOLDEN_COMPATIBILITY=PASS
DOMAIN_INTEGRITY=PASS
OFFICE_INTEGRITY=PASS
HUMAN_GAMEPLAY_APPROVAL=PENDING
```
