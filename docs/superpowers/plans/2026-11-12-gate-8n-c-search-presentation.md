# Gate 8N-C Search Presentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the current experimental Search desk into a more tactile, legible 2.5D investigation with clear action feedback and separate draft/registration status.

**Architecture:** Keep the existing isolated React scene and its local-only interaction state. Add visual states and accessibility feedback around existing actions, then refine CSS surfaces and mobile reading priority; do not add controller or persistence behavior.

**Tech Stack:** React, TypeScript, CSS, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-12-gate-8n-c-search-presentation-design.md`

## Global Constraints

- Keep `assessment`, `searchGapIds`, and `requestedAction` as the entire Search decision contract.
- Do not modify controller, scoring, Case Bank/knowledge, Evaluation, Testado, Salida, or the office 3D master art.
- Keep selection, provenance, interpretation, and feedback local to the experimental scene.
- Do not expose correct answers or turn absent evidence into evidence of nonexistence.
- Write all new captures and browser reports only to `docs/audits/gate-8n-c-search-presentation/`.
- Do not overwrite Gate 8N-A or Gate 8N-B evidence; do not stage or commit pre-existing worktree changes.

## Review Focus

- **Action feedback:** Selecting, comparing, filing, interpreting, and removing a citation should create a visible and announced state change without validating correctness. Add E2E assertions and error/rectification captures.
- **Registration boundary:** A prepared draft must not look registered; after registration controls and recorded decisions remain read-only. Keep E2E contract assertions.
- **Mobile readability:** The focused document remains readable and scrollable, document switching works, and touch targets remain practical without horizontal overflow. Assert geometry and switching in mobile E2E.
- **Accessibility and motion:** Focused/selected states remain semantic; action feedback uses a polite live region; reduced motion disables the new arrival effect. Check semantic markup and run the reduced-motion browser flow.
- **Historical evidence:** Capture paths are unique to 8N-C. Confirm no earlier Gate evidence files appear in the new capture destination.

---

### Task 1: Action feedback and mission/registration state

**Files:**
- Modify: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.tsx`
- Test: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx`
- Test: `tests/e2e/nomina-full-process-search.spec.ts`

**Interfaces:** Uses existing local `openedDocumentId`, `comparisonId`, `focusedFragment`, `findings`, `submitted`, and `canRegisterAssessment`. The decision payload remains unchanged.

- [x] Add E2E checks and a component-level markup assertion for accessible last-action feedback and a distinct unregistered/registered status.
- [x] Run the focused tests and confirm those checks fail for the missing 8N-C states.
- [x] Add a local polite status update for open/compare/focus/file/interpret/remove actions; visually mark the newly filed finding. Add separate “borrador preparado” and “registrado/solo lectura” labels derived only from existing state.
- [x] Run the focused component tests and 8N-C E2E interaction to confirm pass.

### Task 2: 2.5D paper/folder treatment and mobile reading priority

**Files:**
- Modify: `src/features/mesa1/ui/experimentalNominaSearchDesk.css`
- Modify: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.tsx` only if needed for an existing visual state class/label.
- Test: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx`
- Test: `tests/e2e/nomina-full-process-search.spec.ts`

**Interfaces:** Uses the existing three mobile focus zones and per-document focus state. No new persisted state or interaction option is introduced.

- [x] Add browser assertions for open/contrast visual states, excerpt feedback, file/withdraw correction, readable document dimensions, touch targets, and absence of horizontal overflow.
- [x] Re-run mobile E2E to record the baseline failure for the new assertions.
- [x] Add layered folder/paper surfaces, light/edge/shadow hierarchy, visible opened/contrasted states, and a mobile layout that gives the active constancia immediate reading priority while retaining contextual access to area folders and the second document. Respect reduced-motion settings.
- [x] Run component tests and desktop/mobile E2E; inspect real captures before proceeding.

### Task 3: Error/rectification captures, regression and audit

**Files:**
- Modify: `tests/e2e/nomina-full-process-search.spec.ts`
- Create: `docs/audits/gate-8n-c-search-presentation/README.md`
- Create: screenshots and E2E output only below `docs/audits/gate-8n-c-search-presentation/`

**Interfaces:** Exercises existing Recepción → Turnado → Search. Search remains `{ assessment, searchGapIds, requestedAction }`.

- [x] Capture desktop/mobile initial investigation, comparison, wrong-candidate removable finding, corrected finding, review and registered states with 8N-C-specific filenames.
- [x] Run `npm test`, `npm run typecheck`, `npm run build`, and browser regressions for `nomina-full-process-search.spec.ts`, `mesa1-practice.spec.ts`, and `mesa1-evaluation.spec.ts`, with Playwright artifacts isolated under 8N-C.
- [x] Inspect captures and verify contract/protected-path and historical-evidence integrity. The audit documents that the initial run overwrote 18 Gate 8N-B screenshots; they were not recoverable in local copies.
- [x] Write README with exact checks, comparison to 8N-B, screenshots, build/browser advisories, and `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Completion Check

Confirm the working tree changes from this Gate are confined to the 8N-C Search component, tests, plan/spec, and new evidence folder. Do not commit or merge. Report technical verification separately from human gameplay approval.
