# Defensor Garante — Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** construir el núcleo técnico mínimo de Defensor Garante capaz de cargar conocimiento normativo y casos versionados, ejecutar decisiones deterministas, manejar estados de expediente/sesión y persistir/restaurar una partida local, sin implementar todavía ninguna de las tres mesas.

**Architecture:** el dominio, Knowledge Core, CaseBank y Evaluation Engine serán TypeScript puro y no dependerán de React, navegador, Three.js ni persistencia concreta. La interfaz web actuará posteriormente como cliente de estos contratos.

**Tech Stack:** TypeScript, React, Vite, Vitest, Playwright, IndexedDB/localStorage mediante un adaptador, Git.

**Spec:** `docs/specs/2026-10-22-defensor-garante-v1-spec.md`

## Global Constraints

- No Docker.
- No backend obligatorio.
- No PostgreSQL, Redis ni Django.
- No IA generativa para evaluar.
- El motor debe ser determinista.
- Casos exclusivamente sintéticos.
- Las reglas jurídicas no pueden vivir en componentes React.
- Knowledge Bundle y casos deben ser versionados.
- Una regla no aprobada no puede puntuar.
- Una decisión `SUBMITTED` en Evaluación nunca puede volver a editable.
- Práctica y Evaluación utilizan el mismo motor jurídico.
- La UI futura no debe revelar respuestas.
- El tiempo no afecta puntuación.
- Desarrollo mediante TDD.
- Cada tarea concluye con suite focal verde y commit independiente.

## Review Focus

1. **Versiones incompatibles:** un caso que requiere un Knowledge Bundle inexistente/incompatible debe rechazarse explícitamente.
2. **Seed reproducible:** mismo caso + bundle + decisiones + seed debe producir exactamente el mismo resultado.
3. **Regla no aprobada:** una regla `PRACTICE_ONLY` o pendiente nunca debe modificar una calificación formal.
4. **Evaluación inmutable:** recarga, restauración o navegación no deben permitir alterar una decisión presentada.
5. **Persistencia dañada o antigua:** una sesión inválida debe fallar de forma controlada y nunca producir silenciosamente una evaluación distinta.

---

# Mapa de archivos previsto

La implementación podrá ajustar nombres únicamente si existe una razón documentada antes de comenzar la tarea correspondiente.

```text
Defensor/
├── docs/
│   ├── specs/
│   └── superpowers/
│       └── plans/
│
├── src/
│   ├── app/
│   │   └── App.tsx
│   │
│   ├── domain/
│   │   ├── identifiers.ts
│   │   ├── version.ts
│   │   ├── modes.ts
│   │   ├── case-state.ts
│   │   ├── submission-state.ts
│   │   ├── competencies.ts
│   │   ├── decisions.ts
│   │   └── session.ts
│   │
│   ├── knowledge/
│   │   ├── sources.ts
│   │   ├── legal-references.ts
│   │   ├── criteria.ts
│   │   ├── rules.ts
│   │   ├── bundle.ts
│   │   └── validate-bundle.ts
│   │
│   ├── cases/
│   │   ├── case-definition.ts
│   │   ├── case-snapshot.ts
│   │   ├── validate-case.ts
│   │   └── fixtures/
│   │
│   ├── engine/
│   │   ├── state-machine.ts
│   │   ├── rule-evaluator.ts
│   │   ├── scoring.ts
│   │   ├── evaluate-decision.ts
│   │   ├── evaluate-session.ts
│   │   └── seed.ts
│   │
│   ├── persistence/
│   │   ├── session-store.ts
│   │   ├── browser-session-store.ts
│   │   └── session-schema.ts
│   │
│   └── audit/
│       ├── audit-event.ts
│       └── trace-decision.ts
│
├── tests/
│   ├── domain/
│   ├── knowledge/
│   ├── cases/
│   ├── engine/
│   ├── persistence/
│   └── integration/
│
├── package.json
├── tsconfig.json
└── vite.config.ts
```

La regla arquitectónica es:

> `domain`, `knowledge`, `cases` y `engine` no importan nada desde `app` ni desde APIs del navegador.

---

# Task 1 — Bootstrap técnico mínimo

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `src/app/App.tsx`
- Create: `tests/smoke/app-smoke.test.ts`

**Produces:**
- proyecto TypeScript/Vite ejecutable;
- Vitest operativo;
- aplicación mínima sin lógica de negocio.

- [ ] **Step 1:** definir una prueba smoke que compruebe que el entorno de tests ejecuta correctamente.

- [ ] **Step 2:** ejecutar únicamente esa prueba y verificar que falla porque el proyecto todavía no está configurado.

- [ ] **Step 3:** configurar Vite, TypeScript y Vitest con el mínimo de dependencias necesarias.

- [ ] **Step 4:** crear una aplicación mínima que no incluya todavía lógica de Defensor Garante.

- [ ] **Step 5:** ejecutar:
  - typecheck;
  - test focal;
  - build.

  Resultado esperado: todo verde.

- [ ] **Step 6:** commit:

`chore: bootstrap defensor garante`

### Gate

No iniciar Task 2 si el proyecto necesita Docker, servicios externos o configuración de sistema adicional para ejecutar tests.

---

# Task 2 — Tipos fundamentales e identificadores

**Files:**
- Create: `src/domain/identifiers.ts`
- Create: `src/domain/version.ts`
- Create: `src/domain/modes.ts`
- Test: `tests/domain/identifiers.test.ts`
- Test: `tests/domain/version.test.ts`

**Interfaces**

Debe producir tipos nominales o equivalentes para:

- `CaseId`
- `RuleId`
- `SourceId`
- `CriterionId`
- `CompetencyId`
- `SessionId`
- `KnowledgeBundleId`

Debe definir:

`SemanticVersion`

y:

`PlayerMode = PRACTICE | EVALUATION`

- [ ] **Step 1:** escribir pruebas para identificadores válidos e inválidos.

- [ ] **Step 2:** verificar fallos iniciales.

- [ ] **Step 3:** implementar validación mínima de identificadores.

- [ ] **Step 4:** escribir pruebas para versión semántica.

- [ ] **Step 5:** implementar `SemanticVersion`.

- [ ] **Step 6:** comprobar que `PRACTICE` y `EVALUATION` son los únicos modos permitidos.

- [ ] **Step 7:** ejecutar suite focal + typecheck.

- [ ] **Step 8:** commit:

`feat: add domain identifiers and versions`

### Gate

Ningún identificador jurídico importante debe quedar como `string` sin contrato cuando cruce límites entre módulos.

---

# Task 3 — Estados jurídicos del expediente

**Files:**
- Create: `src/domain/case-state.ts`
- Create: `src/engine/state-machine.ts`
- Test: `tests/engine/case-state-machine.test.ts`

**Produces**

Una máquina de estados capaz de representar como mínimo:

- `REQUEST_RECEIVED`
- `REQUEST_TRIAGE`
- `INTERNAL_PROCESSING`
- `SUBSTANTIVE_ANALYSIS`
- `RESPONSE_PREPARATION`
- `RESPONSE_NOTIFIED`
- `REVIEW_FILED`
- `REVIEW_PROCESSING`
- `RESOLUTION`
- `COMPLIANCE`
- `CLOSED`

Debe poder ampliarse posteriormente con subestados específicos.

**Required interface**

`canTransition(from, to): boolean`

`transitionCase(state, event): CaseState`

- [ ] **Step 1:** escribir tests de transiciones válidas.

- [ ] **Step 2:** escribir tests que rechacen saltos jurídicamente imposibles.

Ejemplo conceptual:

`REQUEST_RECEIVED → RESOLUTION`

debe fallar.

- [ ] **Step 3:** ejecutar y verificar fallos.

- [ ] **Step 4:** implementar la máquina mínima.

- [ ] **Step 5:** probar que una ruta completa ordinaria llega a `CLOSED`.

- [ ] **Step 6:** probar una ruta con recurso.

- [ ] **Step 7:** suite focal + typecheck.

- [ ] **Step 8:** commit:

`feat: add case lifecycle state machine`

### Gate

La lógica de transición no debe estar embebida en componentes de UI.

---

# Task 4 — Estado de la sesión y bloqueo de evaluación

**Files:**
- Create: `src/domain/submission-state.ts`
- Create: `src/domain/session.ts`
- Test: `tests/domain/submission-state.test.ts`
- Test: `tests/domain/evaluation-lock.test.ts`

**Produces**

Estados:

- `NOT_STARTED`
- `ACTIVE`
- `SUBMITTED`
- `LOCKED`
- `REVIEW_ONLY`
- `COMPLETED`

Debe distinguir claramente:

`CaseState`

de:

`SubmissionState`.

**Required behavior**

En `EVALUATION`:

`SUBMITTED → ACTIVE`

está prohibido.

En `PRACTICE` podrá existir una nueva tentativa, pero debe ser una nueva attempt y no mutar retroactivamente una entrega previa.

- [ ] **Step 1:** escribir test de bloqueo después de `SUBMITTED`.

- [ ] **Step 2:** escribir test de recarga/restauración conservando el bloqueo.

- [ ] **Step 3:** escribir test para nueva tentativa en Práctica sin alterar la anterior.

- [ ] **Step 4:** implementar estados y guards mínimos.

- [ ] **Step 5:** suite focal.

- [ ] **Step 6:** commit:

`feat: enforce immutable evaluation submissions`

### Gate crítico

Si cualquier camino permite editar una evaluación presentada, detener ejecución de fases posteriores.

---

# Task 5 — Modelo de competencias

**Files:**
- Create: `src/domain/competencies.ts`
- Test: `tests/domain/competencies.test.ts`

**Produces**

Las doce competencias baseline:

1. comprensión de la solicitud;
2. competencia y orientación;
3. búsqueda y exhaustividad;
4. máxima publicidad;
5. protección de datos;
6. clasificación contextual;
7. versión pública;
8. fundamentación y motivación;
9. reserva y prueba de daño;
10. razonamiento del Comité;
11. análisis de recurso;
12. resolución y cumplimiento.

Cada competencia debe tener:

- ID estable;
- nombre;
- descripción;
- versión si posteriormente fuera necesaria.

- [ ] **Step 1:** probar unicidad de IDs.

- [ ] **Step 2:** probar que existen exactamente las doce competencias baseline.

- [ ] **Step 3:** implementar catálogo.

- [ ] **Step 4:** suite focal.

- [ ] **Step 5:** commit:

`feat: define baseline competencies`

---

# Task 6 — Fuentes jurídicas y referencias

**Files:**
- Create: `src/knowledge/sources.ts`
- Create: `src/knowledge/legal-references.ts`
- Test: `tests/knowledge/sources.test.ts`

**Produces**

Estructuras para representar:

### LegalSource

- ID;
- título;
- jurisdicción;
- emisor;
- tipo;
- estado;
- fecha/publicación;
- localizador oficial;
- alertas;
- ámbito temporal.

### LegalReference

- ID;
- sourceId;
- artículo/fracción/localizador;
- proposición normativa;
- status.

No se requiere todavía cargar todo el corpus.

Se utilizarán fixtures mínimos sintéticos o de referencia.

- [ ] **Step 1:** probar que una referencia no puede apuntar a una fuente inexistente.

- [ ] **Step 2:** probar estado temporal/alerta.

- [ ] **Step 3:** implementar contratos.

- [ ] **Step 4:** suite focal.

- [ ] **Step 5:** commit:

`feat: add legal source contracts`

### Gate

No hardcodear conclusiones jurídicas en `LegalSource`; una fuente describe autoridad y localización, no sustituye reglas.

---

# Task 7 — Criterios interpretativos y ciclo de vida

**Files:**
- Create: `src/knowledge/criteria.ts`
- Test: `tests/knowledge/criteria.test.ts`

**Must support**

- `CURRENT_CRITERION`
- `LEGACY_CRITERION_STILL_APPLICABLE`
- `LEGACY_CRITERION_REQUIRES_REVIEW`
- `SUPERSEDED_CRITERION`
- `CONFLICTING_CRITERION`
- `RETIRED_CRITERION`

Cada criterio debe poder conservar:

- fundamento histórico original;
- fundamento actual complementario;
- relación con criterios posteriores.

- [ ] **Step 1:** probar que antigüedad por sí sola no invalida un criterio.

- [ ] **Step 2:** probar que un criterio `SUPERSEDED` no puede ser tratado como vigente.

- [ ] **Step 3:** implementar contratos.

- [ ] **Step 4:** suite focal.

- [ ] **Step 5:** commit:

`feat: add interpretive criteria lifecycle`

---

# Task 8 — Reglas jurídicas evaluables

**Files:**
- Create: `src/knowledge/rules.ts`
- Test: `tests/knowledge/rules.test.ts`

**Rule must contain conceptually**

- `ruleId`
- `version`
- `status`
- referencias jurídicas;
- criterios asociados;
- competencias afectadas;
- severidad;
- condiciones;
- outcome.

**Statuses mínimos**

- `APPROVED_FOR_EVALUATION`
- `PRACTICE_ONLY`
- `PENDING_CANONICAL_VERIFICATION`
- `CONFLICT`

**Severities**

- `MINOR`
- `SIGNIFICANT`
- `CRITICAL`

- [ ] **Step 1:** test: una regla aprobada puede participar en evaluación.

- [ ] **Step 2:** test: `PRACTICE_ONLY` no puntúa en Evaluación.

- [ ] **Step 3:** test: `PENDING_CANONICAL_VERIFICATION` no puntúa.

- [ ] **Step 4:** test: `CONFLICT` impide elegibilidad formal del caso.

- [ ] **Step 5:** implementar contratos.

- [ ] **Step 6:** suite focal.

- [ ] **Step 7:** commit:

`feat: add versioned normative rules`

### Gate crítico

No puede existir fallback que convierta automáticamente una regla pendiente en regla válida.

---

# Task 9 — Knowledge Bundle

**Files:**
- Create: `src/knowledge/bundle.ts`
- Create: `src/knowledge/validate-bundle.ts`
- Test: `tests/knowledge/bundle.test.ts`

**Produces**

`KnowledgeBundle`

con:

- bundleId;
- version;
- sources;
- legalReferences;
- criteria;
- rules;
- checksum/hash lógico;
- publication/freeze status.

**Required interfaces**

`validateKnowledgeBundle(bundle)`

`calculateBundleFingerprint(bundle)`

- [ ] **Step 1:** probar bundle válido.

- [ ] **Step 2:** probar referencia huérfana.

- [ ] **Step 3:** probar ruleId duplicado.

- [ ] **Step 4:** probar criterio inexistente.

- [ ] **Step 5:** probar fingerprint estable ante contenido idéntico.

- [ ] **Step 6:** implementar validador.

- [ ] **Step 7:** suite focal.

- [ ] **Step 8:** commit:

`feat: add validated knowledge bundles`

### Gate

Dos bundles con mismo contenido canónico deben generar la misma identidad/fingerprint; un cambio sustantivo debe modificarla.

---

# Task 10 — Contrato del CaseBank

**Files:**
- Create: `src/cases/case-definition.ts`
- Create: `src/cases/validate-case.ts`
- Test: `tests/cases/case-definition.test.ts`

**CaseDefinition must support**

- caseId;
- version;
- family;
- difficulty;
- title;
- narrative;
- synthetic actors;
- documents;
- facts;
- required bundle/version;
- decisions;
- applicable rules;
- competencies;
- practiceEligibility;
- evaluationEligibility.

- [ ] **Step 1:** test de caso válido.

- [ ] **Step 2:** test de caseId/version duplicados.

- [ ] **Step 3:** test de regla inexistente.

- [ ] **Step 4:** test de Knowledge Bundle incompatible.

- [ ] **Step 5:** test de `evaluationEligibility=false` si existe regla pendiente.

- [ ] **Step 6:** implementar contratos y validador.

- [ ] **Step 7:** suite focal.

- [ ] **Step 8:** commit:

`feat: add versioned case definitions`

---

# Task 11 — Snapshot inmutable de caso

**Files:**
- Create: `src/cases/case-snapshot.ts`
- Test: `tests/cases/case-snapshot.test.ts`

**CaseSnapshot must freeze**

- caseId;
- caseVersion;
- bundleId;
- bundle fingerprint;
- seed;
- synthetic values generated;
- option order cuando exista;
- startedAt;
- decisions submitted.

Una sesión existente no puede cambiar porque posteriormente se edite el CaseBank.

- [ ] **Step 1:** crear test donde se modifica CaseDefinition después de iniciar una sesión.

- [ ] **Step 2:** comprobar que snapshot no cambia.

- [ ] **Step 3:** probar que bundle posterior tampoco altera snapshot.

- [ ] **Step 4:** implementar snapshot.

- [ ] **Step 5:** suite focal.

- [ ] **Step 6:** commit:

`feat: freeze case snapshots`

### Gate crítico

Una evaluación histórica debe ser reproducible incluso después de actualizar el contenido.

---

# Task 12 — Generador determinista de seed

**Files:**
- Create: `src/engine/seed.ts`
- Test: `tests/engine/seed.test.ts`

**Produces**

Un generador reproducible para:

- nombres sintéticos;
- fechas;
- importes;
- selección;
- orden.

No debe modificar:

- respuesta jurídica;
- regla;
- severidad;
- dificultad sustantiva.

- [ ] **Step 1:** mismo seed → mismos valores.

- [ ] **Step 2:** seed diferente → puede producir variante distinta.

- [ ] **Step 3:** mismo seed entre ejecuciones → resultado idéntico.

- [ ] **Step 4:** implementar PRNG determinista o estrategia equivalente.

- [ ] **Step 5:** suite focal.

- [ ] **Step 6:** commit:

`feat: add deterministic session seeds`

---

# Task 13 — Contrato de decisiones

**Files:**
- Create: `src/domain/decisions.ts`
- Test: `tests/domain/decisions.test.ts`

**Decision must contain**

- decisionId;
- caseId;
- task/decision point;
- selected action/value;
- timestamp;
- submission state;
- metadata estrictamente necesaria.

El tipo deberá soportar posteriormente decisiones como:

- routing;
- classification;
- redaction;
- committee;
- review;
- resolution;

sin obligar al motor base a conocer la UI concreta.

- [ ] **Step 1:** probar decisión válida.

- [ ] **Step 2:** probar que decisión presentada no puede mutarse.

- [ ] **Step 3:** implementar contrato base extensible/discriminated union.

- [ ] **Step 4:** suite focal.

- [ ] **Step 5:** commit:

`feat: add structured player decisions`

---

# Task 14 — Rule Evaluator

**Files:**
- Create: `src/engine/rule-evaluator.ts`
- Test: `tests/engine/rule-evaluator.test.ts`

**Interface**

Conceptualmente:

`evaluateRule(rule, context, decision, mode) -> RuleEvaluation`

Debe devolver:

- applicable;
- outcome;
- affectedCompetencies;
- severity;
- scoreImpact lógico;
- trace.

- [ ] **Step 1:** regla no aplicable → neutral.

- [ ] **Step 2:** regla aprobada correcta → outcome correcto.

- [ ] **Step 3:** regla aprobada incorrecta → hallazgo.

- [ ] **Step 4:** regla Practice Only en Evaluation → no score.

- [ ] **Step 5:** regla Conflict → evaluación formal rechazada.

- [ ] **Step 6:** implementar evaluador.

- [ ] **Step 7:** suite focal.

- [ ] **Step 8:** commit:

`feat: add deterministic rule evaluator`

---

# Task 15 — Scoring sin doble penalización

**Files:**
- Create: `src/engine/scoring.ts`
- Test: `tests/engine/scoring.test.ts`

**Must support**

- múltiples competencias afectadas;
- una sola decisión causal;
- severidad;
- score global;
- perfil C1–C12.

**Critical test**

Una decisión que afecta tres competencias no puede transformarse automáticamente en tres penalizaciones globales independientes.

- [ ] **Step 1:** test de impacto en una competencia.

- [ ] **Step 2:** test de impacto transversal.

- [ ] **Step 3:** test de no doble penalización.

- [ ] **Step 4:** test de resultado normalizado 0–100.

- [ ] **Step 5:** implementar agregación versionada.

- [ ] **Step 6:** suite focal.

- [ ] **Step 7:** commit:

`feat: add competency scoring`

### Gate

La fórmula debe estar centralizada; ningún componente de mesa podrá calcular puntuaciones por sí mismo.

---

# Task 16 — Evaluación de una decisión

**Files:**
- Create: `src/engine/evaluate-decision.ts`
- Create: `src/audit/trace-decision.ts`
- Test: `tests/engine/evaluate-decision.test.ts`

**Produces**

`evaluateDecision(snapshot, decision, bundle)`

Debe producir:

- rule evaluations;
- score effects;
- findings;
- traceability.

**Trace must allow**

decisión

→ regla

→ criterio cuando corresponda

→ referencia

→ fuente.

- [ ] **Step 1:** test de decisión correctamente trazada.

- [ ] **Step 2:** test sin criterio intermedio.

- [ ] **Step 3:** test con criterio histórico compatible.

- [ ] **Step 4:** test de referencia rota → error de validación.

- [ ] **Step 5:** implementar.

- [ ] **Step 6:** suite focal.

- [ ] **Step 7:** commit:

`feat: add traceable decision evaluation`

---

# Task 17 — Evaluación completa de sesión

**Files:**
- Create: `src/engine/evaluate-session.ts`
- Test: `tests/engine/evaluate-session.test.ts`

**Produces**

Resultado:

- globalScore;
- competencyProfile;
- findings;
- trace;
- bundle fingerprint;
- case/version;
- seed;
- completedAt.

- [ ] **Step 1:** sesión vacía/no completada no produce evaluación final.

- [ ] **Step 2:** sesión válida produce resultado.

- [ ] **Step 3:** mismo snapshot + mismas decisiones = mismo resultado.

- [ ] **Step 4:** modo Evaluation ignora reglas no aprobadas.

- [ ] **Step 5:** implementar.

- [ ] **Step 6:** suite focal.

- [ ] **Step 7:** commit:

`feat: add deterministic session evaluation`

---

# Task 18 — Contrato de persistencia

**Files:**
- Create: `src/persistence/session-store.ts`
- Create: `src/persistence/session-schema.ts`
- Test: `tests/persistence/session-store-contract.test.ts`

**Interface**

`SessionStore` debe permitir:

- save;
- load;
- list;
- delete/reset permitido según modo.

El motor no conocerá IndexedDB/localStorage directamente.

- [ ] **Step 1:** definir contract tests contra un store en memoria de prueba.

- [ ] **Step 2:** probar round-trip.

- [ ] **Step 3:** probar sesión inexistente.

- [ ] **Step 4:** probar schema version.

- [ ] **Step 5:** implementar contrato.

- [ ] **Step 6:** commit:

`feat: define session persistence contract`

---

# Task 19 — Persistencia local de navegador

**Files:**
- Create: `src/persistence/browser-session-store.ts`
- Test: `tests/persistence/browser-session-store.test.ts`

Debe implementar `SessionStore`.

- [ ] **Step 1:** test de guardar/restaurar.

- [ ] **Step 2:** test de bloqueo persistido.

- [ ] **Step 3:** test de payload corrupto.

- [ ] **Step 4:** test de versión de schema incompatible.

- [ ] **Step 5:** implementar adaptador.

- [ ] **Step 6:** suite focal.

- [ ] **Step 7:** commit:

`feat: persist sessions locally`

### Gate crítico

Ante datos corruptos no se reconstruirá una sesión inventando defaults jurídicamente significativos.

---

# Task 20 — Audit trail mínimo

**Files:**
- Create: `src/audit/audit-event.ts`
- Test: `tests/audit/audit-event.test.ts`

Debe registrar eventos estructurados como:

- session started;
- case loaded;
- decision submitted;
- state transitioned;
- evaluation completed;
- session restored.

No es logging de consola.

Es trazabilidad lógica.

- [ ] **Step 1:** test de orden estable.

- [ ] **Step 2:** test de event IDs.

- [ ] **Step 3:** test que una entrega genera evento.

- [ ] **Step 4:** implementar.

- [ ] **Step 5:** commit:

`feat: add session audit trail`

---

# Task 21 — Golden fixture abstracto

**Files:**
- Create: `src/cases/fixtures/foundation-golden-case.ts`
- Create: `src/knowledge/fixtures/foundation-bundle.ts`
- Test: `tests/integration/foundation-golden-case.test.ts`

No será todavía un caso jurídico final del CaseBank.

Será un fixture controlado para probar arquitectura.

Debe contener:

- un bundle mínimo;
- una o más reglas;
- dos competencias;
- una decisión correcta;
- una decisión incorrecta;
- seed fijo;
- resultado conocido.

- [ ] **Step 1:** escribir expected result antes de ejecutar motor.

- [ ] **Step 2:** verificar fallo inicial.

- [ ] **Step 3:** integrar todos los componentes construidos.

- [ ] **Step 4:** confirmar resultado esperado.

- [ ] **Step 5:** ejecutar dos veces y comparar outputs.

- [ ] **Step 6:** commit:

`test: add foundation golden case`

---

# Task 22 — Integración completa de restauración

**Files:**
- Test: `tests/integration/session-restore.test.ts`

Escenario:

1. iniciar Evaluation;
2. cargar case snapshot;
3. presentar decisión;
4. quedar bloqueada;
5. guardar;
6. simular reinicio;
7. cargar;
8. intentar editar;
9. rechazar;
10. evaluar;
11. obtener el mismo resultado.

- [ ] **Step 1:** escribir test end-to-end de dominio/persistencia.

- [ ] **Step 2:** ejecutar.

- [ ] **Step 3:** corregir únicamente gaps descubiertos.

- [ ] **Step 4:** suite global.

- [ ] **Step 5:** commit:

`test: verify immutable restored evaluations`

---

# Task 23 — Shell visual mínimo

**Files:**
- Modify: `src/app/App.tsx`
- Create: componentes mínimos sólo si son necesarios.
- Test: `tests/integration/app-foundation.test.tsx`

Objetivo:

mostrar que la aplicación puede:

- cargar un fixture;
- iniciar sesión;
- mostrar estado;
- presentar una decisión artificial;
- guardar/restaurar.

No debe intentar representar todavía ninguna mesa.

No añadir:

- diseño 3D;
- plumón;
- Comité;
- documentos;
- navegación elaborada.

- [ ] **Step 1:** test de carga de fixture.

- [ ] **Step 2:** test de restauración visible.

- [ ] **Step 3:** implementar UI mínima.

- [ ] **Step 4:** tests + build.

- [ ] **Step 5:** commit:

`feat: add foundation application shell`

---

# Task 24 — Playwright smoke flow

**Files:**
- Create: `tests/e2e/foundation.spec.ts`

Debe comprobar en navegador:

1. abrir aplicación;
2. iniciar fixture;
3. tomar decisión;
4. presentar;
5. recargar navegador;
6. decisión sigue bloqueada;
7. resultado es el mismo.

- [ ] **Step 1:** escribir flujo.

- [ ] **Step 2:** ejecutar y verificarlo.

- [ ] **Step 3:** corregir exclusivamente defectos reales.

- [ ] **Step 4:** commit:

`test: add foundation browser smoke flow`

---

# Task 25 — Verificación arquitectónica de Fase A

No agregar funcionalidad.

Ejecutar:

- typecheck;
- unit tests;
- integration tests;
- Playwright;
- production build.

Después revisar dependencias.

Confirmar:

- `engine` no importa React;
- `knowledge` no importa React;
- `cases` no importa React;
- `domain` no importa browser APIs;
- `engine` no importa browser APIs;
- persistencia está detrás de interfaz;
- scoring existe en un único lugar;
- state machines existen fuera de UI.

Si alguna condición falla, corregir antes del checkpoint.

---

# Task 26 — Documentation checkpoint

**Files:**
- Create: `docs/architecture/foundation.md`
- Create: `docs/decisions/0001-core-separation.md`
- Create: `docs/decisions/0002-no-docker-v1.md`
- Create: `docs/decisions/0003-deterministic-evaluation.md`

Documentar únicamente lo realmente implementado.

Debe incluir:

- responsabilidades;
- dependencias permitidas;
- dependencias prohibidas;
- ciclo de evaluación;
- persistencia;
- versionado;
- invariantes.

- [ ] **Step 1:** redactar documentación a partir del código verificado.

- [ ] **Step 2:** comprobar que no contradice spec.

- [ ] **Step 3:** commit:

`docs: record foundation architecture`

---

# Final Foundation Gate

La Fase A sólo podrá marcarse **COMPLETA** si:

- proyecto funciona sin Docker;
- build funciona;
- suite global está verde;
- Playwright está verde;
- dominio no depende de React;
- motor no depende del navegador;
- Knowledge Bundle se valida;
- CaseDefinition se valida;
- seed es reproducible;
- scoring es determinista;
- reglas pendientes no puntúan;
- evaluation submission es inmutable;
- persistencia conserva la inmutabilidad;
- sesión corrupta falla de forma controlada;
- golden fixture produce siempre el mismo resultado;
- existe trazabilidad decisión → regla → fundamento;
- ningún componente de Mesa 1, 2 o 3 ha sido implementado todavía.

---

# Checkpoint esperado

Al finalizar la Fase A tendremos:

```text
USUARIO
   │
   ▼
SESSION
   │
   ├── CASE SNAPSHOT
   │
   ├── KNOWLEDGE BUNDLE
   │
   ├── DECISIONS
   │
   └── AUDIT
   │
   ▼
EVALUATION ENGINE
   │
   ├── RULE EVALUATOR
   ├── SCORING
   └── TRACEABILITY
   │
   ▼
RESULT
```

Sin que ninguna parte dependa todavía de:

```text
Mesa 1
Mesa 2
Mesa 3
3D
Docker
Backend
IA generativa
```

---

# Self-review

## Cobertura de especificación

La Fundación cubre:

- versionado;
- Knowledge Core;
- CaseBank;
- states;
- session states;
- competencies;
- deterministic engine;
- scoring;
- traceability;
- practice/evaluation eligibility;
- seed;
- immutable submissions;
- local persistence;
- audit trail.

Quedan deliberadamente para planes posteriores:

- Mesa 1;
- Mesa 2;
- Mesa 3;
- redaction engine;
- Committee UI;
- review proceedings;
- Practice assistance;
- final Evaluation UX;
- visual world;
- final CaseBank.

## Interfaces

Las dependencias quedan orientadas así:

`domain`

↓  
`knowledge`

↓  
`cases`

↓  
`engine`

↓  
`persistence / app`

No debe existir dependencia inversa hacia UI.

## Mayor criterio de rechazo

Si para implementar una mesa posteriormente resulta necesario meter excepciones específicas por `caseId` dentro del motor, la Fundación deberá revisarse antes de continuar.

---

# Estado después de aprobar este plan

ESPECIFICACIÓN v1  
**APROBADA**

PLAN MAESTRO  
**APROBADO**

PLAN FASE A — FUNDACIÓN  
**APROBACIÓN PENDIENTE**

CÓDIGO  
**NO INICIADO**

REPOSITORIO TÉCNICO  
**NO INICIALIZADO**

DEPENDENCIAS  
**NO INSTALADAS**

Ese estado es intencional.