# Gate 8P — cierre de Recepción Golden

Estado: candidata a revisión humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Alcance

Se conservaron la composición de dos objetos (solicitud y hoja), las valoraciones existentes, la revisión, la confirmación irreversible de Evaluación y el registro en controller. El cambio de experiencia consiste en:

- La misión inicial indica examinar la solicitud y luego usar la Hoja de actuación.
- La valoración activa muestra un control «Documento fuente · Solicitud del expediente» que lleva el foco a la solicitud y vuelve a la hoja sin perder el borrador.
- La acción «Anotar valoración» queda fuera del visor desplazable para que no tape las opciones.
- La hoja distribuye las tareas en dos columnas y, en pantallas anchas, las opciones iniciales en tres; el ancho móvil usa dos columnas y 320 px conserva una columna para esa valoración.
- La revisión aparece como una hoja física fijada a la carpeta y conserva Editar, Seguir revisando y Confirmar registro.
- Al volver tras registrar Recepción, la instrucción dice «Recepción quedó registrada. Siguiente acción: continúa en Turnado.» El progreso muestra Recepción respondida y Turnado en curso, y el HUD mantiene Turnado seleccionado.

No se cambiaron controller, scoring, Case Bank, contratos de decisiones, persistencia, Testado, reglas ni archivos de la oficina 3D. La revisión no muestra retroalimentación evaluativa anticipada.

## Comparación visual

La captura de antes se tomó de una ejecución anterior de Recepción, conservada en el directorio Gate existente. La captura posterior pertenece a una reserva nueva y exclusiva de Gate 8P.

| Antes | Después |
|---|---|
| Misión: «Lee la solicitud y marca…»; la selección aparecía sin una indicación explícita de usar la hoja. | Misión: «Examina la solicitud; después usa la Hoja de actuación…». La hoja muestra la procedencia y permite abrir la solicitud fuente. |
| ![Recepción antes de Gate 8P](/mnt/c/Desarrollo/Defensor/.worktrees/feat-testado-8f/docs/audits/gate-reception-gameplay/evidence/run-2026-11-17T18-42-48-065Z-aof1r32q/01-solicitud-y-mision-desktop.png) | ![Recepción después de Gate 8P](/mnt/c/Desarrollo/Defensor/.worktrees/feat-testado-8f/docs/audits/gate-8p-reception/evidence/candidate-2026-11-17T19-34-50-441Z-uwz4535l/01-desktop-inicio.png) |

La comparación sigue la dirección aprobada de la referencia 2: documento a la izquierda, portapapeles a la derecha y siguiente acción identificable. No se modificó ninguna de las cuatro referencias ni el arte 3D. El cambio es incremental sobre la mesa aprobada, no una reconstrucción visual.

## Cambios de esta ejecución

Archivos rastreados cuyo contenido difiere de la línea base registrada al inicio:

- `src/features/mesa1/ui/GoldenReceptionDesk.tsx`
- `src/features/mesa1/ui/GoldenReceptionDesk.test.tsx`
- `src/features/mesa1/ui/Mesa1Experience.tsx`
- `src/features/mesa1/ui/goldenReception.css`
- `tests/e2e/introductory-practice.spec.ts`
- `tests/e2e/mesa1-practice.spec.ts`

Además, `tests/e2e/golden-reception-gameplay.spec.ts` era un archivo sin seguimiento antes de Gate 8P; se ajustó su expectativa a la instrucción nueva. Se agregaron `src/features/mesa1/ui/GoldenReceptionGate8P.test.tsx` y `tests/e2e/gate-8p-reception.spec.ts`. Las capturas y manifiestos nuevos están bajo `docs/audits/gate-8p-reception/evidence/`.

## Verificación

- Unitarias: **76 archivos, 402 pruebas aprobadas**.
- Typecheck: aprobado.
- Build: aprobado; Vite mantiene el aviso existente de chunks grandes (incluido el chunk de oficina). No se tocó la oficina.
- E2E final: **21 pruebas, 16 aprobadas y 5 fallidas**. Las pruebas Gate 8P, Golden, Práctica, Familiarización y HUD pasan. Las cinco fallas están en Foundation (2) y Triplex (3), en los mismos puntos y con los mismos mensajes observados en la línea base previa: falta el encabezado de una constancia en Foundation y no aparece/habilita `finalize-evaluation` en Foundation/Triplex. La línea base tuvo 18 pruebas: 13 aprobadas y esas mismas 5 fallidas; Gate 8P añadió tres pruebas de continuidad/familiarización, todas aprobadas.
- Gate 8P valida 320 × 568 y 390 × 844, ausencia de desplazamiento del documento de página, selección por teclado, anotación, consulta de fuente con retorno sin pérdida del borrador, revisión interna desplazable, confirmación, estado de solo lectura y continuación a Turnado.
- La regresión de Recepción comprueba rectificación, registro y reapertura de la actuación en solo lectura. La E2E de Práctica informó que se renderizó el canvas WebGL 2.5D/3D; las pruebas del HUD 3D y su alternativa accesible también pasan.
- Los cuatro archivos protegidos comparados con hash antes/después (`Mesa1Controller.ts`, `scoring.ts`, `goldenContractCase.ts`, `Testado state.ts`) coinciden con el hash inicial. Los diez archivos de escena/oficina 3D comparados por diff siguen idénticos a la línea base de inicio.
- El `HEAD` continúa en `09bb05139346243866230d91f8846e83c3c04b69`, rama `feat/testado-gate-8f`. El estado inicial tenía 418 entradas de `git status` (336 modificadas rastreadas y 82 no rastreadas); al cierre tiene 421. No se limpió, restauró ni sobrescribió ninguno de esos cambios.

### Capturas

El recorrido E2E final produjo doce PNG en:

[`evidence/candidate-2026-11-17T19-34-50-441Z-uwz4535l`](</mnt/c/Desarrollo/Defensor/.worktrees/feat-testado-8f/docs/audits/gate-8p-reception/evidence/candidate-2026-11-17T19-34-50-441Z-uwz4535l>)

Incluye inicio de escritorio, documento a 320 px, hallazgo anotado, hoja a 390 px, consulta de fuente, revisión de escritorio, revisión y confirmación accesible a 320 px, registro a 390 px, oficina con Turnado siguiente y consulta de solo lectura en escritorio y móvil. `SHA256SUMS` verificó las doce imágenes. En total, 14 manifiestos no vacíos de Gate 8P verificaron correctamente; quedan dos reservas vacías de ejecuciones de prueba interrumpidas, sin imágenes que hashear. No se borraron ni alteraron.

## Integridad Git y plan de commits

No se hizo commit, merge ni push. La copia de trabajo tiene muchos cambios previos. Se reconstruyó en `/tmp` una copia exacta del contenido rastreado al inicio y la comparación determinó seis archivos rastreados cambiados durante esta ejecución; las nuevas pruebas/capturas y el test Golden preexistente sin seguimiento requieren tratamiento separado.

Plan propuesto, no ejecutado:

1. `feat(reception): clarify request-to-sheet workflow` — solamente los hunks Gate 8P de `GoldenReceptionDesk.tsx`, `Mesa1Experience.tsx` y `goldenReception.css`.
2. `test(reception): cover source, keyboard, mobile and handoff` — solamente los hunks Gate 8P de los tests rastreados y los dos archivos nuevos de prueba.
3. `docs(reception): add Gate 8P protocol and evidence` — este informe y únicamente la reserva final de evidencia con sus hashes.

`GIT_CHECKPOINT=BLOCKED`: el archivo E2E Golden editado ya era no rastreado al inicio y contiene trabajo de Gates anteriores; añadirlo completo incluiría contenido ajeno a esta ejecución. Además, el worktree tenía 82 entradas no rastreadas y cientos de cambios previos. Antes de cualquier checkpoint hay que separar ese test en un parche nuevo o mantenerlo sin commit; no se debe hacer `git add` de archivos completos ni hacer commit ambiguo.

## Prueba humana propuesta (sin resultados aún)

Reclutar 2–3 personas sin experiencia previa con el simulador. Probar una persona en escritorio 1440 × 900, otra en móvil 390 × 844 y, si hay tercera, en 320 × 568. Usar el mismo caso sintético Golden en Evaluación, un intento limpio por persona y datos de observación anonimizados.

Guion: cargar Recepción y decir únicamente «Empieza cuando estés listo». No explicar botones, pasos ni respuestas. Observar en silencio la primera inspección y el primer uso de la hoja. Tras su primera anotación espontánea, pedir como tarea separada: «Antes de registrar, rectifica esa valoración». Dejar que completen las otras valoraciones, revisen, confirmen y vuelvan a la oficina. Pedir que señalen la siguiente estación y abrir Turnado; detener la sesión antes de operar allí.

Registrar por participante: tiempo desde la entrada hasta (a) primera inspección de solicitud, (b) primera valoración anotada, (c) rectificación, (d) registro y (e) localización de Turnado; errores de foco o selección, pérdida de borrador, desplazamientos externos, solicitudes espontáneas de ayuda, lectura de la advertencia irreversible y dudas expresadas. No sugerir una opción ni calificar jurídicamente sus selecciones. Si alguien solicita ayuda, registrar la frase literal y el momento; no dar una pista de contenido.

| Persona / dispositivo | Inspección | Primera anotación | Rectificación | Registro | Localiza Turnado | Errores | Ayuda solicitada | Observaciones |
|---|---:|---:|---:|---:|---:|---|---|---|
| P1 / escritorio | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |
| P2 / 390 × 844 | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |
| P3 / 320 × 568 (opcional) | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |

No se han realizado sesiones humanas ni se han inventado resultados. La comprensión humana sigue pendiente.

## Estado

```text
GATE_8P=FAIL
RECEPTION_USABILITY=FAIL
MOBILE_NAVIGATION=PASS
OFFICE_CONTINUITY=PASS
EVALUATION_INTEGRITY=FAIL
GIT_CHECKPOINT=BLOCKED
HUMAN_GAMEPLAY_APPROVAL=PENDING
```

`GATE_8P` y `EVALUATION_INTEGRITY` quedan en FAIL porque la suite E2E completa conserva cinco fallas baseline de Foundation/Triplex. `RECEPTION_USABILITY=FAIL` significa que aún no se ha validado con participantes, no que se haya observado rechazo humano. Los resultados automatizados no equivalen a aprobación de jugabilidad.
