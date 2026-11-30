# Gate 8L — evolución de la mesa documental

Esta entrega evoluciona la escena experimental ya revisada. Se accede desde **Probar mesa documental experimental** en la bienvenida de Práctica y se elige el nivel dentro de la misma mesa. El recorrido anterior permanece como referencia.

## Familiarización y Práctica

- **Familiarización** presenta una solicitud breve y da una ayuda progresiva para Objeto, Periodo y Modalidad.
- Al identificar los tres campos en Familiarización, aparece un repaso breve que contrasta cada cita con la solicitud ficticia. Si una cita no corresponde, señala el fragmento esperado para comparar; no puntúa ni ofrece una conclusión jurídica.
- **Práctica** presenta una solicitud más elaborada, sin ayudas ni respuestas resaltadas. La petición queda limitada a montos brutos de remuneraciones del 1 de enero al 31 de marzo de 2025, en CSV por el portal. El nombre de archivo con el trimestre es preferencia de presentación; recibir el aviso en un correo `.invalid` es preferencia de notificación. El propio documento indica que ambas preferencias no amplían objeto ni periodo.
- Selecciona texto en el documento y asígnalo a un campo desde la herramienta contextual. **Rectificar** vuelve a apuntar al campo y permite reemplazar la cita antes del registro.
- La ficha conserva el fragmento exacto y la procedencia (solicitud ficticia y nivel). Esos datos se muestran de nuevo al preparar y registrar la actuación.

## Contenido ficticio y fuentes pendientes

Las dos solicitudes llevan el rótulo **Simulación · todos los datos y nombres son ficticios**. La Familiarización incluye como dato personal accesorio el color de una carpeta. La Práctica usa el Municipio ficticio de Loma Clara y separa expresamente la preferencia sobre el nombre de archivo de la preferencia de notificación. Se retiró la comparación con el año anterior porque podía leerse como una ampliación del periodo solicitado.

El área que conserva la documentación y la existencia de versiones públicas siguen como **Pendiente de fuente verificada**, incluso en el expediente registrado. No se agregaron normas, hechos de un municipio real ni conclusiones jurídicas. La elección y las opciones existentes de Práctica se conservan; no hay decisión automática por completar la ficha.

## Capturas

- [Familiarización inicial](evidence/00-familiarizacion-inicial.png)
- [Extracción con procedencia](evidence/01-extraccion-con-procedencia.png)
- [Ficha corregida](evidence/02-ficha-corregida.png)
- [Documento elaborado de Práctica](evidence/03-practica-documento-completo.png)
- [Extracción en Práctica](evidence/04-practica-extraccion.png)
- [Ficha de Práctica](evidence/05-ficha-practica.png)
- [Expediente tras el registro](evidence/06-expediente-registrado.png)
- [Familiarización en móvil tras asociar Objeto](evidence/07-familiarizacion-movil.png)
- [Repaso de Familiarización tras una cita de periodo equivocada](evidence/08-retroalimentacion-tras-error.png)
- [Manifiesto de SHA-256 y dimensiones](evidence-manifest.json)

## Verificación y revisión

Pasaron 368 pruebas unitarias, 74 pruebas E2E, el chequeo de tipos y el build. Se verificaron 132 capturas históricas protegidas; ninguna cambió. El detalle está en [validation.json](validation.json). La selección libre con arrastre de ratón y la selección con teclado se verificaron en E2E; el documento resiste escritura, borrado y corte, y restaura una mutación que alcance la superficie. La prueba táctil cubre la asociación desde un rango ya seleccionado; la selección nativa con pulsación prolongada debe comprobarse en el dispositivo táctil durante la revisión humana.

## Comparación breve de esta corrección

- Antes, Práctica mencionaba comparar remuneraciones con el año anterior y podía sugerir otro periodo. Ahora el alcance queda expresamente acotado y las preferencias de presentación y notificación aparecen por separado.
- Antes, Familiarización terminaba con la ficha llena sin repasar las identificaciones. Ahora muestra el contraste solo después del intento y permite rectificar antes de preparar la actuación.

**HUMAN_GAMEPLAY_APPROVAL = PENDING.** La escena queda detenida para revisión humana. No se declara aprobada la jugabilidad completa y no se extenderá esta mecánica a Turnado o Búsqueda en esta entrega.
