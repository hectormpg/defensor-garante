# Gate 7B — Arquitectura y ambientación

Referencia canónica: [DG-OFFICE-ART-LOCK-001](../../reference/defensor-garante-office-v1.png). SHA-256 verificado sin modificaciones: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

| Antes | Después |
| --- | --- |
| ![Baseline con encuadre comparativo](before.png) | ![Arquitectura de Gate 7B](after.png) |

Ambas capturas se obtuvieron desde la interfaz real, con WebGL confirmado, viewport 1448 × 1086 y superficie de escena 960 × 720 (4:3). Comparten cámara `[7, 6.8, 10]`, target `[0, 1, 0]`, FOV 45. El baseline muestra el entorno de Gate 7A bajo ese mismo encuadre, antes de sustituir su arquitectura; no es la captura histórica de Gate 7A con otra cámara.

## Fidelidad observada

- Dos paredes abiertas hacia el participante, con coronamiento azul, acentos dorados, pilastras y molduras marfil/arena. Se elimina la pared derecha que ocultaba estaciones.
- Gran abertura arqueada real en la pared lateral, con dovelas, alféizar, marco y parteluces. El vidrio azul claro aún no incluye el paisaje urbano de la referencia.
- Piso de losetas claras con juntas y variación de tonos; alfombra `#0A263D` con borde `#8C6E39`.
- Silla azul con estructura y borde dorado detrás del escritorio. Su posición deriva de la pose del escritorio; no constituye una nueva interacción.
- Luz cálida lateral, relleno frontal, luz hemisférica y apliques luminosos. La silla y el avatar conservan lectura sobre la alfombra oscura; las sombras siguen siendo más definidas que en la ilustración.
- El escritorio de Gate 7A conserva su geometría y pose. No se modelaron las otras cinco estaciones; permanecen sus placeholders, con sus seis IDs originales y callbacks existentes.

La correspondencia mejora en silueta, arquitectura principal, materiales y paleta. No se declara equivalencia completa: faltan vista urbana, texturas de piedra/madera/tela, redondeos y detalles decorativos del maestro. No se incluyeron emblemas ni logotipos. Triplex sigue en DEFER.

## Verificación

338/338 unit tests, typecheck, build y 15/15 E2E PASS (puerto aislado 4185, cuatro workers). Golden, Foundational, Product Entry y fallback 2D incluidos. El dominio, controller, Case Bank, scoring y los IDs de hotspots no cambiaron. Chunk inicial: 388.56 kB / 113.02 kB gzip; OfficeScene: 927.66 kB / 246.15 kB gzip. Continúa la deuda conocida de `THREE.Clock` y el tamaño del chunk de Three.

Para reproducir la captura después, iniciar Vite en 4184 y ejecutar `node docs/art/evidence/gate-7b/capture.mjs after`. El script comprueba WebGL; el argumento `before` sólo debe usarse con la arquitectura baseline, conservando la misma cámara de comparación. No modifica la referencia maestra.
