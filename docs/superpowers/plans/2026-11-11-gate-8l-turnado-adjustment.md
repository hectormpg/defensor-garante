# Gate 8L Turnado Adjustment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Improve area research cards and pre-registration document review inside the existing experimental Turnado desk.

**Architecture:** Keep all behavior in the opt-in experimental desk. Supply local fictional area research material because the current Case Bank variant only supplies labels. Derive readable copy and the integrity observation from the registered Reception citations and the existing synthetic source request; extend the shared review dialog only with an optional content slot.

**Tech Stack:** React, TypeScript, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-11-gate-8l-turnado-adjustment-design.md`

## Global Constraints

- Do not alter the standard Turnado route or Evaluation.
- Preserve the controller decision payload as exactly `{ selectedAreaIds }`.
- Preserve Reception quotes and registered history without mutation or automatic correction.
- Mark auxiliary area details as fictional and make no real competence claims.
- Do not change Case Bank, scoring, legal rules, office 3D/art, Búsqueda, or Salida.
- Keep `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Review Focus

- Every area is consultable before its assignment button appears; tests check each local brief and its fictional label.
- Missing or altered period citations do not get silently replaced; tests compare source phrase, draft, review and registered document.
- The review remains editable and its controller payload does not grow; component tests assert the exact payload key, while E2E exercises edit-after-review and verifies the final registered areas.
- The mobile review fits the viewport and can be operated; Playwright captures a 390px state.
- A returned office capture uses the existing 3D canvas, while office source/art paths stay untouched.

---

### Task 1: Experimental area research cards

**Files:**
- Modify: `src/features/mesa1/ui/ExperimentalTurnadoDesk.tsx`
- Modify: `src/features/mesa1/ui/experimentalTurnadoDesk.css`
- Test: `src/features/mesa1/ui/ExperimentalTurnadoDesk.test.tsx`
- Test: `tests/e2e/gate-8l-experimental-turnado.spec.ts`

**Interfaces:**
- Consumes existing `variant.options.areas` labels and identifiers.
- Produces an experimental-only dossier lookup with fictional document examples and contextual relevance, with no correctness/competence field.

- [x] Test closed dossier hides assignment action; opening it reveals the fictional label, examples and relevance for all three areas without a recommendation.
- [x] Implement equal-level, experimental-only area cards; leave Case Bank unchanged.
- [x] Run component and focused E2E tests.

### Task 2: Natural document and complete review

**Files:**
- Modify: `src/features/mesa1/ui/ExperimentalTurnadoDesk.tsx`
- Modify: `src/features/mesa1/ui/experimentalTurnadoDesk.css`
- Modify: `src/features/documents/DecisionReviewDialog.tsx` (optional children slot only)
- Modify: `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx` (export existing practice source text only)
- Test: `src/features/mesa1/ui/ExperimentalTurnadoDesk.test.tsx`
- Test: `tests/e2e/gate-8l-experimental-turnado.spec.ts`

**Interfaces:**
- Consumes registered `ReceptionEvidenceItem[]` and the existing synthetic request source.
- Produces natural brief instruction, a non-legal integrity note on a mismatched period, and a review view containing the exact document, destinations, source quotes and provenance.

- [x] Assert natural phrasing is derived from quotes, an imprecise period stays unchanged, and the observation compares it with the source without legal scoring.
- [x] Extend the review dialog with optional document content; support edit and confirm.
- [x] Assert full review, registered document and exact controller payload.
- [x] Run component and focused E2E tests.

### Task 3: Responsive and office evidence, regressions

**Files:**
- Modify: `tests/e2e/gate-8l-experimental-turnado.spec.ts`
- Create: `docs/audits/gate-8l-turnado-adjustment/evidence/`
- Create: `docs/audits/gate-8l-turnado-adjustment/README.md`
- Create: `docs/audits/gate-8l-turnado-adjustment/validation.json`
- Create: `docs/audits/gate-8l-turnado-adjustment/evidence-manifest.json`

- [x] Capture 390px review and an office return with a visible real 3D canvas.
- [x] Run focused experimental, standard Turnado and Evaluation E2E; run unit, typecheck and build.
- [x] Verify the broad 107 artifact inventory and the 132 historical screenshot inventory separately; report what hash baselines are available.
- [x] Record technical results, keep human gameplay approval pending, and stop before Búsqueda/Salida.
