# Gate de jugabilidad de Recepción — diseño

## Intención

Convertir la Recepción Golden ya existente en una misión documental clara. El jugador debe mantener la solicitud a la vista, trabajar una valoración a la vez en una hoja física y distinguir lo anotado en borrador del registro definitivo.

## Estado actual

`GoldenReceptionDesk` combina cuatro pestañas de espacio, cuatro botones de herramienta, un resumen editable y un formulario de cuatro grupos. Esto divide la acción y duplica rutas para llegar a la misma valoración. En escritorio, al ocultar grupos queda espacio sin uso; en móvil, las pestañas separan solicitud y actuaciones.

## Diseño elegido

Una mesa persistente de dos objetos. El documento de solicitud ocupa el lado izquierdo. Una hoja-portapapeles ocupa el derecho con misión breve, avance de cuatro valoraciones, lista editable de tareas, opciones de la valoración activa y dos acciones: anotar la valoración en el borrador y revisar la actuación. La primera instrucción será: leer la solicitud, identificar los datos que la persona considere solicitados y anotarlos en la hoja. No incluye respuestas sugeridas ni juicio de corrección.

Al anotar una valoración, la hoja muestra el dato seleccionado y dirige el foco al siguiente elemento pendiente. Editar una valoración anterior reabre sus opciones; si el contenido difiere del valor anotado, ese paso vuelve a pendiente hasta anotarlo de nuevo. La revisión reutiliza el diálogo existente y permite rectificar antes de confirmar. En Evaluación, la confirmación conserva su carácter irreversible y su retroalimentación diferida. Después del registro, la hoja cambia visualmente a solo lectura y presenta una marca de actuación registrada; el retorno continúa a la oficina y Turnado.

En escritorio, documento y hoja se ven simultáneamente. En móvil, dos controles táctiles alternan entre Solicitud y Hoja de actuación, sin reiniciar la selección activa. Las notas personales permanecen dentro del panel de solicitud.

## Enfoques considerados

- **Conservar las pestañas y añadir orientación:** poco cambio estructural, pero mantiene la fragmentación y los controles redundantes que motivan este Gate.
- **Una tarea de pantalla completa por valoración:** hace el avance evidente, pero oculta el documento base y obliga a cambiar de escena para comparar.
- **Mesa fija con solicitud y hoja interactiva — elegido:** conserva contexto, concentra herramientas en la hoja y permite progresar dentro de la misma escena.

## Restricciones

No alterar contratos, controller, scoring, Case Bank, persistencia, reglas, orden ni opciones de decisión. El estado «anotado» es local y temporal; solamente el control de registro existente envía la decisión al controller. No mostrar respuestas esperadas ni feedback evaluativo anticipado. Preservar el arte maestro 3D y las cuatro referencias originales.

## Alcance y validación

Solo Recepción Golden, el texto de navegación que menciona esta evaluación y pruebas/evidencia de Recepción. Validar orientación inicial, anotado por cada paso, rectificación de valor y reanotación, revisión editable, confirmación irreversible, avance a Turnado, accesibilidad de teclado/tacto, móvil y comparación visual contra la referencia. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.
