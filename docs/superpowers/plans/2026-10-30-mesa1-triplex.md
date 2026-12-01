# Mesa 1 Triplex Recovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Implement the approved Triplex recovery subdecision inside Search, reveal the authored agreement only after the correct recovery action, and score the full evidence-to-response path without changing Golden or Foundational behavior.

**Architecture:** Add recovery as a second immutable semantic decision in the existing Search stage, capability-gated by frozen content. Derive substate and conditional-document visibility from the submitted decision sequence. Extend evaluator semantics only if focused tests prove v2 cannot score/deduplicate the recovery causal chain.

**Tech Stack:** React, TypeScript, Vitest, Playwright, existing Mesa1 Attempt/controller, KnowledgeBundle and local persistence.

**Spec:** `docs/specs/2026-10-30-mesa1-triplex-recovery-design.md` and approved Triplex case content in the preceding user brief.

## Global Constraints

- No fifth stage; Recovery is an immutable subdecision inside Search.
- Golden and Foundational observable behavior remains unchanged.
- Never branch on `caseId`, labels, visual option order or `CasePurpose` for recovery behavior.
- Correct conditional evidence is revealed only after the correct submitted recovery ID.
- Keep evaluator v2 unless tests demonstrate missing capability; if scoring semantics change, version the evaluator and preserve historical awarded results.
- Freeze Triplex case and bundle content/version/fingerprints; seed remains reproducible.

## Review Focus

- Duplicate/out-of-order assessment or recovery must fail closed.
- Partial/wrong recovery must not reveal the agreement or become a successful search.
- Restore must derive exactly the same Search substate and evidence visibility.
- Response cannot unlock before Search recovery is resolved/submitted.
- Cross-stage causal grouping must suppress only explicitly related findings, never all findings in a competency.

---

### Task 1: Model Search recovery decisions

**Files:** Modify `src/features/mesa1/application/Mesa1Controller.ts`; test `src/features/mesa1/application/Mesa1Controller.test.ts` (or the existing controller test file discovered by `rg --files src/features/mesa1/application`). Modify `src/features/mesa1/application/mesa1EvaluationProgress.ts`; test `src/features/mesa1/application/mesa1EvaluationProgress.test.ts`.

**Interfaces:** Keep Search as `ARCHIVE` / `SEARCH`; introduce a typed recovery decision-point ID and a derived Search-state projection. Initial Search remains `mesa1-search-assessment`; recovery is `mesa1-search-recovery`.

- [x] RED: assert insufficient assessment unlocks Recovery but not Response; sufficient assessment completes Search without Recovery; Recovery before assessment, after sufficient assessment, duplicate assessment and duplicate Recovery are rejected; initial decision remains unchanged.
- [x] Run focal Vitest; expected failure is existing one-decision-per-stage order validation and progress projection.
- [x] Implement the smallest capability-gated ordered-decision contract; non-recovery cases continue using the present four-decision sequence.
- [x] GREEN: rerun controller/progress tests and existing Golden/Foundational flow tests.
- [x] Commit: `feat(mesa1): model search recovery subdecision` (`0950e0f`).

### Task 2: Persist and restore Search substate

**Files:** Modify `src/features/mesa1/application/Mesa1Controller.ts`; test `src/features/mesa1/application/Mesa1Controller.test.ts`; test `src/features/mesa1/application/Mesa1AttemptPersistence.test.ts`; use existing `src/features/mesa1/application/Mesa1AttemptPersistence.ts`.

**Interfaces:** Derive `ASSESSMENT_OPEN`, `RECOVERY_REQUIRED`, `SEARCH_COMPLETE`, `RECOVERY_RESOLVED` and `RECOVERY_UNRESOLVED` from canonical submitted decisions/capability; persist no duplicate derived state. Keep schema 1 for legacy cases without Recovery; use schema 2 for Recovery-enabled content, and reject schema/capability mismatches.

- [x] RED: round-trip before assessment, after insufficient assessment, after wrong/partial Recovery, after correct Recovery, and in Response; assert assessment cannot be changed or duplicated (canonical Triplex round-trip coverage completed in Task 7; Task 2 introduced the schema and restore contract).
- [x] Run focal persistence tests; expected failure was checkpoint validator's fixed four-decision count/next-stage-by-count logic.
- [x] Implement capability-specific checkpoint schema versioning and fail-closed ordered validation; continue restoring valid schema-1 checkpoints for cases without Recovery.
- [x] GREEN: verify each restore substate, seed/fingerprints and immutability; malformed duplicate/out-of-order checkpoints reject.
- [x] Commit: `feat(mesa1): persist search recovery state` (`bd4732b`).

### Task 3: Add frozen content capability and conditional evidence schema

**Files:** Modify `src/features/mesa1/content/caseVariants/types.ts`, `src/features/mesa1/content/caseVariants/structuredOptions.ts` only if a typed recovery option catalog belongs there, and `src/features/mesa1/content/evaluationBundles.ts`; test the new Triplex content/bundle files created in Task 4 plus `src/features/mesa1/content/goldenEligibility.test.ts`.

**Interfaces:** Declare recovery capability and authored conditional-document reveal condition as stable option IDs. Golden/Foundational omit the capability and all current behavior remains default.

- [x] RED: assert ordinary cases do not gain Recovery, Triplex capability requires a Recovery catalog and valid conditional-document target, and changing labels/order does not affect reveal semantics.
- [x] Run focal domain/content tests; expected failure is the missing capability/conditional-content contract.
- [x] Implement minimal typed frozen metadata and include it in case/bundle fingerprint canonical data as appropriate; do not add case-ID branches.
- [x] GREEN: validate correct, missing, unknown and mismatched reveal IDs.
- [x] Commit: `feat(cases): declare search recovery capability` (`c6bc0bf`).

### Task 4: Build Triplex canonical case and bundle

**Files:** Create `src/features/mesa1/content/triplexWorksCase.ts`, `src/features/mesa1/content/triplexWorksKnowledgeBundle.ts`; modify `src/features/mesa1/content/caseVariants/index.ts`, `src/features/mesa1/content/evaluationBundles.ts`; test in `src/features/mesa1/content/triplexWorksCase.test.ts` and `src/features/mesa1/content/triplexWorksKnowledgeBundle.test.ts`.

**Interfaces:** Case ID `mesa1-triplex-obra-valle-encino`; display name `Rehabilitación del Centro Comunitario Valle del Encino`; purpose `TRIPLEX`; bundle `mesa1-triplex-obra-valle-encino` version `1.2.0`; synthetic content and deterministic seeded option order.

- [x] RED: assert catalog resolution, purpose, options, three initial custodians, plausible distractors, five initial documents, hidden conditional agreement, expected first assessment and recovery/response decisions; assert no real entities and no Golden/Foundational content mutation.
- [x] Run focal content/eligibility tests; expected failure is unregistered case and absent frozen bundle/content.
- [x] Implement one canonical authored content source and mapper; add only normative Rules/References actually required and validated.
- [x] GREEN: test freeze/fingerprint, traceability, deterministic catalog output, readiness blocker and correct path values from the approved case brief.
- [x] Commit: `feat(mesa1): add triplex works case and bundle` (`4968659`).

### Task 5: Reveal conditional evidence in Search UI

**Files:** Modify `src/features/mesa1/ui/SearchAssessmentTask.tsx`, `src/features/mesa1/ui/Mesa1Experience.tsx`; test `src/features/mesa1/ui/SearchAssessmentTask.test.tsx` and the existing experience integration tests.

**Interfaces:** Submit initial assessment once; if insufficient and capability enabled, show a Recovery decision group; submit recovery once; render conditional documents only when canonical submitted recovery ID matches the authored reveal condition. All controls use accessible buttons and semantic IDs.

- [x] RED: UI tests assert no agreement before assessment/recovery, correct recovery reveals it, wrong/partial recovery does not, and assessment controls remain read-only after submission.
- [x] Run focal UI tests; expected failure was early Triplex evidence exposure in Reception/Routing and the missing Recovery interaction/conditional reveal.
- [x] Implement recovery inside existing Search task; preserve ordinary Search screen behavior and avoid adding a stage.
- [x] GREEN: verify Golden/Foundational controls remain unchanged and Recovery state projects from controller-submitted decisions.
- [x] Commit: `feat(mesa1): add in-search recovery interaction` (`e225154`).

### Task 6: Prove evaluator-v2 capability or extend evaluator

**Files:** Test first in `src/features/mesa1/application/crossStageEvaluation.test.ts`, `src/engine/cross-stage-evaluation.test.ts` (confirm actual path), and evaluator/session tests; modify `src/engine/cross-stage-evaluation.ts`, `src/engine/evaluate-session.ts`, and `src/features/mesa1/application/goldenEvaluationResult.ts` only if RED proves v2 insufficient.

**Interfaces:** Keep raw/effective findings, causal resolution IDs and one effective penalty for one authored causal group; independently score wrong Recovery and independent Search/Response errors.

- [x] RED: matrix tests cover correct path, insufficient assessment followed by a premature close, incorrect Recovery followed by close, safe continuation after error, independent errors, and explicit v2 behavior.
- [x] Run focused evaluator tests. v2 failed the causal cases as expected: it returned only the Search/Recovery primary finding and no downstream Response finding or causal resolution.
- [x] Extend the authored causal relation minimally for Recovery predicates and safe continuation; evaluator-v3 derives a downstream consequence while the default v2 path remains unchanged.
- [x] GREEN: assert raw/effective findings, causal relation IDs, one effective penalty per causal chain, v2 Foundational behavior and Golden v2 awarded results.
- [x] Commit: `feat(evaluation): score triplex recovery causality` (`576ac40`).

**Versioning ruling:** adding causal relationships creates frozen bundle successor `1.3.0`; historical `1.2.0` remains registered without Evaluation eligibility. Hiding financial evidence before Search changes the authored case facts/documents, so the case version is now `1.1.0`.

### Task 7: Integrate Triplex eligibility and attempt lifecycle

**Files:** Modify `src/features/mesa1/domain/evaluationCaseEligibility.ts`, `src/features/mesa1/application/goldenEvaluation.ts`, `src/features/mesa1/application/Mesa1Controller.ts`, `src/features/mesa1/application/mesa1EvaluationProgress.ts`, `src/features/mesa1/application/goldenEvaluationResult.ts`; test `src/features/mesa1/application/goldenEvaluationFlow.test.ts`, `src/features/mesa1/application/Mesa1Controller.test.ts`, and `src/features/mesa1/application/goldenEvaluationResult.test.ts`.

**Interfaces:** Eligibility remains fail-closed and bundle-authored. Response becomes available only after Search is complete. Finalization requires exactly the required decision sequence for the attempt's authored capabilities.

- [x] Characterization: Triplex eligibility requires a frozen valid bundle/approved rules; Search recovery order/unlock and finalization count are correct; Golden and Foundational retain existing four-stage behavior. The implementation was already delivered in Tasks 1–6, so no artificial RED was introduced.
- [x] Run application tests; registration and lifecycle behavior are green.
- [x] Verify capability-based resolution, immutable records/fingerprints, active/completed restore using the canonical Triplex case and bundle.
- [x] Commit: `test(mesa1): verify triplex evaluation lifecycle` (this task adds focused integration coverage; production behavior was delivered in Tasks 1–6).

### Task 8: Validate content reasoning and answer leakage

**Files:** Create `src/features/mesa1/content/triplexWorksCase.test.ts`; extend `src/features/mesa1/domain/evaluationCaseEligibility.test.ts` or the existing eligibility test file.

- [x] RED: regression assertion failed because the pre-decision search-gap option explicitly named the missing formal instrument; the eligibility note also incorrectly said causal scoring remained unvalidated.
- [x] Run focal tests; existing assertions confirmed request decomposition, plausible custodians, conditional evidence and reconciling amounts. The new authoring assertion exposed the explicit answer leak.
- [x] Implemented the minimum canonical authoring correction: neutral gap copy and accurate eligibility note. Case version advanced from 1.1.0 to 1.2.0 because the frozen case fingerprint changes; evaluator semantics, semantic IDs and bundle 1.3.0 remain unchanged.
- [x] GREEN: content, bundle, lifecycle, causal scoring and Reception/Routing/Search UI regressions pass.
- [x] Commit: `fix(content): reduce triplex search answer leakage`.

### Task 9: Add Triplex Playwright paths

**Files:** Create `tests/e2e/mesa1-triplex-evaluation.spec.ts`; change selector UI only as needed in `src/features/mesa1/ui/Mesa1Experience.tsx`.

- [x] RED: the new browser flow exposed that the Recovery draft disappeared when the submitted assessment was re-rendered, the response task hid the authored “keep searching” outcome, and the final review omitted the Recovery subdecision's feedback.
- [x] Run the Playwright spec through the product UI. The competent and premature-close paths characterized existing behavior; the partial-recovery path failed because authored feedback was absent from the final review.
- [x] Implemented bundle-authored feedback in a frozen 1.4.0 successor, kept 1.3.0 available, projected Recovery draft from its submitted decision, exposed bundle-authorized response choices, and grouped Recovery review under Search. No expected answers or conditional evidence appear before their authorized point.
- [x] GREEN: all three Triplex Playwright paths pass, including reload before Search, after assessment, after Recovery, and after finalization; no early feedback; conditional agreement visibility; and review lock.
- [x] Commit: `test(mesa1): cover triplex evaluation end to end`.

### Task 10: Regression and full verification gate

**Files:** No production changes unless a regression is found; existing Golden and Foundational tests/E2Es are the regression scope.

- [x] `npm test`: 332 tests passed across 60 files, including Golden, Foundational, Recovery and causal matrix.
- [x] `npm run typecheck` and `npm run build`: passed. The existing OfficeScene chunk-size and Three.js deprecation warnings remain non-blocking.
- [x] `npm run test:e2e -- --workers=4`: 15/15 passed, including Golden, Foundational, all three Triplex paths, WebGL and reduced-motion 2D fallback coverage.
- [x] `git diff --check` passed; targeted tests cover evaluator v3/history, frozen bundle fingerprints, active restore and completed review-only.
- [x] Verification ledger committed as `test(mesa1): close triplex recovery gate`.
