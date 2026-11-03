# Defensor Garante — Contrato visual aprobado: Oficina de Mesa 1 (v1)

**Estado:** `APPROVED_FROZEN`  
**ID canónico:** `DG-OFFICE-ART-LOCK-001`  
**Fecha de aprobación:** 2026-11-03  
**Imagen maestra:** `docs/art/reference/defensor-garante-office-v1.png`  
**Dimensiones:** 1448 × 1086 px (4:3)  
**SHA-256:** `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`

## Regla principal

**La imagen fue aprobada expresamente sin cambios.** No modificarla, recortarla, regenerarla, reinterpretarla ni sustituirla por otro concepto visual. Debe quedar versionada dentro del repositorio como referencia maestra inmutable. Crear capturas de comparación y assets 3D por separado.

Esta imagen es el **objetivo visual**, no una textura de fondo para simular una oficina jugable. La implementación debe mantener la escena R3F real, la cámara dirigida, sus hotspots y el fallback 2D existentes.

## Lenguaje visual fijo

- Diorama isométrico/cutaway 3D, compacto, claro y profesional, con una atmósfera de videojuego narrativo pulido.
- Arquitectura interior cálida: paredes marfil/arena con arcos, pilastras y molduras azul marino con acentos dorados.
- Ventanal arqueado grande en el muro izquierdo, luz de tarde cálida y vista urbana estilizada de Guanajuato al fondo.
- Suelo de loseta clara, alfombra central azul marino con bordes dorados, mobiliario de madera cálida y azul institucional.
- Iluminación ambiental cálida con lámparas, acentos en las estaciones y sombras suaves. No pasar a estética fotorrealista ni infantil.
- Referencia institucional de color: azul `#0A263D`, amarillo `#FFD300`, oro `#8C6E39`; los tonos secundarios deben extraerse de la imagen sin sustituir la paleta.
- Avatar profesional estilizado, proporciones caricaturizadas elegantes, blazer azul oscuro, pantalón beige, a la derecha del escritorio en la vista general. No rediseñar su estilo sin nueva aprobación.

## Mapa de las seis estaciones (no cambiar IDs funcionales)

| Estación funcional | Representación aprobada | Ubicación en imagen |
|---|---|---|
| Bandeja de solicitudes | Contenedor/caja para documentos con símbolo de sobre | Frente izquierdo |
| Mesa de expediente | Escritorio de madera, lámpara dorada, documentos y carpetas | Centro, sobre alfombra |
| Directorio y turnado | Mueble azul con pantalla/diagrama de flujo translúcido | Fondo central |
| Archivo | Archivador vertical azul/oscuro con cajones, cajas encima | Fondo izquierdo, cerca de la ventana |
| Biblioteca normativa | Librero alto de madera con libros y emblema de justicia | Fondo derecho |
| Salida y notificación | Impresora azul con documento, sobre módulo bajo | Frente derecho |

**Relaciones espaciales:** conservar las seis estaciones distinguibles en la vista general, la profundidad del diorama y la separación del avatar respecto al escritorio. Los elementos interactivos son estos objetos funcionales; no agregar otros puntos de juego.

## Composición, cámara y transiciones

- Mantener orientación isométrica tres cuartos y encuadre general 4:3 semejante a la imagen; escenario contenido en cuadro y pared derecha sin tapar el conjunto.
- Conservar navegación por objetos/estaciones, movimiento automático del avatar, cámara dirigida y vista 2D accesible.
- Ningún cambio visual puede introducir coordenadas en `interactionGraph.ts` ni hacer que los IDs dependan de la ubicación física.
- `OFFICE_SCENE_LAYOUT` continúa siendo la fuente visual de poses/transformaciones, o se descompone en módulos de presentación sin duplicarla.
- Los detalles luminosos del arte son referencia estética. Los estados de interacción y bloqueo deben seguir siendo inequívocos y accesibles, sin revelar respuestas de Evaluation.

## Identidad institucional — excepción de integridad

El escudo representado en la imagen generada es ilustrativo: **NO es el escudo oficial**. Para el producto se deberá obtener el archivo original autorizado de la Universidad de Guanajuato y usarlo sin reconstrucciones de IA, sin alteraciones y con sus lineamientos. Esto NO autoriza cambiar la imagen maestra; aplica exclusivamente a la materialización 3D. Lo mismo rige para otros emblemas/logotipos institucionales. Si el activo oficial no está disponible, dejar el espacio preparado y registrar el pendiente, nunca inventarlo.

La rotulación de la imagen es guía estética; el uso oficial de nombres/denominaciones se revisará con los lineamientos institucionales antes de publicar.

## Restricciones para la implementación

1. No generar nuevas imágenes concepto ni pedir otra dirección artística: ésta ya fue aprobada.
2. No convertir el arte en un plano HTML o imagen 2D que reemplace la escena 3D interactiva.
3. No cambiar Mesa 1, su evaluador, scoring, Case Bank, reglas o persistencia.
4. No depender de Triplex: su veredicto permanece `DEFER`; continuar con R3F.
5. Mantener React/R3F/Three y el lazy load actual salvo evidencia de necesidad.
6. Seguir un pipeline de assets Blender → glTF/GLB → optimización → R3F cuando se utilicen modelos; conservar materiales/colores/coordenadas controlados.
7. No añadir logotipos inventados, ni usar la ilustración sintética como logo oficial.

## Criterios de aceptación visual

Comparar una captura nueva del Office en su vista general contra la imagen maestra a relación 4:3 y cámara equivalente. Validar expresamente:

- [ ] Silueta del diorama: arcos/ventana, paredes recortadas y molduras.
- [ ] Jerarquía visual: escritorio central, avatar próximo, ventana y alfombra.
- [ ] Seis estaciones reconocibles por su propia geometría/props.
- [ ] Distribución espacial equivalente a la imagen aprobada.
- [ ] Iluminación cálida, marfil/azul/oro y materiales coherentes.
- [ ] Escudo auténtico (si hay activo autorizado) o espacio reservado, sin logo falso.
- [ ] Hotspots, cámara dirigida, avatar, fallback 2D y navegación sin regresiones.
- [ ] Golden y Foundational E2E PASS; typecheck y build PASS.

**Nota de fidelidad:** el render 3D no tendrá los mismos píxeles que una ilustración, pero debe respetar sus formas, composición, atmósfera, distribución y siluetas. Cualquier desviación visual significativa requiere aprobación del usuario; no alterar la imagen maestra para maquillar la comparación.
