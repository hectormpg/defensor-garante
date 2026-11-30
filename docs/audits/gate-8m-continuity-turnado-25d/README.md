# Gate 8M — Continuidad jugable y Turnado 2.5D

**Estado:** listo para revisión humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

Esta vertical slice enlaza Recepción experimental con el escritorio Turnado experimental y conserva el paso por la oficina virtual. Al registrar Recepción, la actuación queda visible en el expediente y la oficina señala Turnado como siguiente estación. Turnado presenta el expediente recibido, mantiene las citas, procedencia y decisiones registradas, ofrece carpetas consultables con material sintético del ejercicio, compone el documento según las áreas elegidas y permite revisarlo antes del registro. Tras el registro, el documento queda en solo lectura.

La interfaz 2.5D utiliza elementos DOM y CSS interactivos sobre el lenguaje visual de escritorio de Recepción; no usa una imagen de fondo para simular controles. El canvas real de la oficina 3D se conserva. En móvil, los controles de enfoque alternan entre expediente, documento y herramientas para reducir desplazamiento continuo. Teclado, ratón y tacto siguen disponibles.

## Capturas

Las capturas ejecutables y sus dimensiones, tamaños y SHA-256 están en [evidence-manifest.json](evidence-manifest.json). Incluyen Recepción comparativa, oficina virtual con Turnado destacado, estados de trabajo y registro de Turnado en escritorio y móvil.

## Verificación

- E2E Gate 8M: recorrido completo de escritorio y móvil.
- Regresión E2E completa: 78/78 con un worker. El uso de un worker evita agotar los contextos WebGL de Chromium durante las pruebas de la oficina.
- Pruebas unitarias: 375/375 en 68 archivos.
- TypeScript (`tsc --noEmit`): correcto.
- Build de producción (Vite): correcto; permanece la advertencia existente de tamaño de chunk.
- Integridad: las 68 huellas de `protected-integrity-before.sha256` coinciden. Controller, scoring, Case Bank, reglas, Evaluación, Testado, contratos de Turnado y componentes del arte de oficina no cambiaron en esta vertical slice.

Los E2E automatizados comprueban la continuidad y la operación técnica; no representan aprobación de jugabilidad humana.

## Alcance y comparación visual

Recepción conserva su mecánica y lenguaje visual. Turnado comparte su madera cálida, capas de papel, sombras, pestañas de carpeta y controles táctiles con volumen, y agrega bandeja, carpetas consultables y documento que cambia con las asignaciones. La oficina 3D se usa sin modificar su arte maestro.

No se implementaron cambios en Búsqueda ni Salida. El escritorio estándar de Turnado permanece como ruta de referencia.

## Incidencia de preservación de evidencia histórica

Durante una ejecución E2E inicial, cuatro capturas históricas del paquete Gate 8L Turnado fueron sobrescritas antes de redirigir las salidas al directorio Gate 8M. Las capturas `00`, `01` y `02` se restauraron desde copias idénticas verificadas; `04` y `08` mantienen sus hashes originales. No se localizaron copias locales idénticas de `03-revision-antes-del-registro.png`, `05-regreso-oficina-3d.png`, `06-revision-movil.png` y `07-revision-movil-referencias.png`; el manifiesto histórico conserva sus hashes originales y la incidencia está registrada en el paquete anterior. Las capturas de esta entrega están separadas en `evidence/` y `legacy-turnado/`.
