# Gate 8L — evolución de la mesa documental

## Intento

Evolucionar la escena experimental de Recepción ya aprobada visualmente. La persona debe leer una solicitud completa, elegir un fragmento y vincularlo a un campo de la ficha; puede reemplazar una identificación antes del registro. La evidencia guardada debe verse en la preparación y en la actuación registrada.

## Propuesta de contenido sintético

Toda solicitud llevará la marca visible **Simulación · todos los datos son ficticios**. Para Práctica se usará el ficticio Municipio de Loma Clara y una petición de una relación de montos de remuneraciones pagadas al personal de una dirección ficticia, para el periodo **1 de enero a 31 de marzo de 2025**, en **CSV mediante el portal**. Como información accesoria, la persona solicitante menciona empleo previo en el área, pide que el nombre del archivo incluya el trimestre y aporta un correo de ejemplo bajo `.invalid`; también compara con el año anterior, que no cambia el periodo pedido.

Familiarización presenta los mismos tres tipos de dato en una petición breve y añade una pista progresiva por campo. Práctica presenta el texto elaborado y no añade pistas. Ningún hecho simulado se presenta como dato de un municipio real. Competencia, resguardo, existencia de versiones públicas y cualquier conclusión jurídica se mantienen pendientes de consulta de fuentes verificadas; no se agregan fundamentos normativos.

## Interacción

El documento se muestra completo y como texto seleccionable nativo. Una herramienta contextual conserva el fragmento seleccionado y ofrece vincularlo a Objeto, Periodo o Modalidad. Guardar una asignación crea o reemplaza el valor de ese campo, junto con la cita exacta y la procedencia visible de la solicitud y el nivel. El campo elegido se puede rectificar seleccionando otra parte del mismo documento y reemplazándolo. Familiarización avanza sus ayudas al llenar cada campo; Práctica no muestra ayudas ni resaltados de respuesta. El documento es una superficie de texto seleccionable que impide edición: la selección de ratón y teclado se verificó; la pulsación prolongada táctil queda para la revisión en un dispositivo real.

La ficha muestra hechos identificados y su procedencia; en la herramienta de preparación aparece el mismo resumen como base documental. La actuación registrada vuelve a representar las citas exactas y las decisiones elegidas manualmente. La ficha no desbloquea una conclusión jurídica automática ni modifica controller, scoring, casos validados o Evaluación.

## Enfoques considerados

1. Conservar frases clicables: simple, pero sigue revelando las respuestas; descartado.
2. Elegir primero un campo en un formulario y luego copiar una respuesta: pierde el gesto de seleccionar evidencia contextual; descartado.
3. Selección nativa de texto más herramienta contextual de vinculación: recomendada y elegida para esta evolución; admite un texto completo, equivocaciones y reemplazo sin tocar controller ni la escena de oficina.

## Límites y criterios

- Dentro de la escena existente habrá dos niveles, Familiarización y Práctica; no se añaden estaciones ni fases del flujo.
- No se cambia la oficina 3D, motor de dominio, controller, casos validados, contratos de opciones/scoring, Evaluación ni módulos posteriores.
- Regresión obligatoria: unit, tipo, build y suite E2E anterior. Capturas nuevas en `docs/audits/gate-8l-evolution/`; preservar las de Gate 8L original y todas las capturas históricas.
- Entrega para revisión humana; `HUMAN_GAMEPLAY_APPROVAL` debe ser `PENDING`.
