# Gate 8L — Ajuste de Turnado experimental

Corrección acotada del escritorio experimental Recepción → Turnado. Conserva el layout y la ruta opcional ya aprobados; no cambia la ruta estándar ni Evaluación.

## Comparación

| Antes | Ahora |
|---|---|
| El Case Bank daba nombres de áreas, pero no fichas para investigar | Cada área abre una ficha con ejemplos documentales hipotéticos y una explicación de su posible relación con la solicitud. Sólo aparece el botón de asignación dentro de la ficha abierta. |
| La instrucción concatenaba etiquetas de campos | El documento usa una redacción breve con objeto, periodo y modalidad citados, y muestra aparte las áreas destinatarias. |
| La revisión enumeraba áreas | La revisión muestra el documento que se registrará, destinatarios, instrucción, observación textual cuando aplica, citas de Recepción y procedencia; permite volver a editar. |
| El periodo «el trimestre» podía pasar sin contraste | La instrucción conserva «el trimestre» y muestra una observación didáctica que lo compara con las fechas de la solicitud ficticia. El registro no se corrige ni modifica. |

El Case Bank de `NOMINA_DIRECT_ROUTING_V1` contiene las tres etiquetas de áreas, pero no descripciones sobre documentos o repositorios. Por eso las fichas son auxiliares, están marcadas como **Material ficticio del ejercicio**, no atribuyen competencias jurídicas y no señalan un área correcta. Sólo se muestran en esta ruta experimental.

La instrucción mantiene literalmente el periodo que registró Recepción, aunque sea impreciso. La observación compara «el trimestre» con «del 1 de enero al 31 de marzo de 2025» y expresa que la cita permanece sin cambios y que la observación no es una calificación jurídica. La sección de referencias conserva las citas y procedencia originales.

El documento de entrenamiento continúa derivándose de las citas y de las áreas elegidas. El controller recibe sólo `selectedAreaIds`; no se añade ni se persiste un campo de instrucción. Después del registro, el documento y las asignaciones quedan en solo lectura.

## Evidencias

- [Estado recibido](evidence/00-expediente-recibido.png)
- [Consulta de una ficha ficticia](evidence/01-consulta-directorio.png)
- [Dos áreas antes de rectificar](evidence/02-borrador-con-dos-asignaciones.png)
- [Documento completo en revisión](evidence/03-revision-antes-del-registro.png)
- [Documento registrado](evidence/04-documento-registrado.png)
- [Regreso a la oficina 3D real](evidence/05-regreso-oficina-3d.png)
- [Revisión en móvil](evidence/06-revision-movil.png)
- [Referencias y procedencia en móvil](evidence/07-revision-movil-referencias.png)
- [Asignaciones corregidas y confirmación en móvil](evidence/08-revision-movil-editada.png)

La captura del canvas muestra la oficina 3D existente después de Turnado; no se abrió ni se modificó ninguna estación posterior ni se alteró el arte.

## Pruebas

- Unitarias: 68 archivos, 375 pruebas aprobadas.
- E2E: 75 aprobadas en la suite completa, incluidas la ruta experimental, Turnado estándar, Evaluación, oficina, Recepción, accesibilidad y las estaciones existentes.
- TypeScript: `tsc --noEmit`, aprobado.
- Build Vite aprobado; permanece el aviso existente de tamaño de chunk.
- El E2E verifica que la ficha debe abrirse antes de asignar, que cambiar asignaciones modifica el documento, que la cita errónea aparece en revisión y registro, que la revisión devuelve a edición, que el jugador puede editar y confirmar a 390px, y que la pantalla registrada es inmutable.

## Alcance de los baselines

El baseline de **107 artefactos** está guardado en [baseline-107.json](baseline-107.json). Es un inventario mixto: 30 PNG, 14 documentos y 63 archivos fuente. Ninguno de sus 107 hashes cambió en esta corrección; los nuevos archivos del escritorio experimental y sus evidencias no formaban parte de ese inventario.

El reporte anterior de **132 capturas históricas** (`docs/audits/gate-8l-evolution/validation.json`) describe otro inventario, sólo de capturas, e informó 132 revisadas y 0 cambios en ese gate. No hay un manifiesto de hashes por archivo en ese reporte que permita emparejar ambos conjuntos ahora. No se asume que sean iguales, que uno sea subconjunto del otro ni que verificar 107 archivos vuelva a verificar 132 capturas. Esta corrección no escribe en las carpetas de capturas históricas.

Consulta [validation.json](validation.json) y [evidence-manifest.json](evidence-manifest.json) para los resultados y hashes de esta entrega. `HUMAN_GAMEPLAY_APPROVAL=PENDING`; no se declara aprobada la jugabilidad humana.
