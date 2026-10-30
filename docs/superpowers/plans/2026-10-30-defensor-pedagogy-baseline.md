# Plan: Defensor Garante pedagogy baseline

> **For implementation:** execute tasks in order with the test-driven-development workflow. This plan is design only; no production implementation is authorized by this document.

**Goal:** Keep the current Golden as an introductory game-loop case, add a separately authored Foundational evaluation case based on the synthetic multi-area support-program family, and replace the visible Foundation harness with a restrained product entry without changing the office loop or scoring thresholds.

**Architecture:** Add an explicit case-purpose metadata contract distinct from mode, difficulty, eligibility, scoring, and accreditation. Keep each case and its frozen Knowledge Bundle as canonical, versioned content. Generalize the current Golden-specific evaluation-case resolver into a registry/composition that pairs each eligible CaseVariant with its matching bundle; do not merge case catalogs across incompatible bundles. Add only a typed case-level decision-set evaluation capability needed to assess cross-stage consistency between Search and Response. Preserve the existing Attempt/checkpoint, decision, scoring, and result-record contracts wherever possible.

**Tech stack:** React, TypeScript, Vite, existing Mesa 1 domain/application/evaluator, Case Bank and Knowledge Bundle, Vitest, Playwright. No new dependency, engine, backend, or 3D work.

## Design references

- `docs/specs/2026-10-30-defensor-pedagogy-case-progression-v1.md`
- `docs/specs/2026-10-30-defensor-product-entry-v1.md`
- `docs/decisions/0007-introductory-and-evaluative-case-roles.md`
- Existing Game Architecture v1, Mesa 1 design, Golden source review, and Knowledge Bundle contracts.

## Task 1 — Add case-purpose metadata and taxonomy

**Scope:** Add `CasePurpose = INTRODUCTORY | FOUNDATIONAL | APPLIED | INTEGRATED` as curricular metadata. Keep it separate from `Mesa1Difficulty`, `CaseDefinition.difficulty`, `mode`, content/evaluation eligibility, severity, scoring, and accreditation. Mark the existing Golden `INTRODUCTORY`; mark the new authored case `FOUNDATIONAL`. Leave the nine legacy Practice variants unclassified until their pedagogy is reviewed rather than inferring purpose from their difficulty number.

**Likely files:** `src/features/mesa1/content/caseVariants/types.ts`, case variant references/roster types, Golden content/mapper, Case Bank registry and their unit tests.

**Tests:** Assert the Golden purpose is Introductory; the new case purpose is Foundational; mode and purpose are independent; existing Practice variants remain Practice-only and are not mass-classified; evaluation eligibility still requires its existing explicit gate and bundle contract.

**Acceptance:** No scoring, accreditation, thresholds, or existing case decisions change. Case fingerprints/versioning are updated only for the intended metadata/content version changes, and historical records keep their original snapshots.

## Task 2 — Replace the visible Foundation entry while retaining its harness

**Scope:** Make the normal production root a simple product entry whose primary action enters Mesa 1. Keep the Foundation fixture available only as a development/test harness, preferably at a stable DEV-only path such as `/__dev/foundation`; production must render the safe product entry for that path. Do not add a modules dashboard. Preserve Mesa 1’s existing Practice and Evaluation flows.

**Likely files:** `src/app/App.tsx`, `src/main.tsx` only if path dispatch belongs there, Foundation integration tests, `tests/e2e/foundation.spec.ts`, Mesa 1 entry E2E tests, and app-level styles.

**Tests:** Production/root does not render the Foundation `ALLOW`/`DENY` fixture or its save/restore controls; the DEV harness remains testable; the root action reaches Mesa 1; Practice and eligible Evaluation entry remain reachable; no second Attempt is created merely by entering the product.

**Acceptance:** No new router dependency. The normal entry is editorial and focused on entering the experience, not metrics, tables, admin controls, or generic module cards.

## Task 3 — Author `BECA_APOYO_FOUNDATIONAL_V1` from one canonical case source

**Scope:** Implement the case from the approved design spec as a new synthetic CaseVariant. Do not promote or mutate `BECA_SOLICITUD_MULTIAREA_V1`; do not copy its expected decisions. Keep one canonical content source for request, facts, stage catalogs, evidence, expected semantic IDs, and version. IDs are stable; labels and visible order are presentation only. Preserve the Office → Task → Decision → Office loop.

**Likely files:** New canonical content under `src/features/mesa1/content/`, CaseVariant mapper/registry, case content tests, and case fingerprint fixtures only where required.

**Tests:** All facts, actors, work units, repositories, periods, and outcomes are synthetic and explicitly supported by the case source; each expected ID exists in its stage catalog; cross-stage stage catalogs do not leak IDs; seed affects visual order only; labels/order do not change semantics; every expected response is supported by shown evidence and the approved bundle; no testado, classification, Committee, appeal, or Mesa 2 decision is introduced.

**Acceptance:** Case remains blocked from Evaluation until its own bundle and eligibility pass. The nine original variants remain Practice-only.

## Task 4 — Add a case-specific frozen Knowledge Bundle and validated rules

**Scope:** Create a minimal versioned bundle for the Foundational case. Reuse only current references in the 2026 state transparency law after validating each proposition against the canonical source. Do not use the DRH institutional-process source for this case and do not treat institutional process documents as transparency law. Author and test case-specific rules for request comprehension, competence, public availability, custodial routing, search quality, and next action; do not approve rules solely because a reference exists.

**Likely files:** New Foundational bundle/rules under `src/features/mesa1/content/`, shared bundle registry/resolver, Knowledge Bundle validation and eligibility services, traceability tests, and source review only if implementation changes its factual conclusion.

**Tests:** Expected decisions trace to an approved Rule, a CURRENT LegalReference, and an IN_FORCE normative Source. No Rule is approved without a specific test and inclusion in the frozen bundle. The new case is eligible only with its matching frozen bundle; Golden continues to resolve against its original bundle/version; the nine Practice variants remain ineligible for Evaluation.

**Acceptance:** Evaluation selection is composed from eligible `{ caseVariant, knowledgeBundle }` pairs via the registry/eligibility service. Do not maintain a parallel UI allowlist or pass a mixed catalog under a mismatched bundle. Restore continues to resolve the exact case and bundle versions/fingerprints stored in its checkpoint; historical Golden attempts retain their original bundle snapshot.

## Task 5 — Add cross-stage evaluation and prove diagnostic scoring without changing policy

**Scope:** Extend the evaluator minimally to assess a typed decision set for one Attempt, so Response can be evaluated in relation to submitted Search decisions and evidence. Prefer a small explicit case-level evaluator/condition over a generic cross-stage rule DSL. Integrate its findings into existing result/scoring structures without changing the 85 global threshold, 75 critical floor, severity weights, or accreditation policy. Do not assign formal accreditation to the introductory Golden or claim that one Foundational case alone accredits professional competence.

**Likely files:** `src/features/mesa1/application/` or the existing evaluation engine, rule/condition and result types, scoring aggregation, accreditation policy only for characterization—not threshold changes—and unit/integration tests.

**Tests:** Correct Foundational path and diagnostic wrong paths yield distinct, explainable findings and scores; omitting a relevant custodian, accepting insufficient search, and closing while a material gap remains are distinguishable errors; one underlying error is not penalized twice just because it affects a later stage; no expected answer is exposed before finalization; the Golden correct and wrong-path behavior remains unchanged. Verify the current accreditation policy’s configured competencies explicitly and report limits rather than inventing competency metrics.

**Acceptance:** A Foundational result is formative evidence of application. Accreditation continues to be determined only by the existing approved policy and eligible assessment scope; this task does not broaden that scope or change thresholds.

## Task 6 — Integrate purpose-aware case entry and preserve the shared game loop

**Scope:** Present Golden as familiarization/Introductory, existing variants as guided Practice, and eligible Foundational cases as professional Evaluation. Keep `purpose` (curricular role) distinct from `mode` (Practice/Evaluation disclosure and lifecycle). Evaluation cases must come from the eligible case/bundle registry. Do not create a Golden-only or Foundational-only interaction flow.

**Likely files:** Mesa 1 experience/entry selector, evaluation application service and bundle registry, task props only if required to carry stage context, accessibility/component tests.

**Tests:** Introductory copy does not say “easy” or promise professional accreditation; no Evaluation case appears before eligibility; starting a case selects its canonical bundle and creates the standard Attempt; Practice hints/feedback remain available only under the existing mode behavior; Evaluation never exposes hints or corrective feedback early; OFFICE → task → structured decision → submit → OFFICE works for all stages and review is read-only after completion.

**Acceptance:** No parallel progression state in React. The controller/application remains the source of stage availability, lock state, seed, selected case, and submitted decisions.

## Task 7 — Prove the Foundational longitudinal flow in Playwright

**Scope:** Add an E2E using the real product entry and UI. Exercise the new Foundational evaluation through Reception, Routing, Search, Response, finalization, feedback, and read-only review. Keep/extend the Golden E2E as a regression; do not replace it with a controller-bypass test.

**Likely files:** `tests/e2e/mesa1-*`, narrowly scoped accessible selectors/test IDs where roles/names are insufficient, Playwright configuration only if existing app boot needs its normal harness.

**Tests:** The E2E enters from the production root, sees the Introductory and professional purposes correctly, starts only an eligible case, verifies each stage and no early feedback, verifies at least one incorrect path produces a different final result in domain tests, reloads after a submitted stage, finalizes, reloads completed review, and cannot mutate submitted decisions. Existing Practice, Foundation DEV harness, Golden E2E, WebGL and 2D fallback coverage remain green as applicable.

**Acceptance:** E2E exercises the public interaction path; it does not seed internal controller state to skip decisions. Manual acceptance covers both familiarization and Foundational Evaluation.

## Verification for implementation phase

After each task run its focused Vitest tests and typecheck where practical. Before declaring the implementation phase complete, run:

```bash
npm test
npm run typecheck
npm run build
npm run test:e2e
git diff --check
```

Review that Golden remains Introductory, legacy Practice variants were not promoted, only the new approved Foundational case enters professional Evaluation, result history remains versioned, and no 3D/Triplex work was included.

## Out of scope

No implementation in this design gate; no scoring threshold redesign; no formal accreditation-policy changes; no dynamic case generation; no 3D, Triplex, Theatre.js, audio, Mesa 2, testado, classification, Committee, backend, or engine migration.
