# Gate 8G.1 — pulido de HUD y experiencia móvil

Base: `96420e13c7be265b8b8350004631e4eb2304d171`, worktree `feat-testado-8f`.

Commit de implementación: `f358f72203849c15838fa25d51366c60ec24fe5c`.

El encabezado móvil usa menos espacio y conserva título, modo, expediente, acceso a Testado y su aclaración. Las cuatro etapas conservan sus nombres y estados; la etapa actual depende del progreso del procedimiento, independientemente de la estación seleccionada. La siguiente acción disponible sigue consumiendo la proyección existente.

El HUD añade flechas de 44 px que indican estaciones fuera de vista y se deshabilitan en los extremos. La selección por HUD o mobiliario y el foco de teclado revelan la estación mediante scroll horizontal, sin desplazar la página. ResizeObserver mantiene ese comportamiento al cambiar de tamaño. La medición descuenta el espacio que ocuparían las flechas para que no persistan innecesariamente al ampliar la ventana.

El contexto usa un detalle nativo contraíble, con etiqueta «Estación seleccionada», estado y motivo completo del bloqueo. Contraerlo conserva la selección. Cambiar de estación abre su detalle. Los bloqueos usan candado, borde discontinuo y explicación; «Finalizar evaluación» tiene una apariencia deshabilitada diferenciada. Las condiciones de habilitación se conservan.

## Validación

| Comprobación | Resultado |
| --- | --- |
| Unitarias, `npm test` | 359 PASS, 66 archivos |
| Typecheck, `npm run typecheck` | PASS, salida 0 |
| Build, `npm run build` | PASS, salida 0 |
| E2E completas, `npm run test:e2e` | 41 PASS, 2.4 min, puerto liberado |
| Integridad de capturas y archivos protegidos | 20 capturas + 87 archivos, 0 diferencias |
| Revisión visual humana | PENDING |

Logs: [unitarias](unit-tests.log), [typecheck](typecheck.log), [build](build.log), [E2E](e2e.log). [validation.json](validation.json) registra comandos, salidas y estados. PowerShell conserva los avisos de npm/Three.js como registros de stderr; todos los comandos de validación terminaron con salida 0. Vite advierte del tamaño del chunk de la escena 3D.

La revisión de código independiente no encontró incidencias críticas o importantes. Detectó la persistencia de flechas al pasar de 390 a 740 px, corregida con una prueba que primero falló y después pasó. La inspección a 320 px detectó desbordamiento de texto en el plano 2D; se corrigió el ajuste de palabras y se comprobó geométricamente. No quedan hallazgos aplazados en este alcance.

El detector de diseño informó únicamente del borde lateral preexistente de `.mesa1-task__document` en `mesa1.css`; se conserva porque el rediseño de tareas está fuera del alcance.

## Evidencia real

Las capturas proceden de Chromium con Playwright. Se verificaron escritorio 1366/1440 px, móvil 320/390 px, redimensionamiento intermedio a 740 px, modo 3D y fallback 2D. El gesto táctil usa eventos reales del navegador mediante CDP; no es una prueba sobre un teléfono físico. No se evaluaron Safari, Firefox ni anuncios con un lector de pantalla real.

[evidence-manifest.json](evidence-manifest.json) enumera las 18 capturas con dimensiones y SHA-256. Para revisión directa: [oficina de escritorio](evidence/08-desktop-3d-initial-1440.png), [oficina móvil](evidence/06-mobile-3d-initial-390.png), [contexto contraído](evidence/03-mobile-collapsed-390.png) y [evaluación bloqueada](evidence/05-locked-evaluation-390.png).

| Captura en `evidence/` | Evidencia |
| --- | --- |
| `01-mobile-scroll-end-390.png` | Extremo final del HUD y Salida bloqueada |
| `02-mobile-focus-390.png` | Foco de teclado y regreso al inicio de la fila |
| `03-mobile-collapsed-390.png` | Contexto contraído, selección preservada |
| `04-mobile-return-fallback-390.png` | Regreso desde actividad, fallback 2D |
| `05-locked-evaluation-{320,390,1366,1440}.png` | Etapas, estación bloqueada y cierre deshabilitado |
| `06-mobile-3d-initial-390.png` | Oficina 3D móvil inicial |
| `07-mobile-3d-touch-selected-390.png` | Deslizamiento y selección táctil en 3D |
| `08-desktop-3d-initial-1440.png` | Oficina 3D de escritorio inicial |
| `09-desktop-furniture-selected-1440.png` | Selección real de Salida desde la impresora |
| `10-mobile-furniture-selection-revealed-390.png` | Estación seleccionada por mueble revelada tras reducir a móvil |
| `11-desktop-hud-selected-1440.png` | Recepción seleccionada desde HUD |
| `12-desktop-activity-opened-1440.png` | Apertura de la actividad mediante acción explícita |
| `13-desktop-return-office-1440.png` | Regreso a la oficina con la misma estación seleccionada |
| `14-desktop-testado-access-1440.png` | Acceso contextual a Testado preservado |
| `15-desktop-furniture-desk-1440.png` | Selección de Mesa desde el mobiliario |

La suite anterior conserva cobertura de los seis IDs y sus hotspots, selección de Mesa mediante mobiliario, apertura explícita desde HUD, bloqueo, retorno desde actividad y Testado, flujo completo de Práctica y Evaluación y paridad con fallback. Las capturas de esas regresiones se escriben ahora en `test-results`, separadas por prueba, sin sobrescribir auditorías históricas.

## Preservación

[integrity-baseline.json](integrity-baseline.json) registra los hashes de entrada de las 20 capturas modificadas preexistentes y de 87 archivos protegidos, incluidos Gate 8D, master/manifest, escena, avatar, cámara, mobiliario, hotspots, aplicación, dominio, contenido y escritorio Testado. [integrity-result.txt](integrity-result.txt) registra la comparación final. Las 20 capturas quedan modificadas y sin incluir en los commits de este gate.

Master `DG-OFFICE-ART-LOCK-001`: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

Para repetir la comprobación de integridad desde cualquier directorio:

```powershell
& C:/Desarrollo/Defensor/.worktrees/feat-testado-8f/docs/audits/gate-8g1/verify-integrity.ps1
```

Implementación y evidencia se entregan para revisión. No se publica, integra ni declara aprobación visual humana.

```text
GATE_8G1=PASS
MOBILE_LAYOUT=PASS
HUD_SCROLL=PASS
STATE_CLARITY=PASS
HOTSPOT_PARITY=PASS
MESA1_REGRESSION=PASS
MASTER_REFERENCE_INTEGRITY=PASS
HUMAN_VISUAL_APPROVAL=PENDING
```
