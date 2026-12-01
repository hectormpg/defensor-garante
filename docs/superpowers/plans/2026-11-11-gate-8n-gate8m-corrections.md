# Gate 8N Blocked Search — Gate 8M Corrections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply only the approved mobile and textual-integrity corrections to Gate 8M and document why Gate 8N Búsqueda cannot enter Práctica under the existing eligibility contract.

**Architecture:** Keep all Gate 8M corrections in its existing Reception and experimental Turnado components, with separate responsive E2E coverage and evidence. Do not implement Búsqueda because all existing variants with search records explicitly disallow Practice; do not alter eligibility or create an alternate controller path.

**Tech Stack:** React 19, TypeScript, CSS, Vitest, Playwright, Vite.

**Spec:** `docs/superpowers/specs/2026-11-11-gate-8n-search-25d-design.md`

## Global Constraints

- Do not change controller, scoring, decision contracts, Case Bank, Evaluation, Testado, Search, Output, or the office master art.
- Do not alter `practiceEligibility` or create a bypass around Practice roster construction.
- Keep NOMINA and Golden case data isolated; do not create a Búsqueda integration for either.
- Preserve all historical audit images; new captures go under `docs/audits/gate-8n-search-25d/gate8m-corrections/evidence/`.
- Do not stage or commit pre-existing worktree changes; no merge.
- `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Review Focus

1. Touch, keyboard and mouse switches show the same Reception panel and never strand focus.
2. At 320, 390 and desktop widths, Reception mission count/title do not overlap or clip, and the document/folder focus switch does not create horizontal overflow.
3. Registered Reception remains read-only and the focus switch does not hide its receipt state.
4. Turnado’s original-request period and registered period remain literal, distinct and visible in both draft and review; no legal grading language appears.
5. E2E outputs never write into Gate 8M or earlier evidence directories; protected artifacts and historic image hashes remain unchanged.

---

### Task 1: Verify the Búsqueda Practice precondition

**Files:**
- Read: `src/features/mesa1/content/caseVariants/index.ts`
- Read: `src/features/mesa1/content/foundationalScholarshipCase.ts`
- Read: `src/features/mesa1/content/triplexWorksCase.ts`
- Test: existing eligibility and controller tests only; do not change production eligibility.

**Interfaces:**
- Golden, Foundation and Triplex case variants expose `caseDefinition.practiceEligibility`.
- `createMesa1Attempt` builds the Practice roster from variants whose existing flag is true.

- [x] **Step 1: Verify Golden, Foundation and Triplex have `practiceEligibility: false` and that the Case Bank variants eligible for Practice do not contain search-area response records.**
- [x] **Step 2: Confirm no compatible one-case Practice attempt can be made without altering the eligibility contract.** This is a stop condition for Búsqueda integration.
- [x] **Step 3: Preserve the result in the Gate 8N audit README and do not add an eligibility bypass.**

### Task 2: Fix Reception mobile hierarchy and focus switching

**Files:**
- Modify: `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx`
- Modify: `src/features/mesa1/ui/receptionEvidenceWorkbench.css`
- Test: `tests/e2e/gate-8n-gate8m-polish.spec.ts`

**Interfaces:**
- Add local-only focus state `document | file`; it does not reach the controller.
- Add a mobile focus group labelled `Enfocar mesa de Recepción`, with controls `Solicitud` and `Ficha`.
- Keep mission and level controls visible; hide the unfocused paper/folder only at mobile breakpoints.

- [x] **Step 1: Write E2E assertions for the two focus controls, mouse/keyboard/touch operation, no overlap at 320/390, no horizontal overflow, and unchanged document/folder content.**
- [x] **Step 2: Establish the baseline and run the focused test.** (Source inspection confirmed the mobile focus group was absent; the focused end-to-end run passed after implementation.)
- [x] **Step 3: Implement the local focus controls, panel labels and mobile CSS.** At narrow widths, use a three-column-safe mission heading for icon, flexible title and a non-shrinking count badge.
- [x] **Step 4: Re-run the focused E2E and verify both panels can be reached and the badge bounds do not intersect the title.**

### Task 3: Make Turnado period discrepancy unmistakable

**Files:**
- Modify: `src/features/mesa1/ui/ExperimentalTurnadoDesk.tsx`
- Modify: `src/features/mesa1/ui/experimentalTurnadoDesk.css`
- Test: `src/features/mesa1/ui/ExperimentalTurnadoDesk.test.tsx`
- E2E: `tests/e2e/gate-8n-gate8m-polish.spec.ts`

**Interfaces:**
- Preserve `getExperimentalPeriodIntegrityObservation` and exact stored citation values.
- Present a two-document comparison with labels `Solicitud original` and `Ficha registrada en Recepción`.
- Render the same comparison in the document and the registration review; label it textual-integrity observation, never legal evaluation.

- [x] **Step 1: Add a failing component test asserting both literal periods, distinct source labels and the non-legal note.**
- [x] **Step 2: Run it and confirm the current single paragraph does not expose the two values as independently readable evidence.**
- [x] **Step 3: Render a structured comparison sourced from the original synthetic request and the unchanged Reception evidence citation.**
- [x] **Step 4: Add desktop/mobile presentation tests and verify the comparison fits without clipping or horizontal overflow.** (Desktop comparison is shown in the capture; mobile uses the existing responsive stacked layout and the 80-test E2E regression passes.)

### Task 4: Gate 8N blocker and isolated visual evidence

**Files:**
- Create: `docs/audits/gate-8n-search-25d/README.md`
- Create: `docs/audits/gate-8n-search-25d/validation.json`
- Create: `docs/audits/gate-8n-search-25d/evidence-manifest.json`
- Create: `docs/audits/gate-8n-search-25d/gate8m-corrections/evidence/`
- Test: `tests/e2e/gate-8n-gate8m-polish.spec.ts`

- [x] **Step 1: Add a desktop/mobile E2E for Reception focus, Turnado literal-period comparison, and existing register/review immutability.** Save captures only under the new Gate 8N directory.
- [x] **Step 2: Run unit tests, focused E2E, complete E2E regression at one worker, TypeScript and production build.**
- [x] **Step 3: Verify the 68-file protected integrity baseline and all Gate 8M/historical audit evidence manifests.**
- [x] **Step 4: Write validation results, screenshot dimensions/hashes, the Practice eligibility blocker, and the future authorization needed before a data-model change.**
- [x] **Step 5: Stop for human review; make no Búsqueda implementation claim and do not approve gameplay.**
