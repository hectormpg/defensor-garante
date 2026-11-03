# Gate 7C — Cinco estaciones funcionales

Referencia: [DG-OFFICE-ART-LOCK-001](../../reference/defensor-garante-office-v1.png). SHA-256 intacto: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

![Oficina completa](office.png)

## Comparación con el maestro

| ID | Representación 3D y ubicación | Captura dirigida |
| --- | --- | --- |
| `INBOX` | Mueble bajo de madera al frente izquierdo, bandeja abierta con expedientes y papeles separados, símbolo de sobre genérico y detalle dorado. | [Bandeja](inbox.png) |
| `AREA_DIRECTORY` | Módulo azul al fondo central, tapa clara y panel translúcido con un nodo de entrada y tres nodos de distribución; sin textos, respuestas o resultados de evaluación. | [Directorio](directory.png) |
| `ARCHIVE` | Archivador azul oscuro al fondo izquierdo; tres cajones con portarrótulos y tiradores dorados, cajas documentales con tapas. | [Archivo](archive.png) |
| `LEGAL_LIBRARY` | Biblioteca de madera al fondo derecho; entrepaños, 21 volúmenes con alturas/colores diferenciados y bandas doradas, remate curvo sin escudo. | [Biblioteca](library.png) |
| `OUTPUT` | Mueble bajo al frente derecho, impresora azul, bandeja con hoja, alimentación de papel y sobre genérico en el frente. | [Salida](output.png) |
| `DESK` | Escritorio Gate 7A conservado, junto a la silla y arquitectura Gate 7B. | [Escritorio](desk.png) |

Las siluetas ahora comunican su función sin etiquetas permanentes. Todos los muebles usan geometría R3F; no hay imágenes planas ni emblemas sintéticos. No se añadieron halos permanentes: el aro existente sólo aparece en la estación seleccionada. Los documentos son formas y trazos genéricos sin datos personales.

Se corrigieron las poses visuales de directorio y salida: los placeholders anteriores estaban en ubicaciones opuestas al mapa del maestro. `OFFICE_SCENE_LAYOUT` conserva la fuente de poses y las cámaras siguen dirigidas. Las bases de los cinco muebles están en Y=0.02; no se trasladaron coordenadas al dominio. El avatar conserva su implementación y transición; sus poses de directorio/salida se ajustaron a las nuevas ubicaciones. Las vistas de archivo y biblioteca se alejaron para mostrar sus nuevos volúmenes completos.

Fidelidad pendiente: las formas, cantos y materiales siguen simplificados respecto al render maestro; faltan texturas finas, herrajes redondeados y detalles ornamentales. La ventana aún no tiene el paisaje urbano. El avatar y el acabado final permanecen fuera de este gate. No se declara equivalencia de píxeles ni fotorrealismo. Triplex permanece DEFER.

## Captura y regresión

Las siete capturas se obtuvieron recorriendo la interfaz real en Practice, seleccionando cada estación y regresando a la oficina. El script [capture.mjs](capture.mjs) comprueba WebGL y usa viewport 1448×1086 con superficie 960×720 (4:3). Ejecutar Vite en 4186 y `node docs/art/evidence/gate-7c/capture.mjs` para reproducirlas. La captura de salida conserva el bloqueo funcional de Practice si aún no hay decisiones previas; la transición visual sigue mostrando el objeto.

- Unit tests: 338/338 PASS. La prueba de callbacks 3D ahora comprueba los seis IDs, sus poses de presentación y el ID emitido al seleccionar cada objeto.
- Typecheck y build: PASS. JS inicial 388.56 kB / 113.02 kB gzip; OfficeScene 932.10 kB / 247.22 kB gzip. Persiste el warning conocido de chunk >500 kB.
- E2E: 15/15 PASS, servidor aislado en 4187 y cuatro workers, incluidos Golden, Foundational, Product Entry y paridad WebGL/fallback 2D.
- Case Bank, scoring, dominio, controller, persistencia y contenido de Evaluation no se modificaron.
