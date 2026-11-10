# Gate 8I.2 — usabilidad y cierre visual de Turnado

Base: `cd7afd872e7758d5926532642bec5ea0467d0e2b`.

## Implementación

- Directorio y bandeja agrupados junto al documento en escritorio, con desplazamiento contenido cuando el catálogo ocupa más altura. En móvil se conserva la lectura vertical y el acceso directo desde la barra persistente.
- La barra ofrece abrir el directorio, consultar el expediente y consultar la bandeja. El número de asignaciones preparadas o registradas permanece visible y se anuncia al cambiar.
- Cada área muestra su nombre original, estado y acción: Disponible / Preparar turno, Preparada / Retirar turno, Registrada / consulta bloqueada. Las áreas no elegidas se identifican como Sin turno tras el registro. Los nombres, descripciones e IDs provienen exclusivamente del catálogo actual.
- El encabezado de retroalimentación usa tinta institucional sobre papel: contraste anterior 1.159:1; nuevo 13.223:1 (`#0a263d` sobre `#f0ede5`). Las acciones usan la clase compartida `desk-button`, habilitada únicamente para Turnado mediante una propiedad opcional de PracticeFeedback. Los demás usos conservan el marcado predeterminado.
- Foco visible adaptado a las superficies claras, confirmación editable/cancelable y consulta posterior bloqueada. No se alteran decisiones ni reglas de disponibilidad.

## Recepción ausente en Práctica

La ausencia de una actuación previa corresponde al recorrido permitido: la disponibilidad actual de Práctica deja abrir Turnado antes de INBOX. `getMesa1StationUnavailableReason` aplica el orden del controller a Evaluación; Práctica conserva únicamente sus bloqueos existentes de Salida. Las pruebas nuevas preparan y registran un turno sin Recepción, y la prueba anterior distingue el antecedente real de INBOX de una actuación de Mesa. No se crea una dependencia nueva ni se presenta una respuesta esperada como antecedente.

## Protección

`integrity-baseline.json` contiene SHA-256 de 549 archivos ajenos al ajuste: controller, contratos de decisiones, Case Bank, Knowledge Bundles, scoring, persistencia y resultados, oficina/HUD, Recepción, Testado, arte maestro, protocolo Gate 8D y auditorías anteriores. Incluye los bytes modificados preexistentes de los 20 PNG de Gate 8F.2: se conservan sin restaurar, sobrescribir ni incorporar a los commits nuevos.

Las capturas de la prueba anterior de Gate 8I.1 se redirigen a `test-results`, conservando sus evidencias históricas.

```powershell
node docs/audits/gate-8i2/verify-integrity.mjs
```

## Validación y evidencia

Las pruebas nuevas reprodujeron primero los defectos de contraste y desplazamiento (`red.log`); las cuatro pruebas focalizadas aprobaron después de la corrección. Cubren teclado, foco, retirada de asignaciones, acceso al expediente/bandeja, confirmación cancelable y editable, bloqueo posterior y ausencia permitida de Recepción. Las pruebas anteriores comparan los payloads completos para los subconjuntos de áreas de Práctica, Golden y Triplex, y mantienen los recorridos de Evaluación y sus resultados.

La revisión independiente identificó además un encabezado enfocado parcialmente bajo la barra al volver desde la bandeja en ventanas bajas (390×600 y 844×390). Dos pruebas nuevas reprodujeron el defecto (`focus-red.log`). Se cambió el objetivo del desplazamiento del contenedor completo al propio encabezado, con margen basado en la altura medida de la barra. Las seis pruebas focalizadas pasaron; el revisor confirmó el foco completamente visible en ambos tamaños y que en escritorio se conserva `scrollY=0`. No quedan hallazgos importantes identificados.

Capturas reales Chromium en `evidence/`, a 1440×900 y 390×844:

- `01-directory-*`: documento y directorio.
- `02-tray-*`: asignación preparada y bandeja.
- `03-registered-*`: actuación registrada y controles bloqueados.
- `04-feedback-*`: encabezado y advertencia sin calificación.
- `05-feedback-actions-*`: acciones institucionales y foco.
- `06-directory-focus-*`: foco sin obstrucción en 390×600 y 844×390.

`before/` conserva las dos capturas del defecto de retroalimentación antes de editar. En móvil se capturan separadamente encabezado y acciones para mantener legibilidad, sin capturas de página completa que desplacen temporalmente los elementos sticky.

Práctica conserva el progreso durante la sesión; Evaluación conserva su persistencia y feedback diferido. Búsqueda no recibe cambios de implementación ni se inicia automáticamente. La aprobación humana permanece pendiente.

## Resultado final

```text
GATE_8I2=PASS
VISUAL_CONSISTENCY=PASS
DIRECTORY_USABILITY=PASS
PRACTICE_FEEDBACK=PASS
DOMAIN_PARITY=PASS
OFFICE_INTEGRITY=PASS
HUMAN_GAMEPLAY_APPROVAL=PENDING
```

363 unitarias (66 archivos), 60 E2E, typecheck, build y diff check: PASS. Integridad: 549 archivos protegidos, cero diferencias. La primera bateria completa de 58 pruebas paso; la final incluye las dos regresiones adicionales de foco.

Commit de implementacion: `963ab119de7edad7b47f02fd392ee6a6a815d477`. Evidencia: 12 capturas nuevas y 2 del defecto previo, con dimensiones y SHA-256 en `evidence-manifest.json`. Resultados estructurados en `validation.json`. Detenido para revision humana.
