# Gate 7A — Primer slice del escritorio

La referencia maestra es [`../reference/defensor-garante-office-v1.png`](../reference/defensor-garante-office-v1.png), ID `DG-OFFICE-ART-LOCK-001`, SHA-256 `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`. El PNG no se modificó.

Las capturas baseline y después se tomaron desde la interfaz real en WebGL, con el mismo viewport y el escenario forzado a 4:3 sólo para comparar el encuadre:

| Baseline | Escritorio integrado |
| --- | --- |
| ![Mesa 1 baseline](office-before.png) | ![Primer escritorio 3D](office-after.png) |

## Cambios observables

- La mesa ahora tiene tablero ancho de madera cálida, faldón y patas; un marco metálico dorado en el cajón; lámpara articulada con luz cálida; carpetas azules y documento.
- Se centra el hotspot `DESK` sobre la alfombra y el avatar queda al frente-derecha, con separación del mueble y de la salida.
- El asset está compuesto por geometría 3D R3F. No es una textura ni una imagen plana y no usa escudo o logotipo.
- Blender no está instalado en este entorno; conforme al plan, el slice usa primitivas/materiales R3F y no introduce un pipeline alternativo ni un GLB no reproducible.

## Correspondencia de estaciones

| ID estable | Posición de presentación (centro) | Estado de asset / objetivo aprobado |
| --- | --- | --- |
| `INBOX` | `[-3.2, 0.58, 2]` | Placeholder de caja; bandeja de solicitudes con documentos y sobre, frente izquierdo. |
| `DESK` | `[-0.1, 0.01, 0.35]` | Primer asset R3F: escritorio de madera, cajón con detalle dorado, lámpara, carpetas y documento, centro sobre alfombra. |
| `AREA_DIRECTORY` | `[2.75, 0.58, 1.65]` | Placeholder de estación; mueble azul con pantalla/diagrama, fondo central. |
| `ARCHIVE` | `[-3.55, 0.58, -1.9]` | Placeholder de archivador; mueble azul oscuro con cajones y cajas, fondo izquierdo. |
| `LEGAL_LIBRARY` | `[3.45, 0.58, -1.9]` | Placeholder de bloque; librero de madera con libros, fondo derecho. |
| `OUTPUT` | `[0.15, 0.58, -3.25]` | Placeholder de bloque; impresora azul con documento, frente derecho. |

Los IDs no dependen de estas coordenadas. `OfficeHotspots` conserva el `key` funcional y coloca el objeto visual con `getOfficeObjectPosition`.

## Diferencias que permanecen

La comparación se limita al primer objeto protagonista. La referencia completa incluye arquitectura con arcos y ventana, piso de loseta, alfombra azul, silla y acabados decorativos; esos elementos aún no están en la escena y quedan fuera de este slice. El escritorio utiliza formas estilizadas de caja y una luz puntual sencilla, por lo que no replica el detalle de render de la ilustración. Las otras cinco estaciones conservan sus placeholders. No se modelaron aquí.
