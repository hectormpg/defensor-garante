# Gate 8N-B — Diseño de refinamiento 2.5D de Búsqueda

## Intención

Refinar la escena experimental de Búsqueda de Gate 8N-A para que el jugador perciba una investigación documental sobre una mesa de trabajo. La comparación entre las dos constancias será la acción central. Se conservarán la misión NOMINA 2/C2, la secuencia desde Recepción y Turnado, las constancias sintéticas, los apuntes temporales y la actuación actual.

## Enfoques considerados

- **A. Ajustes de composición sobre los tres focos actuales.** Menor cambio visual, pero mantiene la comparación secundaria y los controles repetidos junto a cada fragmento.
- **B. Mesa centrada en la comparación — elegido.** El expediente y la misión forman una franja de referencia; las dos constancias ocupan la superficie principal; los hallazgos y la bandeja de actuación aparecen como documentos físicos a un costado. Una herramienta contextual única actúa sobre el fragmento enfocado. En móvil, los focos existentes muestran por separado expediente, comparación y hallazgos.
- **C. Lector inmersivo de una constancia a la vez.** Facilita la lectura larga, pero añade cambios de ida y vuelta para contrastar simultáneamente dos fuentes y resta visibilidad a la procedencia.

Se elige B porque hace visible el contraste entre las constancias en el espacio principal, reduce acciones repetidas y puede mantener los contratos y estado de Gate 8N-A.

## Composición y comportamiento

- Un panel de misión compacto muestra propósito, progreso de acciones observables y siguiente acción. El progreso refleja abrir solicitud/constancias, consultar la comparación, reunir hallazgos y preparar el borrador; no califica ni anticipa decisiones.
- El expediente llega como carpeta legible con la solicitud y el resumen de Recepción/Turnado. Está disponible sin ocultar las constancias turnadas.
- Dos constancias se presentan como hojas manipulables dentro de una zona de comparación amplia, con títulos, procedencia, etiquetas de material ficticio y longitud de línea legible. En escritorio pueden leerse en paralelo; cada hoja puede recibir foco para ampliar su lectura sin perder el acceso a la comparación.
- El texto se divide en fragmentos seleccionables. Ratón, teclado y tacto pueden enfocar un fragmento; solo entonces aparece una herramienta contextual compartida para incorporarlo a hallazgos. La selección distingue foco de lectura e incorporación a la bandeja.
- La bandeja presenta cada hallazgo como tarjeta física diferenciada: cita literal, procedencia del documento y clasificación escogida por el jugador. La clasificación inicial permanece pendiente de corroborar; se puede corregir o retirar mientras no se registre.
- La bandeja de actuación contiene las opciones existentes de valoración, brechas y actuación solicitada. El registro se confirma en la revisión existente y genera un recibo de solo lectura.
- Las transiciones breves comunican apertura, comparación, incorporación de una cita, revisión y registro; ninguna animación simula una decisión.
- En móvil se conservan los focos Expediente, Comparación y Hallazgos. Cada foco muestra un área legible a la vez; la navegación no se fija encima de los documentos. Los destinos táctiles mantienen tamaño accesible.

## Alcance

### Incluye

- Solo la escena experimental `NOMINA_FULL_PROCESS_PRACTICE_V1` de Búsqueda.
- Componentes, estilos e interacciones de lectura, comparación, hallazgos y panel de misión.
- Pruebas unitarias de navegación/selección/contrato y E2E desktop/móvil del recorrido Recepción → Turnado → Búsqueda.
- Evidencias nuevas en `docs/audits/gate-8n-b-search-desk/`, sin reemplazar archivos históricos.

### Excluye

- Cambios a controller, scoring, elegibilidad, roster, Case Bank, contratos de decisión o fuentes/contenido sintético aprobado.
- Persistir citas, interpretaciones o apuntes temporales.
- Modificar el arte maestro de la oficina 3D, Recepción, Turnado o rutas estándar.
- Implementar Salida, enviar actuaciones reales o inferir respuestas jurídicas.
- Declarar aprobación humana por los resultados automatizados.

## Integridad de decisiones y evidencias

La única decisión persistida por Búsqueda continúa siendo `assessment`, `searchGapIds` y `requestedAction`. La asignación de áreas proviene exclusivamente del Turnado registrado. Cada constancia se muestra solo si su área fue turnada. La ausencia de una constancia o de un fragmento no equivale a ausencia de información. No se agregan respuestas esperadas ni validaciones jurídicas.

## Criterios de aceptación

1. La comparación es el foco visual principal en escritorio; la solicitud y la procedencia continúan consultables.
2. El jugador puede leer el texto completo, contrastar ambas constancias y enfocar un fragmento con ratón, teclado o tacto.
3. La herramienta de incorporación contextual aparece para el fragmento enfocado; el jugador puede distinguir selección, cita agregada e interpretación.
4. Cada ficha de hallazgo conserva cita literal y procedencia, permite rectificar su interpretación antes del registro y no aparece como decisión persistida.
5. El panel de misión avanza solo tras acciones realizadas y no revela opciones correctas.
6. En móvil no hay desbordamiento horizontal, focos superpuestos ni columnas documentales estrechas e interminables.
7. El payload registrado y los recibos permanecen compatibles con Gate 8N-A.
8. Se entregan capturas desktop/móvil de entrada, comparación, hallazgo y registro, además de regresiones funcionales.

## Referencias visuales

Las cuatro imágenes existentes en `C:\Users\hm.perez\Pictures\Defensor` se consultan en modo lectura como guía de materialidad, jerarquía, misión, progreso, carpeta, hoja de actuación, iluminación y controles. Permanecen inalteradas.

La prueba técnica acredita el comportamiento y la presentación responsive; la comprensión y calidad de juego requieren revisión humana.

`HUMAN_GAMEPLAY_APPROVAL=PENDING`
