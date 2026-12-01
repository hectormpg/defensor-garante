# Gate 8L Evolution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Evolve the existing Reception experiment into contextual document analysis with guided Familiarization and unguided Practice inside one scene.

**Architecture:** Keep state local to the experimental workbench and preserve the existing evidence/decision controller contract. Present the complete synthetic request in a read-only selectable text surface; a contextual tool associates the exact quote and source with one analysis field, replacing earlier evidence when corrected.

**Tech Stack:** React 19, TypeScript, Vite, Playwright, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-11-gate-8l-evolution-design.md`

## Global Constraints

- Keep the existing Reception workbench and introductory route as the reference; do not redesign the application.
- Do not change office 3D/master art, domain engine, controller contracts, validated cases, scoring, or Evaluation.
- Do not implement Turnado or Search on the new mechanic.
- Label every new request fact as fictional; present legal/source-dependent questions as pending.
- Human gameplay approval remains `PENDING`.

## Review Focus

- Replacing one field must not duplicate or discard the other evidence items; E2E covers replacement and retained provenance.
- Selecting text outside the source document must not be attachable; E2E asserts the contextual tool stays disabled without a source selection.
- Moving between levels must clear mismatched evidence and switch the document; E2E exercises both levels.
- Pending-source labels must remain separate from human-selected decisions after registration; E2E asserts both.
- Keyboard/touch text selection must flow through the same association action; E2E covers keyboard selection and touch selection.

---

### Task 1: Contextual selection and two levels

**Files:**
- Modify: `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx`
- Modify: `src/features/mesa1/ui/receptionEvidenceWorkbench.css`
- Modify: `tests/e2e/gate-8l-document-workbench.spec.ts`

**Interfaces:**
- Consumes: existing `ReceptionEvidenceItem` local callback and `children` decision form.
- Produces: level selector (`Familiarización` / `Práctica`), selectable synthetic request, field-target selector, exact-quote assignment/replacement with a synthetic payroll request compatible with existing controller options, and progressive hints only for Familiarization.

- [x] Write E2E assertions for two modes, no answer markup, selection assignment, and correction with retained source quotes.
- [x] Run the focused E2E test and confirm it fails because the current scene has fixed clickable answers.
- [x] Implement the two synthetic request texts and contextual association control in the existing workbench.
- [x] Run the focused E2E tests and verify both modes, keyboard/touch selection, and correction pass.

### Task 2: Evidence meaning and faithful record

**Files:**
- Modify: `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx`
- Modify: `src/features/mesa1/ui/receptionEvidenceWorkbench.css`
- Modify: `tests/e2e/gate-8l-document-workbench.spec.ts`

**Interfaces:**
- Consumes: Task 1 `ReceptionEvidenceItem` with field id, exact quote and source provenance.
- Produces: preparation summary and registered record rendered from the same evidence array; existing decision children and controller submission remain unchanged.

- [x] Add assertions that changing a quote updates the prepared evidence and registered record, while decision values remain the selected values and source-dependent questions remain pending.
- [x] Run focused E2E and confirm the old presentation omits these requested behaviors.
- [x] Render provenance and evidence in both preparation and final record without adding legal determinations.
- [x] Run focused E2E, unit tests, typecheck, and build; cover immutable source editing attempts, no hint in Practice, and level/evidence survival across office navigation.

### Task 3: Evidence package and regression

**Files:**
- Modify: `tests/e2e/gate-8l-document-workbench.spec.ts`
- Create: `docs/audits/gate-8l-evolution/README.md`
- Create: `docs/audits/gate-8l-evolution/validation.json`
- Create: `docs/audits/gate-8l-evolution/evidence/` screenshots

**Interfaces:**
- Consumes: completed experimental scene and app test commands.
- Produces: four browser captures, technical validation, and explicitly pending human gameplay approval.

- [x] Route new screenshots to the evolution-only evidence directory.
- [x] Run full E2E, unit, typecheck, build, and scoped diff check; verify original Gate 8L captures are unchanged.
- [x] Record observed command results and screenshot hashes; mark gameplay approval pending.
