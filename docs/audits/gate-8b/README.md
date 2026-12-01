# Gate 8B — Evidencia de claridad y feedback

Capturas tomadas con Chromium y el ejecutor `scripts/e2e-runner.mjs` contra un servidor Vite aislado. Cada PNG va acompañado por el texto visible de la pantalla (`.txt`). No se usaron dependencias nuevas.

## Comparación con Gate 8A

| Interacción | Gate 8A | Gate 8B |
|---|---|---|
| Selección de modo | Las dos opciones aparecían sin explicar compromisos de Práctica o Evaluación. | Se aclara la orientación limitada y la falta de persistencia de Práctica; Evaluación explica bloqueo y feedback al cierre. [Práctica](evidence/mode-selection-practice.png) · [Evaluación](evidence/mode-selection-evaluation.png) |
| Inicio de oficina | Sin una siguiente acción explícita. | `Siguiente acción: Recepción`, derivada de las decisiones del controller. [Oficina](evidence/office-next-action.png) |
| Hechos Foundational | Claves semánticas aparecían como `Dato del expediente`. | Etiquetas describen las claves existentes, sin cambiar hechos ni valores. [Hechos](evidence/foundational-facts.png) |
| Selección múltiple | No explicaba que se podían seleccionar varias tarjetas ni que la selección aún no registraba. | Instrucción visible y separación entre borrador y confirmación. [Selección](evidence/multiple-selection.png) |
| Cierre de Práctica | La última etapa llevaba al mismo feedback sin reconocer el cierre. | Muestra cuatro etapas, decisiones registradas, límite de validación y acciones para revisar o iniciar otra práctica. [Cierre](evidence/practice-completion.png) |
| Resultado Foundational | Detalle técnico aparecía antes que causa y consecuencia. | Resumen principal muestra resultado, etapas alineadas, error de Búsqueda, efecto causal en Salida y competencia con nombre; la traza queda en disclosure. [Resumen](evidence/foundational-error-result.png) · [Detalle](evidence/legal-detail-expanded.png) |

## Alcance y límites

- Son capturas de una ejecución automatizada, no una prueba humana de usabilidad.
- El flujo Foundational usa el caso sintético y una decisión de búsqueda deliberadamente incorrecta para confirmar la jerarquía y la relación causal ya existente.
- Las decisiones registradas, respuestas esperadas, fuentes, severidades de hallazgos, competencias, identificadores, semilla, versiones, huella y eventos de auditoría permanecen disponibles en `Detalle de decisiones, fundamentos y auditoría`.
- El estado de la oficina sigue dependiendo del controller; no se agregó un segundo progreso ni se cambió persistencia, dominio o scoring.
- La orientación de Práctica permanece limitada por las reglas Mesa 1 verificadas y no ofrece una validación jurídica general.
