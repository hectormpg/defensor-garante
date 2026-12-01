# Gate 8L Turnado Experimental Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add a separate experimental Turnado desk that uses registered Reception citations to prepare and record the existing area assignment without changing controller decisions.

**Architecture:** Add a self-contained experimental desk and route only the first-mission experimental Practice path to it. Reuse the current variant's area options and the existing routing decision submission callback; derive the descriptive instruction from immutable Reception evidence and keep it out of the controller payload.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-11-gate-8l-turnado-design.md`

## Global Constraints

- Isolate the new experience to the experimental Reception Practice route.
- Keep Turnado's current implementation intact for other cases and Evaluation.
- Send only `{ selectedAreaIds }` through the existing controller route decision.
- Use only the player's Reception quotes and provenance, existing Case Bank area options, and existing registered decision data.
- Preserve an incorrect registered Reception identification as-is; never repair or edit a registered record.
- Do not change scoring, domain/controller contracts, Case Bank, legal rules, Evaluation, history, Testado, office 3D/art, Search, or Output.
- Mark synthetic training documents clearly and do not imply real delivery or invent institutional identifiers.

## Review Focus

- Incorrect or missing Reception fields must not be silently substituted; a component test will assert verbatim evidence in the generated instruction and record.
- Area options must come from the active variant; an integration test will assert the rendered options and controller payload.
- Removing and re-adding an area must update the preview before registration; E2E will exercise this correction.
- The registered document must be immutable and match the submitted controller areas; E2E will inspect the read-only state.
- Experimental routing must not leak into standard Practice or Evaluation; existing routing E2E regressions and mode guards will be checked.

---

### Task 1: Experimental Turnado document desk

**Files:**
- Create: `src/features/mesa1/ui/ExperimentalTurnadoDesk.tsx`
- Create: `src/features/mesa1/ui/experimentalTurnadoDesk.css`
- Test: `src/features/mesa1/ui/ExperimentalTurnadoDesk.test.tsx`
- Modify: `src/features/mesa1/ui/RoutingTask.tsx` to add an opt-in experimental branch that retains its current decision construction and review behavior.
- Modify: `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx` to export the existing pending-source labels as shared data, with no change to the workbench interaction.
- Reuse: `src/features/mesa1/content/caseVariants/structuredOptions.ts`, `src/features/mesa1/ui/DecisionReviewDialog` and existing document styles as appropriate.

**Interfaces:**
- Consumes: `Mesa1CaseVariant`, the registered Reception `Mesa1Decision`, `readonly ReceptionEvidenceItem[]`, `RoutingDraft`, and the existing callbacks.
- Produces: An experimental desk whose only submission callback value is `selectedAreaIds`; a document preview generated from the passed Reception evidence and the selected areas.

- [x] **Step 1: Write failing component tests** asserting that the received object's quote, period quote, modality quote, provenance, existing pending-source labels, selected-area labels, and synthetic status appear in the document; assert a mistaken period is preserved verbatim.
- [x] **Step 2: Run `npm test -- --run src/features/mesa1/ui/ExperimentalTurnadoDesk.test.tsx`** and confirm failures because the component is absent.
- [x] **Step 3: Implement the isolated desk** with an expediente view, Case Bank directory, editable assignment tray, derived descriptive document preview, review dialog, and registered read-only document state. Add its opt-in branch to `RoutingTask`, retaining that component's existing controller decision construction and summary dialog.
- [x] **Step 4: Add a rerender test** showing that changing only the Reception period citation changes the instruction/document quote without adding any property to the submitted routing payload.
- [x] **Step 5: Run the focused component test** and confirm PASS.

### Task 2: Experimental route integration

**Files:**
- Modify: `src/features/mesa1/ui/Mesa1Experience.tsx`
- Test: `tests/e2e/gate-8l-experimental-turnado.spec.ts`
- Regression: `tests/e2e/routing-desk.spec.ts`, `tests/e2e/routing-polish.spec.ts`

**Interfaces:**
- Consumes: `ExperimentalTurnadoDesk` from Task 1.
- Produces: A route token retained when opening Turnado from experimental Recepción; this route renders the new desk only in that experimental Practice flow. The standard `RoutingTask` and Evaluation path remain selected everywhere else.

- [x] **Step 1: Write failing E2E coverage** that completes experimental Reception with an intentionally wrong period quote, enters Turnado, confirms the same quote/provenance and existing pending questions, examines the existing area directory, changes an assignment and sees the preview update, then registers and verifies read-only record state and office progression.
- [x] **Step 2: Run `npm run test:e2e -- --grep 'experimental Turnado' --workers=1`** and confirm it fails at the current route.
- [x] **Step 3: Add the experimental route flag and branch**; keep the flag through registration/feedback/return and clear it on a new attempt. Keep controller submission unchanged.
- [x] **Step 4: Add a focused controller-parity assertion** that the routing decision contains exactly `selectedAreaIds` and the chosen current variant area IDs.
- [x] **Step 5: Run focused experimental and existing routing E2E tests** and confirm PASS.

### Task 3: Browser evidence and regression closeout

**Files:**
- Create: `docs/audits/gate-8l-turnado/evidence/`
- Create: `docs/audits/gate-8l-turnado/README.md`
- Create: `docs/audits/gate-8l-turnado/validation.json`
- Create: `docs/audits/gate-8l-turnado/evidence-manifest.json`

- [x] **Step 1: Capture the six requested states** from real Playwright browser execution: Reception handoff, directory consultation, draft construction, pre-registration review, registered document, office return.
- [x] **Step 2: Run the requested verification commands:** `npm test`, `npm run test:e2e -- --workers=1`, `npm run typecheck`, and `npm run build`.
- [x] **Step 3: Verify preservation** of the preexisting protected-capture inventory and compare tracked controller, scoring, case, Evaluation, Testado, and office-art files against the pre-task baseline.
- [x] **Step 4: Record truthful gate results** for technical validation, continuity, document creation, evidence causality, controller parity, office integrity, and set `HUMAN_GAMEPLAY_APPROVAL=PENDING`; make no approval claim.
