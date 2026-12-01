# Gate 8N-C — presentación y retroalimentación de Búsqueda

## Intención

Refinar la mesa documental experimental de Búsqueda para que la persona lea y contraste las constancias, vea las consecuencias de enfocar, comparar, trasladar o retirar una cita, y distinga el trabajo preparado del registro efectuado.

## Alcance

- Continuar sobre `ExperimentalNominaSearchDesk` y su CSS actuales.
- Reforzar la composición física 2.5D con capas de carpeta y papel, iluminación de lectura y estados perceptibles de consulta y contraste.
- Añadir retroalimentación breve y accesible para acciones que ya existen en el procedimiento.
- Mostrar progreso del trabajo por separado del estado de registro.
- En móvil, dar prioridad a la hoja consultada y a la navegación contextual; conservar el documento completo en un panel legible y desplazable.
- Añadir capturas desktop y móvil de comparación, hallazgo, error reversible y rectificación.

## Fuera de alcance y restricciones

- No añadir reglas de búsqueda, opciones, decisiones persistentes, puntuación ni conclusiones automáticas.
- El payload continúa limitado a `assessment`, `searchGapIds` y `requestedAction`.
- No modificar controller, scoring, Case Bank, conocimiento, Evaluación, Testado, Salida ni la escena/arte maestro de la oficina.
- No mostrar una respuesta esperada ni declarar que la evidencia faltante no existe.
- No sustituir elementos interactivos por una imagen de fondo.
- Mantener interacción por ratón, teclado y tacto, respetando `prefers-reduced-motion`.

## Enfoque

**Decisión de implementación:** evolucionar los mismos objetos y estados locales de Gate 8N-B con React/CSS. Las carpetas, hojas, pestañas y bandeja conservan acciones reales. Un estado local de retroalimentación describe literalmente la última acción; una marca local de transferencia anima la ficha recién añadida. El panel de misión presenta hitos de investigación y un estado de registro independiente.

Se descarta reemplazar la superficie con una ilustración fija porque eliminaría el foco y la selección accesibles; se descarta llevar la escena al motor 3D/oficina porque el arte maestro está protegido y la estación es una experiencia experimental separada.

## Referencias visuales

Usar las cuatro imágenes aprobadas en `C:\Users\hm.perez\Pictures\Defensor` como guía de paleta azul marino y latón, luz cálida, documentos en papel apilado, marcos profundos, misión visible y acciones con relieve. La escena web conserva su propio contenido y no copia elementos de arte o texto de las referencias.

## Criterios de aceptación

La persona puede nombrar el documento activo y su procedencia; ve una respuesta al comparar o mover una cita; puede retirar una selección equivocada y rectificarla antes del registro; distingue borrador listo de actuación registrada; y en móvil cambia entre las dos constancias sin perder el acceso al texto completo. El E2E cubre estas acciones sin afirmar corrección jurídica.
