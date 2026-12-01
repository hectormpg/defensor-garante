# Gate 8L — Turnado experimental separado

## Intención

Extender la vertical slice de Práctica iniciada en la mesa documental experimental de Recepción. En Turnado, la persona debe continuar sobre el mismo expediente, consultar las identificaciones y citas registradas, revisar las áreas del Case Bank y producir un documento sintético que represente el trabajo realizado.

## Objetivos

- Mantener continuidad de la decisión de Recepción, las citas exactas con su procedencia y las cuestiones pendientes.
- Derivar la instrucción descriptiva de Turnado de las citas registradas, incluso cuando una identificación sea incorrecta.
- Permitir revisar y corregir las asignaciones de área antes del registro.
- Presentar la actuación registrada como documento de solo lectura y mostrar su consecuencia al regresar a la oficina.

## Fuera de alcance y límites

- El nuevo escritorio solo se activa desde la Recepción documental experimental en Práctica.
- El Turnado actual conserva su comportamiento para otros casos y Evaluación.
- El controller recibe exclusivamente la decisión de áreas existente (`selectedAreaIds`). La instrucción textual es una representación descriptiva derivada, nunca una decisión adicional ni dato guardado por el controller.
- No cambiar scoring, contratos de dominio, Case Bank, bundles normativos, Evaluación, decisiones históricas, Testado, oficina 3D ni su arte.
- No simular envíos ni inventar folios, fechas de notificación, fundamentos, atribuciones o respuestas. No implementar Búsqueda ni Salida.
- El registro de Recepción es inmutable: corregir una cita requiere hacerlo antes de registrar Recepción; la pantalla registrada de Recepción no editará retroactivamente citas.

## Diseño aprobado

Crear un escritorio experimental aislado que reutilice piezas visuales convenientes del escritorio documental actual. `RoutingTask` conserva su construcción de decisión y diálogo de revisión, y solo activa el escritorio experimental con una prop optativa desde la ruta de Recepción experimental. Recibirá la decisión registrada de Recepción, las citas del jugador y las preguntas de fuente pendiente existentes. El escritorio mostrará el mismo expediente, las citas y su procedencia, un directorio basado solo en `variant.options.areas`, una bandeja con asignaciones corregibles y una vista previa del documento sintético.

La instrucción se forma con las citas de Objeto, Periodo y Modalidad ya registradas, sin inferir ni normalizar su contenido. El documento sintetiza esas citas junto con las áreas elegidas. El registro llama al flujo existente de `RoutingTask`/controller con `{ selectedAreaIds }`; la instrucción no se incorpora al contrato ni al scoring. Después del registro, la asignación y el documento quedan en solo lectura. Al regresar a la oficina, el HUD existente muestra Turnado registrado y deja que la disponibilidad de las estaciones provenga de la progresión actual.

## Enfoques considerados

1. Añadir ramas al escritorio actual. Minimiza duplicación, pero aumenta el acoplamiento entre el experimento y el Turnado compartido.
2. Crear un escritorio experimental aislado que reutilice opciones, presentación documental y diálogo existentes. Es el enfoque aprobado: limita el riesgo para Turnado estándar y Evaluación.

## Decisiones pendientes para implementación

- El punto experimental se identifica con una fase de recorrido específica que permanece al abrir Turnado y se restablece al iniciar otro caso.
- Los datos registrados se muestran sin edición. Antes del registro, cambiar las áreas actualiza la bandeja y la vista previa.
- La procedencia debe aparecer junto a cada cita en la ficha y el documento.
