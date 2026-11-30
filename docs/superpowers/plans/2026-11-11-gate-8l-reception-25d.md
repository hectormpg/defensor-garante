# Gate 8L Reception 2.5D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the existing experimental Reception a playable, accessible 2.5D desk presentation while preserving the working document mechanic.

**Architecture:** Keep the opt-in `ReceptionEvidenceWorkbench` as the product boundary. Use React semantic structure and scoped CSS depth; derive a live mission panel from current evidence/decision/registration state. Keep the standard `ReceptionDocumentDesk`, controller and office untouched.

**Tech Stack:** React, TypeScript, CSS, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-11-gate-8l-reception-25d-design.md`

## Global Constraints

- Modify only the experimental Reception presentation and its focused E2E/audit evidence.
- Do not alter controller, contracts, scoring, Case Bank, knowledge bundles, Evaluation or approved 3D office art.
- Keep real text selection, controls and player decisions; no image-backed UI or automatic decisions.
- Keep Familiarization/Practice distinctions, keyboard/touch support and reduced-motion handling.
- Preserve existing route behavior and historical screenshot files; new captures use a new audit folder.
- Do not commit any files from the pre-existing dirty worktree.
- Do not set `HUMAN_GAMEPLAY_APPROVAL=PASS`.

## Review Focus

- Initial action is understandable and stateful: E2E asserts mission purpose/next action before interaction and after linking/registering.
- Evidence and citations remain player-authored: existing mouse, keyboard and touch E2E remain green; new E2E checks the folder changes after linking.
- Narrow viewport layout does not overflow and keeps mission and primary action usable: E2E checks at 390px.
- Standard and Evaluation routes stay intact: full E2E suite remains green.
- Reduced motion keeps the same affordances: visual transition rules are disabled under the media query and existing reduced-motion tests remain green.

---

### Task 1: Mission and semantic desk structure

**Files:** Modify `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx`; test `tests/e2e/gate-8l-document-workbench.spec.ts`.

- [x] Add failing E2E assertions for mission labels, dynamic next action, and progress count.
- [x] Run focused test to observe the expected missing-mission failure.
- [x] Add semantic mission panel and progress derived from actual state; do not add decision state.
- [x] Verify the focused E2E passes.

### Task 2: Layered desk, physical document and folder styling

**Files:** Modify `src/features/mesa1/ui/receptionEvidenceWorkbench.css`, and only if needed the experimental component markup; test the same E2E.

- [x] Add failing E2E checks for desk surface, document/folder roles, and sourced evidence becoming visually filed.
- [x] Observe expected failure, implement scoped CSS depth, focus/hover/active states and reduced-motion overrides.
- [x] Verify desktop screenshots and existing interaction checks pass.

### Task 3: Mobile layout, registration feedback and evidence

**Files:** Modify `src/features/mesa1/ui/ReceptionEvidenceWorkbench.tsx`, CSS, `tests/e2e/gate-8l-document-workbench.spec.ts`; create `docs/audits/gate-8l-reception-25d/README.md`, `validation.json`, `evidence-manifest.json` and captures.

- [x] Add failing 390px E2E checks for mission visibility, no horizontal overflow, touch-sized actions and registered feedback.
- [x] Observe failure, implement responsive layout and registered stamp/state transitions.
- [x] Move this Reception E2E's screenshot target to the new audit folder, leaving historical captures untouched.
- [x] Run all prior workbench keyboard/touch/Familiarization/Practice E2Es plus the full standard/Evaluation E2Es, unit suite, typecheck and build.
- [x] Capture desktop and mobile screens; record hashes and explicitly leave human approval pending.
