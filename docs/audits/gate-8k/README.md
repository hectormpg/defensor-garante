# Gate 8K · Recuperar la jugabilidad

**Base:** `e69c27023f5db62373af3b3469225263222d6a52`

**HEAD de implementación:** `600351faef80455ea878ec0a2d3b44b64f78e6b2`
**Aprobación humana:** pendiente.

## Obstáculos observados

- La entrada explicaba Mesa 1 en abstracto y lanzaba una Práctica con caso aleatorio. La primera acción profesional no tenía una misión visible.
- El escritorio de Recepción ya tenía documento, selector de fragmentos, bandeja de notas, cuatro valoraciones y revisión, pero el jugador tenía que descubrir por su cuenta cómo conectarlos y regresar.
- Biblioteca normativa aparecía como una estación consultable aunque el banco no contiene fuentes verificadas.
- En el piloto de AI Studio, el documento guía la actividad: se actúa sobre fragmentos, las herramientas y el estado de trabajo permanecen a la vista y el registro tiene un cierre explícito. Su selección de campos, lupa y mecánica de testado pertenecen a ese motor y no se trasladaron a Mesa 1.

## Expediente y límites de contenido

La misión introductoria usa `NOMINA_DIRECT_ROUTING_V1`, “Solicitud sobre remuneraciones institucionales”, que ya está marcado como Práctica. Su contenido consta de la narración de la solicitud, hechos estructurados y una ficha que dice expresamente que es sintética. No contiene una respuesta de área ni evidencia de búsqueda. La interfaz explica esa limitación y no crea documentos adicionales.

## Recorrido jugable

En el inicio de Práctica se ofrecen dos opciones:

1. **Iniciar recorrido de Recepción:** abre un intento transitorio de un expediente existente, enfoca Bandeja de solicitudes, guía la lectura y el uso opcional de anotaciones, deja preparar las cuatro valoraciones actuales, permite revisar y confirmar, y presenta Turnado como siguiente actividad al volver a la oficina.
2. **Iniciar Práctica:** conserva la selección aleatoria del banco existente.

La ruta llama al mismo controller y al mismo constructor de decisiones. La ruta guiada no habilita reglas, puntuación, evaluación ni persistencia. La anotación sigue siendo personal y no forma parte del payload. Evaluación permanece intacta. Los seis IDs de estaciones no cambian. Testado no se abre desde la misión inicial para mantener el foco; su componente y mecánica permanecen intactos.

Biblioteca conserva su estación y comunica que no hay fuentes normativas verificadas para consulta.

## Evidencia de prueba humana

No se afirma comprensión humana a partir de pruebas automáticas. En la futura prueba, observar si la persona participante:

1. Abre Bandeja de solicitudes como primera acción sin instrucciones verbales.
2. Identifica el documento y descubre cómo seleccionar un fragmento.
3. Prepara la actuación sin ayuda constante.
4. Distingue el borrador de la actuación ya registrada.
5. Regresa a la oficina e identifica Turnado como siguiente actividad.

Registrar verbatim dónde duda, qué control prueba primero, si usa teclado o tacto, tiempo hasta la primera acción y si necesita intervención verbal. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Validación automatizada

| Comprobación | Resultado |
| --- | --- |
| `npm test` | PASS · 368 pruebas en 67 archivos |
| `npm run test:e2e -- --workers=1` | PASS · 67 pruebas Chromium seriales, incluyendo la ruta guiada, las regresiones de Práctica/Evaluación/Golden/Foundational/Triplex, Gate 8D y Testado |
| `npm run typecheck` | PASS |
| `npm run build` | PASS · Vite 8.3.5; conserva el chunk de oficina 3D de 938.29 kB |
| `git diff --check` | PASS |
| Referencia `DG-OFFICE-ART-LOCK-001` | PASS · SHA-256 `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`, coincide con el manifiesto |
| Capturas reales | 10 · Chromium a 1440×900 y 390×844; manifiesto y SHA-256 en `evidence-manifest.json` |

Los E2E de esta entrega verifican apertura del expediente, selección de texto por teclado, cita en bandeja personal, cuatro valoraciones, revisión, registro y regreso a la oficina con Turnado seleccionado. La anotación no se agrega al payload. El flujo comprueba también la ausencia de fuentes verificadas en Biblioteca. La cobertura de comprensión humana sigue pendiente.

## Integridad

La lista de archivos cambiados se compara contra la base Gate 8J.1. Esta entrega no modifica controller, Case Bank, Knowledge Bundles, scoring, resultados históricos, Evaluación, el motor o escritorio de Testado, oficina 3D, HUD ni imagen maestra. Las capturas de Gate 8J.1 quedan limpias; las 20 capturas modificadas preexistentes de Gate 8F.2 permanecen byte por byte fuera del stage y los commits.

## Estado de entrega

```text
GATE_8K=PASS
INTRODUCTORY_GAMEPLAY=PASS
ACTION_DISCOVERABILITY=PASS
WORKFLOW_CONTINUITY=PASS
DOMAIN_INTEGRITY=PASS
OFFICE_INTEGRITY=PASS
HUMAN_GAMEPLAY_APPROVAL=PENDING
```
