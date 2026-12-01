# Gate 8C.1 Reception Document Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Golden Reception into an interactive document analysis activity while keeping its four existing decisions and the controller as the sole source of domain behavior.

**Architecture:** Keep annotation ranges, author notes, and summary presentation in the UI layer. Derive the decision summary from the existing variant option labels and current draft. Retain the current form submission and controller lifecycle, adding only explanatory UI sourced from `Mesa1EvaluationProgress`.

**Tech Stack:** React, TypeScript, CSS, Vitest, Playwright.

**Spec:** `docs/audits/gate-8c1/README.md`

## Global Constraints

- Scope is Golden Reception only; do not redesign Routing, Search, or Output.
- Annotations are participant-authored presentation state and are not persisted or scored.
- Preserve source document text, decision contracts, delayed Evaluation feedback, review-only, restore, 3D office, six hotspots, and master image.
- Use native browser selection; drag-and-drop is never required.
- Do not add dependencies or legal claims.

## Review Focus

- Selection across document nodes and mobile viewport: selected quote remains exact and source text unchanged.
- Empty selection or blank note: annotation cannot be created; existing annotations can be removed.
- Four values absent or partially selected: summary names pending sections without suggesting correctness.
- Cancel registration with Escape and the explicit cancel button: no decision is stored.
- Evaluation after only Reception: finalize remains disabled; after all required stages it enables and normal finalization still works.

---

### Task 1: Evaluation completion guard evidence

**Files:**
- Modify: `tests/e2e/mesa1-golden-evaluation.spec.ts`
- Modify: `src/features/mesa1/ui/Mesa1Experience.tsx`

- [x] Add an E2E assertion after Reception registration that the participant returns to the office, sees `Finalizar evaluación` disabled, can continue to Routing, and has no result screen.
- [x] Run the focused E2E test and confirm it passes against the existing controller validation.
- [x] Add disabled-reason copy derived from controller progress, without new domain validation.
- [x] Assert the explanation appears after Reception and finalization enables after required stages.

### Task 2: Manual document annotations

**Files:**
- Modify: `src/features/mesa1/ui/GoldenReceptionDesk.tsx`
- Modify: `src/features/mesa1/ui/goldenReception.css`
- Test: `src/features/mesa1/ui/GoldenReceptionDesk.test.tsx`
- Test: `tests/e2e/golden-reception-desk.spec.ts`

- [x] Add failing tests for selected-quote annotation, authored note display, removal, and no automatic decision selection.
- [x] Implement native selected-range annotations and local removable notes. Keep document text unchanged and annotation state outside the form/controller.
- [x] Add keyboard-accessible controls, focus states, and responsive note display.

### Task 3: Decision review and mobile context

**Files:**
- Modify: `src/features/mesa1/ui/GoldenReceptionDesk.tsx`
- Modify: `src/features/mesa1/ui/TaskWorkspace.tsx`
- Modify: `src/features/mesa1/ui/RequestTriageTask.tsx`
- Modify: `src/features/mesa1/ui/goldenReception.css`
- Test: `src/features/mesa1/ui/GoldenReceptionDesk.test.tsx`
- Test: `tests/e2e/golden-reception-desk.spec.ts`
- Modify: `tests/e2e/mesa1-golden-evaluation.spec.ts`

- [x] Add tests for a four-part summary, navigation from a summary row to its existing tool, editable selections, and confirmation cancel/confirm behavior.
- [x] Derive labels from existing options and selected draft IDs; do not inspect `expected` fields.
- [x] Display the summary before the existing explicit registration dialog and keep it available on mobile beside a persistent active-case reference.
- [x] Confirm no early Evaluation feedback and review-only remains locked.

### Task 4: Evidence and regression

**Files:**
- Create: `docs/audits/gate-8c1/capture.mjs`
- Create: `docs/audits/gate-8c1/evidence/*.png`
- Modify: `docs/audits/gate-8c1/README.md`

- [x] Capture the source document before/after annotations, decision summary, confirmation, and result at 1440×900, 1366×768, and 390×844.
- [x] Run `npm test`, `npm run typecheck`, `npm run build`, `npm run test:e2e`, and `git diff --check`.
- [x] Verify the master image SHA-256 and report remaining limitations.
