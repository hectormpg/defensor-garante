# Gate de jugabilidad de Recepción — evidencia y comparación

**Estado:** candidata a revisión humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Comparación visual

La captura histórica Golden de Gate 8A es el baseline de escritorio: la solicitud y los cuatro grupos de respuesta aparecían en una sola página administrativa, uno debajo del otro. El nuevo recorrido mantiene la solicitud a la izquierda y la hoja-portapapeles a la derecha; una valoración se trabaja a la vez, cada anotación cambia el contenido y el progreso de la hoja, y la confirmación se realiza en una revisión documental separada.

| Referencia aprobada | Elementos observados | Correspondencia de la escena implementada |
| --- | --- | --- |
| `Imagen de ChatGPT 11 nov 2026, 15_48_25-1.png` | Misión y expediente como objetos principales, jerarquía azul/dorada | Se conserva la jerarquía de misión y el lenguaje cromático/material del proyecto. |
| `Imagen de ChatGPT 11 nov 2026, 15_48_27-2.png` | Documento a la izquierda, hoja de actuación a la derecha, progreso, siguiente paso y botón de registro | Se usa la misma composición para Recepción Golden, con controles funcionales y datos de la solicitud real del caso. |
| `Imagen de ChatGPT 11 nov 2026, 15_49_05-1.png` | Misión y estación actual distinguibles de la oficina | La misión identifica Recepción y el retorno enfoca la siguiente estación disponible. |
| `Imagen de ChatGPT 11 nov 2026, 15_49_07-2.png` | Identidad visual común entre mesa y oficina | La oficina 3D y su arte maestro permanecen intactos; Recepción comparte la identidad de color y jerarquía. |

Las cuatro referencias originales permanecen en `C:\Users\hm.perez\Pictures\Defensor` y no se modificaron. Se construyó la mesa con React/CSS; las referencias no se usan como fondos ni como controles ficticios. El resultado reproduce su composición de trabajo, con una presentación más compacta y controles web accesibles.

### Antes — Recepción Golden, Gate 8A

![Recepción Golden antes del Gate: documento seguido por todos los grupos de respuesta en una página](../gate-8a/evidence/golden-reception.png)

### Después — escena inicial de escritorio

![Recepción Golden después del Gate: documento y hoja de actuación sobre la mesa](evidence/run-2026-11-17T17-49-10-175Z-iysvoo5q/01-solicitud-y-mision-desktop.png)

### Después — selección y valoración en móvil

![Solicitud enfocada en móvil](evidence/run-2026-11-17T17-49-10-175Z-iysvoo5q/01-solicitud-y-mision-mobile.png)

![Hoja móvil con primera valoración, opciones y acción visible](evidence/run-2026-11-17T17-49-10-175Z-iysvoo5q/04-primera-valoracion-en-hoja-mobile.png)

La captura móvil histórica más cercana encontrada pertenece a la Recepción de Práctica experimental de Gate 8M, no al mismo caso ni al recorrido Golden. Por esa diferencia de escenario no se presenta como comparación uno a uno; se conserva en `../gate-8m-continuity-turnado-25d/evidence/01-recepcion-2.5d-movil.png`. No se fabricó una captura “antes” móvil de Golden.

## Recorrido y estados

Las capturas del recorrido están en [`evidence/run-2026-11-17T17-49-10-175Z-iysvoo5q`](evidence/run-2026-11-17T17-49-10-175Z-iysvoo5q):

1. Inicio con solicitud y misión, escritorio y móvil.
2. Cambio de foco a la hoja, sin perder selecciones al alternar entre documento y hoja.
3. Selección aún no anotada, valoración incorporada, rectificación pendiente de reanotación.
4. Revisión previa al registro con controles de edición.
5. Oficina tras el registro con Turnado como siguiente estación.
6. Actuación registrada, marcada y en solo lectura.

La prueba E2E también comprueba que al cambiar la tarea activa la hoja vuelve al inicio de su área de trabajo y que en móvil el botón de anotación queda completamente dentro del viewport. El cambio de escenario conserva el tamaño de página: `scrollY=0` y `documentElement.scrollHeight <= clientHeight + 1` en las capturas móviles.

## Contratos y límites

- El estado “anotado” sólo organiza el borrador local. La actuación se envía al `onSubmit` original al confirmar.
- Se conservaron las opciones de valoración, controller, scoring, persistencia, Case Bank, evaluación diferida y reglas de irreversibilidad.
- No se muestran respuestas esperadas ni retroalimentación evaluativa anticipada.
- El arte maestro de la oficina 3D no cambió. No se rediseñaron Turnado, Búsqueda ni Salida.
- El registro sigue siendo una acción definitiva en Evaluación. Después del registro, la hoja queda en modo solo lectura.

## Verificación

- `node_modules/vitest/vitest.mjs run`: **75 archivos, 400 pruebas aprobadas**.
- `node_modules/typescript/bin/tsc --noEmit`: **aprobado**.
- `node_modules/vite/bin/vite.js build`: **aprobado**. Vite conserva el aviso existente de chunk de oficina mayor a 500 kB.
- `scripts/e2e-runner.mjs tests/e2e/golden-reception-gameplay.spec.ts`: **1/1 aprobado**; incluye selección, anotación, rectificación, revisión, registro, avance a Turnado y capturas desktop/móvil.
- Golden Evaluation: **1/1 aprobado** tras adaptar dos selectores de regresión a la región accesible y la navegación por tareas de la nueva hoja; las decisiones y expectativas del caso no se modificaron.
- Práctica introductoria, Práctica y HUD de oficina: **13/13 aprobados**.
- `sha256sum -c evidence/run-2026-11-17T17-49-10-175Z-iysvoo5q/SHA256SUMS`: **16 capturas verificadas**.

La ejecución E2E reserva nombres únicos para cada corrida y se negó a sobrescribir rutas existentes. Los directorios reservados vacíos de intentos de diagnóstico permanecen vacíos; ninguna evidencia histórica fue sustituida. Este resultado técnico no determina comprensión ni aprobación humana de jugabilidad.
