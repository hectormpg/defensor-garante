# Golden Evaluation Scene Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present the full Mesa 1 Evaluation Golden path as connected, accessible scenes while preserving the registered decisions and evaluation behavior.

**Architecture:** Add a shared scene shell around the existing screen state in `Mesa1Experience`; retain Golden's existing Reception desk, use the existing documentary desks for Turnado and Search, and frame the existing Output options in a reviewable document. Do not change controller calls, decision objects, data, scoring, persistence or eligibility.

**Tech Stack:** React, TypeScript, CSS, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-13-golden-scene-navigation-scope.md`

## Global Constraints

- Keep existing controller, decision payloads, scoring, eligibility, Case Bank and persistence unchanged.
- Evaluation must not expose hints, expected answers or correctness feedback before finalization.
- Preserve the approved 3D office art and existing Practice-only feedback behavior.
- Do not imply sending, signing or notifying unless the persisted contract records it.
- Respect keyboard use, mobile context navigation and `prefers-reduced-motion`.
- Do not overwrite historical evidence; use an exclusive Gate directory and SHA-256 manifest.

## Review Focus

- Resumed Golden attempts remain locked and render from registered controller decisions — covered by Golden E2E restore path.
- Reduced motion removes transitions without changing the path — covered by Practice fallback regression.
- Mobile viewport exposes document/tool/actuation focus without horizontal overflow — covered by mobile Practice/NÓMINA E2E and capture.
- Missing WebGL uses the existing fallback with the same available stations — covered by Practice 2D fallback regression.
- Evaluation shares scene framing but does not reveal Practice guidance — covered by Golden no-early-feedback E2E.

---

### Task 1: Shared scene shell and navigation

**Files:**
- Create: `src/features/mesa1/ui/SceneShell.tsx`, `sceneShell.css`, and `SceneShell.test.tsx`
- Modify: `src/features/mesa1/ui/Mesa1Experience.tsx`

**Interfaces:** `SceneShell` accepts `sceneId`, `eyebrow`, `title`, `instruction`, optional `progress`, `onBack`, `reducedMotion`, and children. It owns no decision or persistence state.

- [x] Add a component test for the active scene, accessible instruction, return action, and reduced-motion state.
- [x] Run the test RED before implementing `SceneShell`.
- [x] Implement the responsive mission header, internal scene viewport, focus reset on scene changes and reduced-motion transitions.
- [x] Wrap entry, office, station tasks, practice close and evaluation result; derive progress only from existing registered decisions.
- [x] Run unit tests, typecheck, Golden/Practice E2E and capture tests.

### Task 2: Golden Reception reuse

**Files:**
- Reuse: `src/features/mesa1/ui/GoldenReceptionDesk.tsx`, `TaskWorkspace.tsx`
- Modify: `tests/e2e/mesa1-golden-evaluation.spec.ts`

- [x] Confirm Golden Evaluation already routes through `GoldenReceptionDesk` with document, tools, notes and review views.
- [x] Keep its decision options, irreversible confirmation, no-early-feedback state and post-registration lock unchanged.
- [x] Verify the shared scene wrapper presents it as the first task scene and that its registration returns to the office.
- [x] Run the Golden Reception and full Golden Evaluation E2E.

### Task 3: Shared documentary Turnado, Search and Output scenes

**Files:**
- Reuse: `RoutingDocumentDesk.tsx`, `SearchDocumentDesk.tsx`, `EvidenceReader.tsx`
- Create: `OutputDocumentDesk.tsx`, `outputDocumentDesk.css`, and `OutputDocumentDesk.test.tsx`
- Modify: `Mesa1Experience.tsx`, `ResponseDecisionTask.tsx`, `tests/e2e/mesa1-golden-evaluation.spec.ts`

- [x] Keep Turnado/Search contracts and make their existing documentary desks available in Evaluation.
- [x] Build Output's document and actuation tray around existing response options; add accessible mobile focus switching and an explicit review dialog.
- [x] Keep the notice clear that registration does not dispatch, sign or notify.
- [x] Verify Evaluation registration remains irreversible and feedback stays deferred.

### Task 4: Mission closure

**Files:**
- Reuse: `ResultReview.tsx`, `PracticeFeedback.tsx`
- Modify: `src/features/mesa1/ui/Mesa1Experience.tsx`
- Test: `tests/e2e/mesa1-golden-evaluation.spec.ts`, `tests/e2e/mesa1-practice.spec.ts`

- [x] Present the result as a separate close scene with all four controller-recorded stages visible.
- [x] Preserve the existing score and recorded-decision review; keep Evaluation read-only after finalization.
- [x] Run persistence restore and Practice close regressions.

### Task 5: Evidence, comparison and verification

**Files:**
- Create: `docs/audits/gate-golden-scenes/README.md`, `tests/e2e/golden-scene-capture.spec.ts`, and exclusive screenshot run directory under `docs/audits/gate-golden-scenes/evidence/`
- Modify: `scripts/e2e-runner.mjs` to enable capture only when this spec is explicitly selected

- [x] Reserve a new directory and refuse to overwrite an existing run.
- [x] Capture desktop and mobile entry, office, each stage, registration reviews and mission close; include both Output mobile focus states.
- [x] Generate and verify the SHA-256 manifest; preserve earlier partial/historical run directories.
- [x] Run 75 unit test files/400 tests, typecheck, build, 12 E2E regressions and the full capture E2E.
- [x] Document reference comparison and leave `HUMAN_GAMEPLAY_APPROVAL=PENDING`.
