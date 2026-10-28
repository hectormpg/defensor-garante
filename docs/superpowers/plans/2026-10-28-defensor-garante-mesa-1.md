# Defensor Garante — Mesa 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. The project owner has already selected native/inline execution for this project; do not switch to per-task subagents unless explicitly requested.

**Goal:** Build the first playable Defensor Garante experience: Mesa 1 / Unidad de Transparencia, with a compact stylized 2.5D/3D office, directed avatar transitions, deterministic case variation, separate Practice/Evaluation behavior, immutable evaluation attempts, useful feedback, and accreditation rules that measure professional judgment rather than game-control skill.

**Architecture:** Keep the existing deterministic TypeScript foundation as the source of truth for cases, decisions, scoring, audit and immutable evaluation records. Add Mesa 1 as an isolated feature module with three boundaries: domain/application logic, approved case content, and presentation. The 3D scene is only a diegetic navigation layer: it emits typed interaction intents and never contains legal or scoring logic; precise professional work remains in React 2D panels.

**Tech Stack:** Existing React + TypeScript + Vite + Vitest + Playwright foundation; add `three`, `@react-three/fiber`, and `@react-three/drei` only. No physics engine, navmesh, game engine, backend, Docker, AI case generation, or runtime legal inference.

**Spec:** `docs/specs/2026-10-22-defensor-garante-v1-spec.md` and `docs/specs/2026-10-28-defensor-garante-mesa-1-design.md`.

## Global Constraints

- The professional activity is the game; movement, camera handling and speed are never scored.
- Mesa 1 uses a compact stylized institutional office, not a generic dashboard and not a free-roaming 3D game.
- Navigation is **directed**: select an interaction point → brief avatar/camera transition → precise 2D professional task. No WASD, free camera, physics, pathfinding or navmesh in v1.
- Practice may reveal guidance and permit correction/retry. Evaluation never reveals answers before submission and never reopens a submitted attempt.
- Evaluation attempt lifecycle remains immutable after `SUBMITTED`; preserve the existing Foundation submission semantics.
- Evaluation cases are selected from approved, versioned families/variants using a reproducible seed. Runtime generative AI must not invent or alter evaluable cases.
- Participants in the same level receive the same case count and equivalent competency/difficulty distribution, although concrete cases/variants may differ.
- Evaluation pass threshold: **global score >= 85/100**.
- Critical competencies must each score **>= 75/100**.
- A configured `CRITICAL` error may block accreditation even when the global score is >= 85.
- Time may be recorded for analytics but must not affect score.
- No new legal proposition may become evaluation-eligible unless every rule/reference it depends on is already validated in the current Knowledge Bundle with evaluation-approved lifecycle status.
- Use the official UG/Autoridad Garante marks only from verified source assets. Do not generate, redraw or approximate official shields. If assets are unavailable, render text branding only.
- Institutional colors: blue `#0A263D`, yellow `#FFD300`, gold `#8C6E39`; neutral materials may support the scene.
- Avatar personalization in Mesa 1 is deliberately small: generic man/woman presentation plus a few neutral contemporary professional appearance variants. No RPG customization system.
- Accessibility: the complete professional workflow must remain usable without 3D motion; respect `prefers-reduced-motion` and provide a 2D fallback.
- Future progression is represented but not implemented as playable content in this branch: UT Foundations → UT Application → Public Version/Testado → Analysis/Committee → Integration → Guarantee Authority. Guarantee Authority remains locked until all prior blocks are accredited.

## Review Focus

1. **Seed/replay integrity:** reopening the same evaluation seed must reconstruct the same roster and case variants; changing presentation order must not change the underlying attempt.
2. **Evaluation leakage:** no practice hint, expected answer, rule explanation or correctness marker may appear in Evaluation before submission.
3. **Accreditation edge cases:** exactly 85 global, exactly 75 critical competency, <75 critical competency, and a blocking `CRITICAL` error must produce the intended accreditation result.
4. **3D unavailable/reduced motion:** WebGL failure or reduced-motion preference must preserve access to every Mesa 1 action and must not alter scoring or decisions.
5. **Normative eligibility:** a case variant referencing a non-approved/conflicting/stale rule must be excluded from Evaluation rather than silently downgraded or evaluated.

---

## Target File Structure

Create the Mesa 1 feature without restructuring Foundation internals:

```text
src/features/mesa1/
  foundationAdapter.ts
  index.ts
  domain/
    mesa1Types.ts
    interactionGraph.ts
    caseRoster.ts
    accreditation.ts
    progression.ts
  content/
    interactionPoints.ts
    mesa1EvaluationProfile.ts
    caseFamilies.ts
    caseVariants/
      nomina.ts
      serviciosProfesionales.ts
      becaApoyo.ts
  application/
    Mesa1Controller.ts
    createMesa1Attempt.ts
  ui/
    Mesa1Experience.tsx
    OfficeScene.tsx
    StylizedAvatar.tsx
    InteractionOverlay.tsx
    TaskWorkspace.tsx
    RequestTriageTask.tsx
    RoutingTask.tsx
    SearchAssessmentTask.tsx
    ResponseDecisionTask.tsx
    ResultReview.tsx
    PracticeFeedback.tsx
    FallbackOffice.tsx
  styles/
    mesa1.css

e2e/
  mesa1-evaluation.spec.ts
  mesa1-practice.spec.ts

docs/specs/
  2026-10-28-defensor-garante-mesa-1-design.md
```

Tests should live adjacent to the unit they exercise (`*.test.ts` / `*.test.tsx`) unless the repository's existing convention requires a dedicated test directory. Do not move existing Foundation files merely to match this plan.

The only file allowed to know the exact internal export paths of the Foundation is `src/features/mesa1/foundationAdapter.ts`. If the existing repository names differ from the design summary, adapt them there rather than duplicating Foundation types.

---

### Task 1: Mesa 1 module boundary and Foundation adapter

**Files:**
- Create: `src/features/mesa1/foundationAdapter.ts`
- Create: `src/features/mesa1/index.ts`
- Create: `src/features/mesa1/domain/mesa1Types.ts`
- Create: `src/features/mesa1/foundationAdapter.test.ts`
- Modify: `package.json`
- Modify: lockfile used by the repository

**Interfaces:**
- Consumes: existing Foundation `CaseDefinition`, `Decision`, mode, Knowledge Bundle validation/fingerprint, seeded random utility, evaluation/scoring result, immutable evaluation record/session store.
- Produces: a stable Mesa 1 adapter that exposes those existing concepts without redefining them; `Mesa1LevelId = 'UT_FOUNDATIONS' | 'UT_APPLICATION'`; `Mesa1Mode = 'PRACTICE' | 'EVALUATION'` mapped to the existing explicit mode type.

- [ ] **Step 1: Write the failing adapter contract test**

Create `foundationAdapter.test.ts` asserting that the adapter can: validate the active Knowledge Bundle, derive deterministic values from a supplied seed, invoke the existing evaluator through one Mesa 1-facing function, and preserve explicit mode (no default to Evaluation).

- [ ] **Step 2: Run the focused test and confirm failure**

Run: `npx vitest run src/features/mesa1/foundationAdapter.test.ts`

Expected: FAIL because the adapter/module does not exist.

- [ ] **Step 3: Implement the adapter and Mesa 1 base types**

Expose only wrappers/aliases needed by Mesa 1. Do not copy Foundation implementations or create parallel lifecycle/scoring models.

- [ ] **Step 4: Add 3D dependencies**

Run: `npm install three @react-three/fiber @react-three/drei`

Do not add a physics, navigation, animation-state or game-engine package.

- [ ] **Step 5: Verify unit, type and build gates**

Run:

```bash
npx vitest run src/features/mesa1/foundationAdapter.test.ts
npx tsc --noEmit
npm run build
```

Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json src/features/mesa1
git commit -m "feat: establish mesa 1 module boundary"
```

---

### Task 2: Directed office interaction model

**Files:**
- Create: `src/features/mesa1/domain/interactionGraph.ts`
- Create: `src/features/mesa1/domain/interactionGraph.test.ts`
- Create: `src/features/mesa1/content/interactionPoints.ts`

**Interfaces:**
- Consumes: `Mesa1Mode` and basic identifiers from Task 1.
- Produces: `InteractionPointId`, `InteractionPoint`, `DirectedTransition`, `OfficeInteractionState`, `selectInteractionPoint(state, id)`.

Use exactly these v1 interaction points:

`INBOX`, `DESK`, `AREA_DIRECTORY`, `ARCHIVE`, `LEGAL_LIBRARY`, `OUTPUT`.

Each point stores semantic purpose plus presentation targets (`avatarPosition`, `avatarFacing`, `cameraPosition`, `cameraTarget`), but no legal rule IDs or scoring logic.

- [ ] **Step 1: Write failing state-transition tests**

Test that selecting a valid point creates a directed transition; selecting the current point is idempotent; unknown/disabled points are rejected; transition completion updates the active point; the state contains no score or expected-answer fields.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/domain/interactionGraph.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement the interaction graph and six-point configuration**

Use deterministic, predeclared point-to-point transitions. Do not implement spatial route finding.

- [ ] **Step 4: Verify**

Run: `npx vitest run src/features/mesa1/domain/interactionGraph.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/mesa1/domain src/features/mesa1/content/interactionPoints.ts
git commit -m "feat: model directed mesa 1 interactions"
```

---

### Task 3: Versioned case families and deterministic evaluation roster

**Files:**
- Create: `src/features/mesa1/domain/caseRoster.ts`
- Create: `src/features/mesa1/domain/caseRoster.test.ts`
- Create: `src/features/mesa1/content/mesa1EvaluationProfile.ts`
- Create: `src/features/mesa1/content/caseFamilies.ts`

**Interfaces:**
- Produces:
  - `Mesa1CaseFamilyId = 'NOMINA' | 'SERVICIOS_PROFESIONALES' | 'BECA_APOYO'`
  - `Mesa1Difficulty = 1 | 2 | 3`
  - `Mesa1CaseVariantRef { familyId; variantId; difficulty; competencyIds; evaluationEligible; ruleIds }`
  - `buildEvaluationRoster(profile, seed, eligibleVariants) -> readonly Mesa1CaseVariantRef[]`
  - `validateEvaluationEligibility(variant, knowledgeBundle) -> ValidationResult`

Initial evaluation profile: case count is configuration, not engine behavior. Set pilot default to **6 cases** with a balanced competency/difficulty matrix; changing the count later must require editing only `mesa1EvaluationProfile.ts`.

- [ ] **Step 1: Write failing determinism/equivalence tests**

Assert: same seed + same profile + same bundle = same roster; different seeds can produce different concrete variants; roster count is exact; family/competency constraints are satisfied; duplicate variant IDs are not selected unless the profile explicitly permits them.

Add Review Focus test: a variant whose rule is not Evaluation-approved is excluded and causes roster construction to fail clearly if the profile can no longer be satisfied.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/domain/caseRoster.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement deterministic selection using the existing Foundation seed utility**

Do not use `Math.random()` anywhere in evaluable selection.

- [ ] **Step 4: Verify**

Run: `npx vitest run src/features/mesa1/domain/caseRoster.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/mesa1/domain/caseRoster* src/features/mesa1/content/mesa1EvaluationProfile.ts src/features/mesa1/content/caseFamilies.ts
git commit -m "feat: add deterministic mesa 1 case rosters"
```

---

### Task 4: Initial Mesa 1 case bank content

**Files:**
- Create: `src/features/mesa1/content/caseVariants/nomina.ts`
- Create: `src/features/mesa1/content/caseVariants/serviciosProfesionales.ts`
- Create: `src/features/mesa1/content/caseVariants/becaApoyo.ts`
- Create: `src/features/mesa1/content/caseVariants/caseVariants.test.ts`

**Interfaces:**
- Produces at least **3 reasoning-distinct variants per family** (minimum 9 variants), not merely name/number substitutions.
- Each variant maps to an existing Foundation `CaseDefinition` and references only existing, validated Rule/LegalReference identifiers.

Required reasoning coverage across the bank:
- clear competence and direct routing;
- partial competence;
- information already public requiring specific source/place/method;
- multiple competent areas;
- area response that is insufficient to establish an exhaustive/reasonable search;
- an outcome that must continue to substantive analysis/Mesa 2 rather than being resolved in Mesa 1.

- [ ] **Step 1: Write failing schema and eligibility tests**

For every variant assert: unique stable ID/version; family/difficulty; competencies; expected decision path; no hidden answer text in learner-facing fields; every Evaluation-eligible variant passes Knowledge Bundle validation; every non-approved variant is `PRACTICE_ONLY`/not evaluation eligible.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/content/caseVariants/caseVariants.test.ts`

Expected: FAIL.

- [ ] **Step 3: Author the minimum case data required by the tests**

Do not invent new legal rules to make a scenario work. If a desired scenario lacks canonical support in the current bundle, keep it out of Evaluation and record the gap in the case metadata/documentation.

- [ ] **Step 4: Verify**

Run:

```bash
npx vitest run src/features/mesa1/content/caseVariants/caseVariants.test.ts
npx vitest run src/features/mesa1/domain/caseRoster.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/mesa1/content/caseVariants
git commit -m "feat: seed mesa 1 case bank"
```

---

### Task 5: Attempt creation, Practice/Evaluation separation, and replay integrity

**Files:**
- Create: `src/features/mesa1/application/createMesa1Attempt.ts`
- Create: `src/features/mesa1/application/createMesa1Attempt.test.ts`
- Create: `src/features/mesa1/application/Mesa1Controller.ts`
- Create: `src/features/mesa1/application/Mesa1Controller.test.ts`

**Interfaces:**
- Produces:
  - `createMesa1Attempt({ mode, levelId, seed, bundle, profile })`
  - `Mesa1Attempt` containing frozen roster refs, case versions, seed, mode, timestamps and bundle fingerprint.
  - controller commands for learner actions that delegate scoring/audit/submission to Foundation.

- [ ] **Step 1: Write failing attempt/replay tests**

Assert explicit mode is mandatory; Evaluation freezes roster and bundle fingerprint at creation; restoring the same attempt reproduces the same case order/content; Practice may request a new equivalent variant after feedback; Evaluation may not replace a case after the attempt starts.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/application/createMesa1Attempt.test.ts src/features/mesa1/application/Mesa1Controller.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement attempt creation and controller**

The controller owns orchestration only. Legal correctness remains in Foundation rules/evaluator.

- [ ] **Step 4: Verify**

Run the focused tests and `npx tsc --noEmit`.

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/mesa1/application
git commit -m "feat: orchestrate mesa 1 attempts"
```

---

### Task 6: Accreditation and progression gates

**Files:**
- Create: `src/features/mesa1/domain/accreditation.ts`
- Create: `src/features/mesa1/domain/accreditation.test.ts`
- Create: `src/features/mesa1/domain/progression.ts`
- Create: `src/features/mesa1/domain/progression.test.ts`

**Interfaces:**
- Produces:
  - `evaluateAccreditation(result, policy) -> AccreditationDecision`
  - policy constants: `globalMinimum = 85`, `criticalCompetencyMinimum = 75`
  - progression IDs: `UT_FOUNDATIONS`, `UT_APPLICATION`, `PUBLIC_VERSION`, `COMMITTEE`, `INTEGRATION`, `GUARANTEE_AUTHORITY`
  - only first two are playable in Mesa 1; later nodes are locked placeholders.

- [ ] **Step 1: Write failing boundary tests**

Cover 84.99/85 global, 74.99/75 critical competency, global pass with critical competency fail, and global/competency pass with a configured blocking `CRITICAL` error.

Also assert `GUARANTEE_AUTHORITY` cannot unlock unless every prior block is accredited.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/domain/accreditation.test.ts src/features/mesa1/domain/progression.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement the policy and pure progression functions**

Do not couple accreditation to UI or local storage.

- [ ] **Step 4: Verify**

Run focused tests.

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/mesa1/domain/accreditation* src/features/mesa1/domain/progression*
git commit -m "feat: add accreditation and progression policy"
```

---

### Task 7: Compact stylized office diorama and avatar

**Files:**
- Create: `src/features/mesa1/ui/OfficeScene.tsx`
- Create: `src/features/mesa1/ui/StylizedAvatar.tsx`
- Create: `src/features/mesa1/ui/OfficeScene.test.tsx`
- Create: `src/features/mesa1/styles/mesa1.css`

**Interfaces:**
- Consumes: interaction-point configuration from Task 2.
- Produces: `OfficeScene({ activePoint, transition, onSelectPoint, avatarAppearance, reducedMotion })`.

Visual requirements:
- one compact room/diorama;
- elegant contemporary office;
- institutional palette used as accents, not as a saturated full-room theme;
- six interaction objects correspond to the six configured points;
- stylized procedural avatar with small personalization set: man/woman presentation, skin tone, hair option, neutral professional outfit variant;
- no fake official crest; text branding if verified assets are not present.

- [ ] **Step 1: Write component tests before 3D implementation**

Mock the Canvas layer and assert all six semantic interaction controls are discoverable through accessible labels/buttons; selecting one emits its `InteractionPointId`; no learner score or legal expected-answer data is rendered by the scene.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/ui/OfficeScene.test.tsx`

Expected: FAIL.

- [ ] **Step 3: Implement the minimum scene with React Three Fiber primitives**

Prefer simple geometry/materials over imported heavy assets. Keep scene code presentation-only. Do not add physics, collision or navigation libraries.

- [ ] **Step 4: Add avatar personalization as appearance-only state**

No appearance choice may affect case selection, scoring, progression or available actions.

- [ ] **Step 5: Verify**

Run:

```bash
npx vitest run src/features/mesa1/ui/OfficeScene.test.tsx
npx tsc --noEmit
npm run build
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/mesa1/ui/OfficeScene* src/features/mesa1/ui/StylizedAvatar.tsx src/features/mesa1/styles/mesa1.css
git commit -m "feat: add mesa 1 office diorama"
```

---

### Task 8: Directed avatar/camera transitions and subtle interaction cues

**Files:**
- Create: `src/features/mesa1/ui/InteractionOverlay.tsx`
- Create: `src/features/mesa1/ui/InteractionOverlay.test.tsx`
- Modify: `src/features/mesa1/ui/OfficeScene.tsx`
- Modify: `src/features/mesa1/ui/StylizedAvatar.tsx`

**Interfaces:**
- Selecting a point triggers: subtle object response → brief camera/avatar transition → task open.
- Transition duration is presentation config, not domain state. Reduced motion skips/shortens animation without changing selected point/task.

- [ ] **Step 1: Write failing directed-transition tests**

Use fake timers. Assert task opening occurs after transition completion in normal mode, immediately/near-immediately in reduced-motion mode, repeated clicks during an active transition do not create duplicate task opens, and no pathfinding API exists.

- [ ] **Step 2: Run focused tests**

Run: `npx vitest run src/features/mesa1/ui/InteractionOverlay.test.tsx`

Expected: FAIL.

- [ ] **Step 3: Implement camera/avatar interpolation between configured transforms**

Reuse one lightweight walk-cycle effect or transform animation. Do not create per-route animation assets.

- [ ] **Step 4: Verify**

Run focused tests and build.

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/mesa1/ui
git commit -m "feat: add directed office transitions"
```

---

### Task 9: Professional task workspace — request triage and routing

**Files:**
- Create: `src/features/mesa1/ui/TaskWorkspace.tsx`
- Create: `src/features/mesa1/ui/RequestTriageTask.tsx`
- Create: `src/features/mesa1/ui/RequestTriageTask.test.tsx`
- Create: `src/features/mesa1/ui/RoutingTask.tsx`
- Create: `src/features/mesa1/ui/RoutingTask.test.tsx`

**Interfaces:**
- Consumes current case and controller commands from Task 5.
- Produces typed learner decisions for: understanding/clarification, competence/partial competence, already-public handling, and area routing.

- [ ] **Step 1: Write failing Evaluation-mode UI tests**

Assert the complete request and relevant case facts are visible; legal answer/hints are absent; the learner can submit typed decisions; an invalid empty decision cannot be submitted; returning to the diorama preserves draft state until formal case submission.

- [ ] **Step 2: Write failing Practice-mode tests**

Assert optional guidance can be requested without mutating the canonical case; Practice can revise a draft after formative feedback.

- [ ] **Step 3: Run focused tests**

Run: `npx vitest run src/features/mesa1/ui/RequestTriageTask.test.tsx src/features/mesa1/ui/RoutingTask.test.tsx`

Expected: FAIL.

- [ ] **Step 4: Implement the two task components and workspace shell**

The UI emits decisions; it must not compute correctness locally.

- [ ] **Step 5: Verify**

Run focused tests and typecheck.

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/mesa1/ui/TaskWorkspace.tsx src/features/mesa1/ui/RequestTriageTask* src/features/mesa1/ui/RoutingTask*
git commit -m "feat: add mesa 1 triage and routing tasks"
```

---

### Task 10: Professional task workspace — search assessment and response decision

**Files:**
- Create: `src/features/mesa1/ui/SearchAssessmentTask.tsx`
- Create: `src/features/mesa1/ui/SearchAssessmentTask.test.tsx`
- Create: `src/features/mesa1/ui/ResponseDecisionTask.tsx`
- Create: `src/features/mesa1/ui/ResponseDecisionTask.test.tsx`
- Modify: `src/features/mesa1/ui/TaskWorkspace.tsx`

**Interfaces:**
- Produces typed learner decisions for: evaluating area returns, deciding whether search is reasonable/exhaustive, requesting additional action, determining direct response vs continued substantive analysis/Mesa 2, and preparing the Mesa 1 outcome.

- [ ] **Step 1: Write failing search-assessment tests**

Include the critical scenario where an area says “no se encontró” but the evidence supplied by the case does not establish an exhaustive/reasonable search. Assert UI permits the learner to challenge/continue search rather than treating the area response as automatically conclusive.

- [ ] **Step 2: Write failing response-decision tests**

Assert the learner can choose only actions valid for the current case state; forwarding to Mesa 2 records a typed transition, not a visual-only action.

- [ ] **Step 3: Run focused tests**

Run: `npx vitest run src/features/mesa1/ui/SearchAssessmentTask.test.tsx src/features/mesa1/ui/ResponseDecisionTask.test.tsx`

Expected: FAIL.

- [ ] **Step 4: Implement both task components**

Keep copy professional and concise. Avoid generic quiz framing such as “Pregunta 3/10”.

- [ ] **Step 5: Verify**

Run focused tests, typecheck and build.

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/mesa1/ui/SearchAssessmentTask* src/features/mesa1/ui/ResponseDecisionTask* src/features/mesa1/ui/TaskWorkspace.tsx
git commit -m "feat: add mesa 1 search and response tasks"
```

---

### Task 11: Evaluation lock, result review and Practice feedback

**Files:**
- Create: `src/features/mesa1/ui/ResultReview.tsx`
- Create: `src/features/mesa1/ui/ResultReview.test.tsx`
- Create: `src/features/mesa1/ui/PracticeFeedback.tsx`
- Create: `src/features/mesa1/ui/PracticeFeedback.test.tsx`
- Modify: `src/features/mesa1/application/Mesa1Controller.ts`

**Interfaces:**
- Evaluation after submission: read-only result, global score, competency profile, errors/severity, supported explanation/foundation, accreditation decision; no mutation actions.
- Practice: formative feedback, correction and equivalent-case retry allowed.

- [ ] **Step 1: Write failing Evaluation leakage/immutability tests**

Before submission assert no correctness/foundation feedback is rendered. After submission assert feedback appears and all decision-edit controls are absent/disabled. Attempting controller mutation after lock must fail through the existing immutable Foundation semantics.

- [ ] **Step 2: Write failing Practice correction tests**

Assert feedback can identify the competency/rule reasoning gap, the learner may revise, and retry can request an equivalent different variant without overwriting prior practice history.

- [ ] **Step 3: Run focused tests**

Run: `npx vitest run src/features/mesa1/ui/ResultReview.test.tsx src/features/mesa1/ui/PracticeFeedback.test.tsx`

Expected: FAIL.

- [ ] **Step 4: Implement result/feedback views**

Do not expose hidden evaluator internals, raw answer keys or chain-of-thought. Show concise professional rationale and traceable sources/rules already present in the evaluation result.

- [ ] **Step 5: Verify**

Run focused tests plus the full Mesa 1 Vitest set.

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/mesa1/ui/ResultReview* src/features/mesa1/ui/PracticeFeedback* src/features/mesa1/application/Mesa1Controller.ts
git commit -m "feat: add mesa 1 feedback and evaluation review"
```

---

### Task 12: 2D fallback, reduced motion and experience integration

**Files:**
- Create: `src/features/mesa1/ui/FallbackOffice.tsx`
- Create: `src/features/mesa1/ui/FallbackOffice.test.tsx`
- Create: `src/features/mesa1/ui/Mesa1Experience.tsx`
- Create: `src/features/mesa1/ui/Mesa1Experience.test.tsx`
- Modify: `src/App.tsx` (or the repository's existing minimal visual-shell component if `App.tsx` is not the shell entrypoint)
- Modify: `src/features/mesa1/styles/mesa1.css`

**Interfaces:**
- `Mesa1Experience` chooses 3D or fallback presentation, but both call the same controller actions.
- Fallback presents the same six office interaction points as an elegant 2D office map/menu; it is not a different workflow.

- [ ] **Step 1: Write failing parity tests**

Assert every interaction available in `OfficeScene` is available in `FallbackOffice`; both produce the same typed point IDs/controller commands; `prefers-reduced-motion` does not alter domain decisions.

- [ ] **Step 2: Write failing WebGL-failure test**

Mock Canvas/WebGL initialization failure and assert the experience renders `FallbackOffice` with no loss of case state.

- [ ] **Step 3: Run focused tests**

Run: `npx vitest run src/features/mesa1/ui/FallbackOffice.test.tsx src/features/mesa1/ui/Mesa1Experience.test.tsx`

Expected: FAIL.

- [ ] **Step 4: Implement integrated experience and wire it into the existing shell**

Do not replace Foundation persistence or global app plumbing. Mesa 1 should mount through the shell's existing route/screen mechanism.

- [ ] **Step 5: Verify**

Run:

```bash
npx vitest run src/features/mesa1
npx tsc --noEmit
npm run build
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/mesa1 src/App.tsx
git commit -m "feat: integrate mesa 1 experience"
```

---

### Task 13: End-to-end golden flows and regression gate

**Files:**
- Create: `e2e/mesa1-evaluation.spec.ts`
- Create: `e2e/mesa1-practice.spec.ts`
- Add/modify only existing Playwright configuration if required for deterministic seed injection.

**Interfaces:**
- E2E uses fixed golden seeds solely for repeatable testing; production attempts still create reproducible user-specific seeds through the attempt factory.

- [ ] **Step 1: Write the failing Evaluation golden flow**

Cover: enter Mesa 1 → select directed office interaction → complete a known case path → submit → verify lock → verify result/competency feedback → reload → verify attempt/result unchanged.

- [ ] **Step 2: Write the failing Practice golden flow**

Cover: complete action incorrectly → request formative feedback → revise → receive updated feedback → request an equivalent new variant.

- [ ] **Step 3: Add 2D fallback E2E coverage**

Force fallback/reduced motion and complete at least one case; assert resulting decisions/evaluation equal the 3D path for the same seed and inputs.

- [ ] **Step 4: Run Playwright**

Run: `npx playwright test e2e/mesa1-evaluation.spec.ts e2e/mesa1-practice.spec.ts`

Expected: PASS.

- [ ] **Step 5: Run the complete project regression gate**

Run:

```bash
npx tsc --noEmit
npx vitest run
npx playwright test
npm run build
npm audit
```

Expected: TypeScript PASS; all Vitest tests PASS; all Playwright tests PASS; build PASS; npm audit reports 0 vulnerabilities or any new finding is explicitly reviewed before merge.

- [ ] **Step 6: Commit**

```bash
git add e2e playwright.config.*
git commit -m "test: cover mesa 1 golden flows"
```

---

### Task 14: Canonical documentation and final branch review

**Files:**
- Verify/modify: `docs/specs/2026-10-28-defensor-garante-mesa-1-design.md`
- Modify: project README/index documentation only if the repository already maintains a feature/status index.

**Interfaces:**
- Documentation records what shipped, what is deliberately deferred, and the exact evaluation invariants.

- [ ] **Step 1: Verify the canonical design remains synchronized with what shipped**

The file already exists before execution. Update it only if implementation exposed a necessary clarification that does not change an approved product decision. It must still include: post-training purpose; benchmark rationale; directed-transition UX; six interaction points; Practice vs Evaluation; deterministic case families/variants; levels/progression; 85/75 accreditation; Guarantee Authority as final locked level; explicit anti-goals.

- [ ] **Step 2: Document deferred work**

Explicitly defer: Public Version/Testado mechanics, Committee mechanics, longitudinal Integration, Guarantee Authority gameplay, backend/auth/cohort sync, advanced avatar assets, imported official branding if verified source files are not yet available.

- [ ] **Step 3: Re-run full verification from Task 13**

Expected: all gates PASS and worktree contains only intended changes.

- [ ] **Step 4: Request one independent whole-branch review**

Review priorities: Foundation boundary violations, Evaluation leakage, deterministic replay, normative eligibility, accessibility/fallback parity, and unnecessary 3D complexity. Fix all Critical/Important findings before PR.

- [ ] **Step 5: Final commit after review fixes**

```bash
git add .
git commit -m "docs: finalize mesa 1 implementation"
```

Do not create an empty commit if review/documentation produced no changes.

---

## Acceptance Gate for `feat/mesa-1`

Mesa 1 is ready for PR only when all of the following are true:

- A non-gamer can operate it using selection/click only; no movement or camera-control skill is required.
- The office clearly feels like a stylized professional game environment rather than a generic web dashboard.
- The six office points are visually/semantically coherent and transition automatically.
- Legal/procedural tasks remain precise 2D interactions.
- Practice allows guidance/correction; Evaluation does not reveal correctness before submission and cannot be corrected afterward.
- Same Evaluation seed reproduces the exact same roster and variants.
- Evaluation roster uses only canonical Evaluation-approved normative content.
- Global accreditation is 85; critical competency floor is 75; blocking Critical errors work as configured.
- Results expose useful competency feedback and traceable rationale without exposing hidden answer machinery.
- 3D, reduced-motion and 2D fallback routes create equivalent domain decisions and scores.
- No fake official shields are present.
- TypeScript, Vitest, Playwright, build and audit gates are green.
- One independent whole-branch review reports no unresolved Critical/Important finding.

## Self-review notes

- **Spec coverage:** Mesa 1 professional workflow, directed 3D UX, Practice/Evaluation separation, deterministic variation, accreditation, progression scaffolding, feedback and accessibility are covered. Testado/Committee/Authority gameplay is deliberately out of this branch and represented only by progression locks.
- **Type consistency:** Mesa 1 owns orchestration/presentation types; Foundation remains authoritative for cases, decisions, rules, scoring, audit and immutable evaluation records. The adapter prevents parallel domain models.
- **Review Focus coverage:** seed replay → Tasks 3/5/13; Evaluation leakage → Tasks 9/11; accreditation boundaries → Task 6; 3D failure/reduced motion → Tasks 8/12/13; normative eligibility → Tasks 3/4.
- **Proportion/YAGNI:** no physics, navmesh, free movement, free camera, backend, generative cases, complex avatar editor, imported 3D environment pack or runtime AI grading is included.
