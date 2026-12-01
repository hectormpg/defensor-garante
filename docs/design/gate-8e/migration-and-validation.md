# Migración conceptual, riesgos y pruebas

## Secuencia propuesta

### Fase 0 — Aprobación de diseño

Revisar la cobertura, arquitectura, seis wireframes y matriz AI Studio con producto, dominio, accesibilidad y arte. Definir un caso/bundle elegible para slice, baseline de capturas, breakpoints y wording permitido. No modificar protocolo congelado Gate 8D.

### Fase 1 — Recepción Golden como shell compartido

Primera vertical slice propuesta para una fase posterior: consolidar `GoldenReceptionDesk` dentro del `ProfessionalDeskShell` conceptual para Práctica y Evaluación, manteniendo exactamente decisiones, draft, anotaciones personales y callback/controller actuales. El objetivo es endurecer la arquitectura alrededor de lo ya aprobado en Gate 8C.2, no rediseñar dominio.

Entregar antes de expandir: desktop/móvil, consulta de expediente desde cada herramienta, cancelar/revisar sin pérdida, registro confirmado por controller, transición dirigida a la oficina, acceso teclado, modo de Evaluación sin feedback anticipado y review-only.

### Fase 2 — Turnado

Adaptar el patrón de directorio y distribución visual a `RoutingTask`. Representar asignaciones como borrador y trazar cambios al directorio. Mantener IDs/opciones/decisión existentes; no copiar áreas de AI Studio.

### Fase 3 — Búsqueda

Presentar evidencia como tablero; primero probar Golden/Foundational por sus documentos actuales y sólo con estados respaldados. Introducir comparación por ciclo en Foundational sin revelar la relación esperada. Validar Triplex condicional y recuperación con reglas de reveal ya presentes.

### Fase 4 — Salida

Crear una mesa de preparación que referencie decisiones y evidencia anteriores, con opciones disponibles derivadas del estado existente. Mantener `ResponseDecisionTask` como contrato funcional. No crear redacción libre de un oficio ni mover a Mesa 2.

### Fase 5 — Resultado y revisión

Aplicar divulgación progresiva alrededor de `ResultReview`, sin recalcular ni alterar el record. Comparar normal/result, causalidad Search→Response, review-only y restore de resultado final.

Testado es un módulo aparte y no se implementa en ninguna de estas fases.

## Riesgos y controles

| Riesgo | Control de diseño/implementación futura |
|---|---|
| Presentación filtra respuestas o evidencia condicionada | Render desde documentos/decisiones disponibles; tests E2E por modo/etapa y por orden de reveal |
| Shell duplica controller o desbloqueos | Estado de progreso sólo derivado del controller; shell sin copia de reglas/progresión |
| “Registrado” aparece pese a fallo de guardado | Transición/recibo después de éxito durable; failure injection y reintento |
| Práctica sugiere validación jurídica inexistente | Etiquetado de propósito/alcance desde contenido aprobado; no inventar feedback |
| Evaluación revela criterios antes de finalizar | Assert de ausencia de textos/IDs de expected rules, score y feedback antes de lock/result |
| Borradores se pierden al navegar | Test de ida/vuelta documento↔herramienta↔notas↔review y Cancelar; sin persistir por debajo |
| Persistencia/retención accidental de notas | Mantener estado local; prueba refresh/unmount según contrato actual y revisión privacy antes de cambiar lifecycle |
| Acceso por arrastre/color/hover solamente | Controles semánticos, teclado, foco visible, icono+texto/patrón; touch y lector de pantalla |
| Sobrecarga móvil y scroll anidado | Viewport 390×844 y tamaños intermedios; no overflow horizontal; scroll en panel con foco controlado |
| Asset/arte visual se modifica involuntariamente | No tocar OfficeScene ni PNG maestro; hash del archivo de referencia antes/después en fase de implementación |
| Reuso arrastra bug/dependencia/licencia AI Studio | Ningún código copiado; test específico del original si se evalúa Testado; inventario de licencia y deps |
| Anotaciones del documento se mezclan con decisiones | Tipo/estado separado, no envío al controller; pruebas de payload sin notas |

## Estrategia de pruebas futura

### Unit/componentes

- Shell recibe estado actual y muestra `PENDING`, `DRAFT`, `READY_FOR_REVIEW`, `REGISTERED`, `READ_ONLY` de fuente explícita, sin inferirlo del color.
- Cada estación cambia sólo su `Draft` y construye el mismo objeto decisión que ahora.
- `Edit` y cancelar preservan draft y notas; confirmar envía una vez al callback.
- Error de callback no pone estado registrado ni limpia borrador.
- Notas y selecciones personales nunca aparecen en el payload `Mesa1Decision` ni el record.
- Documentos/evidencia condicional filtrados según la capability de dominio actual.

### E2E por matriz

- Golden INTRODUCTORY: Práctica y Evaluación, estaciones completas, recuperación de documento y transición al diorama.
- Foundational: Recepción, Turnado, comparación de ciclos en Search, tarea de salida, sin feedback temprano.
- Triplex: reveal de recuperación sólo después de acción registrada; salida causal.
- Variantes practice-only: no listadas en Evaluación.
- Pendiente/bloqueado, borrador, registrado, restauración activa, resultado final/review-only.
- Fallback 2D frente a WebGL: mismos IDs/actions y estado de controller.

### Visual/accesibilidad

- Viewports: 1440×900, 1366×768, 390×844; además tablet/intermedio 768 px.
- No scroll horizontal, no pérdida de contexto/documento, scroll interno operable por teclado.
- Orden de foco, foco al abrir/cerrar diálogo, Escape cuando sea cancelable, `aria-current/pressed/live` apropiados.
- Contraste y no dependencia exclusiva de color; 200% zoom; movimiento reducido.
- Chromium automated checks y revisión humana con teclado/lector de pantalla antes de ampliar a más etapas.

### Regresión de integridad

- Controller progression/unlock, contract decisions, scoring, checkpoint restore y result serialization se mantienen invariantes.
- Golden/Foundational/Triplex readiness no cambia.
- Six hotspots, cámara dirigida, OfficeScene, avatar, fallback 2D, arte maestro y Gate 8D permanecen intactos.
- Para testado futuro, prueba separada específica de `mouseup` + `click`; aún no hay resultado verificado y no debe ser gate de este diseño UX.

## Criterios de avance

1. Fase siguiente sólo comienza después de aprobación visual/arquitectónica de este diseño.
2. No ampliar estaciones hasta que la vertical slice sea revisada y probada; no replicación automática.
3. Requisitos de dominio/legales pendientes se marcan como dependencias humanas, no se rellenan con inferencias UX.
4. Toda evidencia de “ya existe” debe apuntar a un componente/contrato actual; bocetos se rotulan como propuesta.
