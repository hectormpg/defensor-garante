# Evaluación Golden — escenas y navegación

**Estado:** candidata a revisión humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Alcance implementado

La auditoría de componentes y el alcance están en [la especificación de alcance](../../superpowers/specs/2026-11-13-golden-scene-navigation-scope.md) y el plan en [el plan de implementación](../../superpowers/plans/2026-11-13-golden-scene-navigation.md).

- Entrada de Unidad de Transparencia: expediente físico, recorrido de cuatro etapas y una única acción real para entrar.
- Navegación: un `SceneShell` común presenta misión, etapa, instrucción contextual, progreso derivado del expediente, retorno y transición breve; respeta movimiento reducido y reinicia el desplazamiento al cambiar de escena.
- Oficina: se reutilizan `OfficeScene`, `OfficeNavigationHud` y el fallback. No se tocaron geometría, materiales ni arte maestro.
- Recepción: Golden mantiene `GoldenReceptionDesk` (Documento, Herramientas, Notas y Revisión), sus decisiones y su diálogo de registro. Práctica conserva `ReceptionDocumentDesk` y sus ayudas existentes.
- Turnado: se usa `RoutingDocumentDesk` en ambas modalidades; conserva `selectedAreaIds` y el registro de revisión.
- Búsqueda: se usa `SearchDocumentDesk` en ambas modalidades; consulta un texto a la vez, permite comparación y conserva los contratos actuales. La E2E ahora abre explícitamente las constancias que examina.
- Salida: `OutputDocumentDesk` presenta expediente y hoja de actuación. Móvil alterna entre ambos focos. La revisión aclara que registrar la decisión no realiza envío ni notificación.
- Cierre: el resultado conserva el contenido y scoring existentes; añade el progreso de etapas registradas y permite consultar decisiones. La retroalimentación de Evaluación continúa diferida hasta finalizar.

No se modificaron controller, scoring, persistencia, elegibilidad, Case Bank, contratos jurídicos, opciones de decisión ni Testado.

## Comparación con las cuatro referencias aprobadas

| Referencia | Elementos aplicados | Diferencia conservada |
|---|---|---|
| Unidad de Transparencia / entrada | Membrete, placa DG, carpeta de misión, recorrido Recepción → Turnado → Búsqueda → Salida y acción de entrada en relieve | Los modos y casos siguen seleccionándose dentro de Mesa 1, con el catálogo actual |
| Mesa de Recepción | Documento como superficie principal; herramientas, notas y revisión en zonas distintas; instrucción de misión arriba | Se conserva el contenido Golden y el diálogo existente en vez de sustituir la lógica documental |
| Oficina virtual | `OfficeScene` 3D y estaciones reales con foco de siguiente acción y progreso | Arte maestro y geometría originales sin cambios |
| Escritorio / continuidad | Solicitud, directorio, evidencia, bandeja y hoja de salida como objetos legibles; cambio de escena al registrar | Ninguna escena representa envío, notificación o firma no persistidos |

El recorrido comparte paleta azul marino, papel, madera y acentos dorados; mantiene áreas de lectura internas y controles de foco para no convertir el procedimiento en una página larga. En móvil, los escritorios existentes conservan su navegación contextual y Salida añade los focos «Expediente» y «Hoja de actuación».

## Evidencia nueva

Corrida íntegra: `evidence/run-2026-11-13T19-34-36-295Z-94a43402/`.

Incluye 35 capturas desktop/móvil para entrada, selección de misión, oficina 3D, Recepción, revisiones, Turnado, comparación de Búsqueda, Salida y cierre; incluye además `16a-salida-hoja-actuacion-mobile.png`. Las imágenes se escribieron en un directorio exclusivo y su integridad está en `SHA256SUMS` (35/35 hashes verificados).

Las corridas parciales previas se conservaron en sus carpetas únicas con su manifiesto; ninguna captura histórica se sobrescribió ni se reconstruyó.

## Verificación

- Unitarias: 75 archivos, 400 pruebas aprobadas.
- Typecheck: aprobado.
- Build: aprobado; Vite conserva su advertencia de chunk de la oficina 3D superior a 500 kB.
- Regresión E2E agrupada: 12/12 aprobadas entre Golden, Práctica, familiarización móvil y NÓMINA full process.
- E2E de captura: 1/1 aprobada; el recorrido desktop/móvil consulta y compara constancias, revisa borradores, registra actuaciones y comprueba las cuatro etapas del cierre.
- La regresión Golden restauró la sesión, comprobó decisiones bloqueadas y ausencia de retroalimentación antes de finalizar.

Automatización verifica continuidad e integridad técnica; no declara jugabilidad aprobada.

## Gate de consolidación: Recepción y continuidad

La corrección del estado vacío de algunas capturas, el ajuste de foco siguiente de la oficina y la consolidación acotada de Recepción Golden se documentan en [el informe de Recepción y continuidad](reception-office-consolidation.md). La corrida exclusiva de evidencia es `evidence/run-2026-11-13T21-11-15-315Z-7zyafues/`; su manifiesto confirma 37 capturas PNG. No altera el alcance ni las decisiones registradas en los Gates anteriores.
