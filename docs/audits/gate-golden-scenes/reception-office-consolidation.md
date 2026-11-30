# Gate de consolidación visual — Recepción Golden y continuidad de oficina

**Estado:** candidata a revisión humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Diagnóstico

Las capturas anteriores podían marcar la oficina como lista al encontrar su HUD, aunque `OfficeScene` seguía dentro de `Suspense` o el canvas todavía no había pintado el primer cuadro. La evidencia disponible no mostró un fallo de cámara, geometría o carga de recursos como causa general: el E2E esperaba una señal ajena al renderizado real y podía capturar el fallback 2D como si fuera la oficina completa. `OfficeScene` ahora expone `data-render-state="ready"` después del primer frame WebGL y de dos `requestAnimationFrame`; las capturas esperan ese estado, el canvas y la estación activa. La verificación visual confirma mobiliario, personaje, superficies y hotspots.

Al volver a la oficina después de registrar una actuación, el foco, la instrucción y el progreso derivan de la siguiente estación disponible. Volver de una estación anterior consultada sin un nuevo registro conserva la selección expresa y anuncia cuál sigue. El estado de recuperación pendiente conserva Búsqueda como acción activa.

## Alcance aplicado

- Recepción Golden conserva el árbol funcional, decisiones, orden de opciones, payload, confirmación y ayudas. La composición ahora presenta documento y hoja de actuación sobre una mesa 2.5D, con pestañas de foco, lectura interna, controles accesibles y vistas enfocadas en móvil.
- El escritorio no depende del desplazamiento vertical de la página. La prueba móvil verifica `scrollY = 0` y ausencia de desbordamiento vertical de documento.
- El shell común evita duplicar encabezados e instrucciones de misión en oficina. No se cambió la geometría, cámara, materiales, personaje ni hotspots del arte maestro 3D.
- No se modificaron controller, scoring, Case Bank, persistencia, contratos, evaluación diferida, Testado ni reglas.

## Comparación visual

Las referencias originales permanecen intactas en `C:\Users\hm.perez\Pictures\Defensor`. La tabla contrasta cada composición con su escena real correspondiente; son capturas del navegador, no referencias colocadas como fondos.

| Referencia aprobada | Escena real de esta corrida |
|---|---|
| Entrada / misión — `Imagen de ChatGPT 11 nov 2026, 15_48_25-1.png` | [Selección de misión](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/02-seleccion-mision-desktop.png) |
| Mesa de Recepción — `Imagen de ChatGPT 11 nov 2026, 15_48_27-2.png` | [Documento de Recepción](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/04-recepcion-documento-desktop.png) · [herramientas](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/04a-recepcion-herramientas-desktop.png) |
| Oficina 3D — `Imagen de ChatGPT 11 nov 2026, 15_49_05-1.png` | [Oficina con Turnado siguiente](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/06-oficina-recepcion-registrada-turnado-activo-desktop.png) |
| Mesa de revisión / continuidad — `Imagen de ChatGPT 11 nov 2026, 15_49_07-2.png` | [Revisión de Recepción](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/05-recepcion-revision-desktop.png) · [Recepción móvil](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/04-recepcion-documento-mobile.png) |

Después de Turnado, Búsqueda y Salida, la corrida de continuidad también capturó la oficina con la siguiente estación disponible activa: [Búsqueda](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/10-oficina-turnado-registrado-busqueda-activa-desktop.png), [Salida](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/15-oficina-busqueda-registrada-salida-activa-desktop.png) y [cierre](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/18-oficina-salida-registrada-cierre-habilitado-desktop.png). Esas capturas son regresión del recorrido existente; este Gate no rediseña las otras estaciones.

## Evidencia

Corrida nueva y exclusiva: [`run-2026-11-13T21-11-15-315Z-7zyafues`](evidence/run-2026-11-13T21-11-15-315Z-7zyafues/). Incluye 37 capturas de entrada, misión, oficina, Recepción, continuidad y regresión de flujo en escritorio y móvil. El manifiesto SHA-256 verifica **37/37 PNG**; el manifiesto se conserva junto a ellas.

## Verificación

- Unitarias: 75 archivos, 402 pruebas aprobadas.
- Typecheck: aprobado.
- Build: aprobado.
- E2E regresión: 14/14 aprobadas entre Familiarización, Golden Evaluación, Práctica y navegación de oficina. Incluye selección por teclado, hotspot 3D desde la cámara enfocada y fallback móvil.
- Captura completa: 1/1 aprobada; valida el primer frame WebGL, siguiente estación activa, vistas desktop/móvil y límites de desplazamiento móvil.
- La primera ejecución de regresiones encontró selectores E2E que apuntaban al encabezado e instrucciones duplicadas del layout anterior, y una coordenada de hotspot proyectada desde la cámara general. Se actualizaron esos selectores/proyección al shell y cámara activos; la corrida repetida pasó 14/14.
- La compilación muestra el aviso existente de chunk grande para la escena de oficina 3D.

La automatización verifica flujo y evidencia técnica; no acredita comprensión o jugabilidad humana. La revisión visual y aprobación humana siguen pendientes.
