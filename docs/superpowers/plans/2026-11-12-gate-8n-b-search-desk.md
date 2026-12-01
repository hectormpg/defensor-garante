# Gate 8N-B: refinamiento de Búsqueda 2.5D — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Use superpowers:test-driven-development for every behavior change.

**Goal:** Reorganize the Gate 8N-A Search scene around readable document comparison, contextual evidence selection, physical finding cards, mission progress from real player actions, and deliberate mobile focus navigation.

**Architecture:** Keep `ExperimentalNominaSearchDesk` as an isolated Practice-only view adapter over the existing Search task/controller contracts. Keep quote selection, visits, comparison and mission progress local to the component; pass only the existing assessment form to the existing review/submit handler. Refine the existing CSS composition and responsive view modes without adding dependencies or changing the office scene.

**Tech Stack:** React, TypeScript, CSS, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-12-gate-8n-b-search-desk-design.md`

## Global Constraints

- Preserve `assessment`, `searchGapIds`, `requestedAction`, Case Bank, eligibility, roster, controller and scoring.
- Keep finding quotes, provenance, interpretation and progress temporary and view-local.
- Display only documents whose simulated area appears in the recorded Turnado decision.
- Do not reveal expected answers, invent information or infer that missing evidence means information does not exist.
- Do not implement Salida or modify the 3D office master art.
- Write new screenshots and E2E artifacts only under `docs/audits/gate-8n-b-search-desk/`.
- No new dependencies, commits, merge or changes to unrelated dirty worktree files.

## Files and Interfaces

- Modify `src/features/mesa1/ui/ExperimentalNominaSearchDesk.tsx`: local interaction state, mission milestones, contextual excerpt action, and physical desk zones. Keep `ExperimentalNominaSearchDeskProps`, `SearchAssessmentTaskProps` and submission payload unchanged.
- Modify `src/features/mesa1/ui/experimentalNominaSearchDesk.css`: desktop surface composition, readable document sizing, physical finding cards, focus/transition states and mobile layout.
- Modify `src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx`: interaction accessibility, progress transitions, local-only citation data, existing payload contract and recorded read-only state.
- Modify `tests/e2e/nomina-full-process-search.spec.ts`: verify mission progress, keyboard/touch fragment interaction, comparison, draft correction, record immutability and mobile overflow. Route all screenshots to the Gate 8N-B evidence folder.
- Create `docs/audits/gate-8n-b-search-desk/README.md`: comparison/evidence inventory, verification output and limitations.

## Review Focus

- **Evidence from unturned or empty folders:** filtered documents stay hidden and empty locations remain explicitly inconclusive; unit test uses one turned area and none.
- **Keyboard and touch excerpt operation:** a focused excerpt exposes exactly one contextual add action; unit/E2E exercise keyboard and touch.
- **Progress must follow actions:** initial state remains at 0; opening/compare/finding/decision stages advance only after the corresponding user action; unit tests pin transitions.
- **Long content and narrow viewport:** both constancias remain available and readable with no horizontal overflow or control overlap; mobile switches between them and scrolls each sheet inside its own height-limited reading surface.
- **Persisted record integrity:** registration remains limited to the three existing fields and temporal notes stay out of the controller; unit and E2E assert the review/receipt.

---

### Task 1: Contextual document interaction and mission progress

**Files:**
- Modify: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.tsx`
- Test: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx`

**Interfaces:** Consumes the current `documents`, recorded `routingDecision`, and rendered assessment `children`. Produces local-only visit/comparison/finding state and contextual excerpt action; does not change component props or decision data.

- [x] **Step 1: Add failing tests for initial progress, opened-document progress, comparison progress, and a shared contextual citation action.** Assert that citations retain literal quote and source, and that only the existing assessment fields are accepted.
- [x] **Step 2: Run** `npm test -- src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx` **and confirm the new behavior assertions fail against the current desk.**
- [x] **Step 3: Implement local milestone state and selectable excerpt surfaces.** Mouse/tap/Space focuses one excerpt; a single contextual button adds that excerpt to the tray. Use semantic controls and visible focus states. Derive milestones and next action from recorded interactions, not from answer correctness.
- [x] **Step 4: Run** `npm test -- src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx` **and confirm all tests pass.**

### Task 2: Comparison-first physical composition and mobile focus

**Files:**
- Modify: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.tsx`
- Modify: `src/features/mesa1/ui/experimentalNominaSearchDesk.css`
- Test: `src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx`

**Interfaces:** Uses Task 1 state and the existing three focus zones; no shared state or persistent interface is added.

- [x] **Step 1: Add failing assertions for a comparison-first desktop hierarchy, separate source/provenance labels, focusable document surfaces, and mobile focus controls with no fixed overlay.**
- [x] **Step 2: Run** `npm test -- src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx` **and confirm the layout/structure assertions fail.**
- [x] **Step 3: Build the desk as a mission strip above a broad two-document comparison surface, with the request dossier available as a reference object and the findings/decision tray as a side clipboard. Set readable maximum line lengths and document headings; make only the focused excerpt reveal the shared action. Preserve clear material-fictitious labels and existing pending-source wording. On mobile, keep Expediente/Comparación/Hallazgos focus controls in normal document flow; show one focused constancia at a time in a height-limited scroll surface and allow switching between documents. Add brief functional transitions for open, compare, add and register.**
- [x] **Step 4: Run** `npm test -- src/features/mesa1/ui/ExperimentalNominaSearchDesk.test.tsx src/features/mesa1/ui/SearchAssessmentTask.test.tsx` **and confirm pass.**

### Task 3: Browser journey, evidence and regression verification

**Files:**
- Modify: `tests/e2e/nomina-full-process-search.spec.ts`
- Create: `docs/audits/gate-8n-b-search-desk/README.md`
- Create: screenshots and test output only beneath `docs/audits/gate-8n-b-search-desk/`

**Interfaces:** Exercises the existing entry, Recepción, Turnado and Search decision path. The Search record remains `{ assessment, searchGapIds, requestedAction }`.

- [x] **Step 1: Add E2E assertions for the live progress sequence, mouse plus keyboard excerpt operation, both-document comparison, correcting/removing a temporary finding, final decision review and registered read-only record. Add corresponding touch flow and mobile overflow check. Make all screenshot names Gate 8N-B-specific and distinct by viewport/state.**
- [x] **Step 2: Run** `npm run test:e2e -- tests/e2e/nomina-full-process-search.spec.ts --workers=1 --output=docs/audits/gate-8n-b-search-desk/e2e-results` **and confirm the new interaction assertions execute against the Task 1/2 implementation. Unit TDD already verified the new behavior RED→GREEN; any E2E failure is an integration issue to debug.**
- [x] **Step 3: Complete browser-flow adjustments and capture initial, comparison, finding, review and registered states for desktop and mobile in the new folder.**
- [x] **Step 4: Run** `npm test`, `npm run typecheck`, `npm run build`, and the focused E2E set including `tests/e2e/mesa1-practice.spec.ts` and `tests/e2e/mesa1-evaluation.spec.ts`, with Playwright output isolated under the new Gate folder. Confirm the standard Practice and Evaluation regressions pass and no historic evidence paths changed.**
- [x] **Step 5: Write the README with exact commands/results, screenshot map, preserved-contract checks and `HUMAN_GAMEPLAY_APPROVAL=PENDING`.**

## Completion Check

Review the changed-file list and rendered desktop/mobile screenshots. Verify no changes to protected paths or earlier Gate evidence. Report technical verification separately from human gameplay approval.
