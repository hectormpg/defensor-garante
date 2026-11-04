# Gate 7D — Acabado artístico

Referencia: [DG-OFFICE-ART-LOCK-001](../../reference/defensor-garante-office-v1.png). Hash verificado antes y después: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

## Capturas WebGL

Todas las vistas se capturaron con Playwright en Practice con WebGL activo, viewport 1448×1086 y escenario 960×720 (4:3). La vista `avatar.png` recorta el personaje de la vista general para facilitar su revisión.

| Vista | Gate 7D | Gate 7C |
|---|---|---|
| Oficina completa | [office.png](office.png) | [office.png](../gate-7c/office.png) |
| Avatar | [avatar.png](avatar.png) | Avatar de cuerpo completo aún no refinado |
| Escritorio | [desk.png](desk.png) | [desk.png](../gate-7c/desk.png) |
| Bandeja | [inbox.png](inbox.png) | [inbox.png](../gate-7c/inbox.png) |
| Archivo | [archive.png](archive.png) | [archive.png](../gate-7c/archive.png) |
| Directorio | [directory.png](directory.png) | [directory.png](../gate-7c/directory.png) |
| Biblioteca | [library.png](library.png) | [library.png](../gate-7c/library.png) |
| Salida | [output.png](output.png) | [output.png](../gate-7c/output.png) |

Reproducir con Vite en `127.0.0.1:4186` y `node docs/art/evidence/gate-7d/capture.mjs`.

## Comparación visual

Mejoras observables frente a Gate 7C:

- El avatar ahora tiene proporción de personaje estilizado, rostro neutro con ojos, cabello en capas suaves, chaqueta azul, brazos/manos, pantalón y zapatos. La interpolación automática de posición se conserva y la orientación acompaña la pose de presentación.
- Los encuadres dirigidos se abrieron. Archivo, directorio, biblioteca y salida muestran su mueble completo; el avatar queda al costado o fuera de las vistas de inspección y ya no tapa cajones, pantalla o impresora.
- El escritorio tiene canto redondeado, variación tenue de madera y herrajes más metálicos. Los cantos de estaciones tienen un bisel leve, los libros permanecen diferenciados y las lámparas aportan luz cálida.
- La ventana conserva su arco y ahora muestra una silueta urbana genérica de edificios y colinas; no representa un lugar real ni contiene monumentos identificables. Se añadieron dos banderines decorativos con un motivo genérico de libro.
- Las sombras y el contraste son menos duros. El indicador de selección sigue limitado al elemento activo y su opacidad/ancho son más discretos.

Diferencias aún visibles frente al maestro aprobado:

- El diorama sigue siendo low-poly y geométrico; el maestro tiene superficies, iluminación indirecta y detalles mucho más ricos. No se declara fidelidad total.
- La ciudad de la ventana es una silueta simple, sin vegetación ni capas de edificios detalladas. El suelo conserva juntas regulares y la oficina no tiene plantas.
- Avatar y muebles carecen de texturas finas, costuras, desgaste, cantos artesanales y pequeños accesorios del maestro. El avatar tiene una silueta algo más compacta.
- No se recrearon rótulos, escudos ni logotipos del maestro porque no se proporcionó un activo institucional autorizado; el motivo decorativo del banderín es únicamente un libro genérico.
- La captura `office.png` mantiene las seis estaciones y la pose del avatar, pero la composición y escala de algunas piezas no coinciden exactamente con la ilustración maestra.

Los seis IDs, las transiciones dirigidas, el movimiento del avatar, el fallback 2D, Golden/Foundational, controller, scoring y persistencia permanecen en sus rutas existentes.
