# Gate de consolidación visual y continuidad — Implementation Plan

> Inline execution in this session. Steps use checkboxes.

**Goal:** Corregir el foco de la oficina tras registro y consolidar Recepción Golden como escritorio documental con escenas acotadas.

**Architecture:** Mantener `Mesa1Experience` como dueño del estado; derivar la estación posterior de los puntos registrados/disponibles ya existentes. Mantener `GoldenReceptionDesk` y su árbol de decisiones, limitando el cambio a composición/accesibilidad CSS. `OfficeScene` expondrá una señal de primer fotograma usada por E2E.

**Tech Stack:** React, TypeScript, CSS, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-13-golden-reception-office-continuity-design.md`

## Global Constraints

- No alterar controller, scoring, Case Bank, persistencia, contratos, evaluación diferida, Testado ni arte maestro 3D.
- No rediseñar más estaciones ni crear nuevas reglas/etapas/casos.
- No sobrescribir evidencias; reservar una carpeta Gate/run exclusiva y crear SHA-256.
- `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Review Focus

- Registro de Evaluación Golden avanza a Turnado sin cambiar decisiones — E2E de oficina.
- Consultar una estación anterior conserva ese foco al volver — prueba de navegación.
- Si WebGL está indisponible, no presentar el fallback como diorama 3D — E2E de readiness/captura.
- Documento largo en móvil permanece dentro del panel y los controles alcanzan 44 px — E2E móvil.
- Preferencia de movimiento reducido conserva transiciones funcionales sin animación — regresión existente.

---

### Task 1: Continuidad de oficina y readiness 3D

**Files:**
- Modify: `src/features/mesa1/ui/Mesa1Experience.tsx`
- Modify: `src/features/mesa1/ui/OfficeScene.tsx`
- Test: `src/features/mesa1/ui/Mesa1Experience`/navigation tests and `tests/e2e/golden-scene-capture.spec.ts`

- [x] Añadir pruebas de avance automático al siguiente punto después de registro y preservación del foco al volver de una consulta sin registro; ejecutar RED.
- [x] Derivar una única próxima estación de puntos registrados/disponibles, distinguir retorno tras submit de retorno sin submit y alinear foco/instrucción/progreso; pasar pruebas.
- [x] Añadir señal `loading|ready` al primer frame de R3F sin cambiar el árbol de arte; verificar con test/E2E que ready exige canvas y frame.
- [x] Ejecutar regresión enfocada Golden/office navigation.

### Task 2: Mesa Golden como escena de escritorio acotada

**Files:**
- Modify: `src/features/mesa1/ui/goldenReception.css`
- Test: `src/features/mesa1/ui/GoldenReceptionDesk.test.tsx`, `tests/e2e/mesa1-golden-evaluation.spec.ts`

- [x] Añadir prueba de escenas Documento/Herramientas/Notas/Revisión como foco único y accesibilidad táctil/teclado; ejecutar RED donde corresponda.
- [x] Recomponer el escritorio como carpeta/documento y hoja de actuación con foco interno; mantener formularios, orden de opciones y confirmación sin cambios.
- [x] Validar desktop y móvil sin scroll vertical de página ni pérdida de contenido.

### Task 3: Evidencia y regresión

**Files:**
- Modify: `tests/e2e/golden-scene-capture.spec.ts`, `docs/audits/gate-golden-scenes/README.md`
- Create: `docs/audits/gate-golden-scenes/evidence/<new-run>/` y comparación visual nueva

- [x] Antes de captura, exigir oficina `ready`; hacer screenshot inicial, tras Recepción y tras cada registro con estación siguiente activa.
- [x] Capturar Recepción desde documento inicial hasta registro en desktop y móvil; probar retorno a estación anterior.
- [x] Ejecutar suite unitaria, typecheck, build, Golden E2E y regresiones Práctica.
- [x] Crear y verificar manifiesto SHA-256; documentar resultado real y limitaciones, sin borrar evidencia previa.
