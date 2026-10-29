# Defensor golden vertical slice Implementation Plan

> For agentic workers: use superpowers:executing-plans inline, task-by-task. Product direction and execution are already approved.

**Goal:** prove one longitudinal Mesa 1 case through the common game loop in both modes.
**Architecture:** preserve Foundation domain/evaluation and office presentation; consolidate semantic interaction contracts and existing UI before longitudinal orchestration.
**Tech Stack:** React, TypeScript, Vite, Three/R3F/Drei, Vitest, Playwright.
**Spec:** docs/specs/2026-10-29-defensor-game-architecture-v1.md and 2026-10-29-defensor-art-ux-bible-v1.md.

## Global constraints

Use feat/mesa-1, baseline f90bb91. No destructive Git commands. No new engines, state libraries, physics, backend, generated cases, audio or Theatre. The original scope deferred scoring/accreditation/bundle changes; the later approved Golden-content and evaluation-integrity gates superseded that constraint only for the Golden contract. No unrelated policy changes. Triplex waits for golden baseline; isolated branch only.

## Review focus

Unknown IDs; IDs valid in a different stage; duplicate multi IDs; mutation/reordering of caller arrays; Evaluation before approved rules. Tests belong to tasks 1, 3 and 4 respectively.

## Task 1: shared semantic interaction contract

Files: domain/gameInteraction.ts and gameInteraction.test.ts under src/features/mesa1.
Interfaces: SingleDecision/MultiDecision tagged by stageId/groupId; DecisionCatalog supplies stage/group and allowed IDs; isDecisionSelectionValid checks membership/multiplicity without labels or legal scoring.
- [x] Write tests rejecting wrong stage/group/unknown/duplicate IDs, accepting unordered semantic sets without mutating inputs, and rejecting empty single/multi submissions.
- [x] Run npm test -- --run src/features/mesa1/domain/gameInteraction.test.ts; observe RED for absent contract.
- [x] Implement pure readonly contract and minimum validator; rerun to GREEN, then npm test and typecheck.
- [x] Commit feat(mesa1): define shared interaction contracts (recorded alongside this plan).

## Task 2: common decision components

Files: ui/DecisionGroup.tsx/test.tsx; RequestTriageTask, RoutingTask, SearchAssessmentTask, ResponseDecisionTask and their tests.
Interfaces: DecisionCard button; DecisionGroup single/multi; neutral completion indicator. Preserve task props and typed submissions initially.
- [x] RED tests for single replacement/multi toggle/disabled/aria-pressed/Respondido/Pendiente/no text controls.
- [x] Extract existing ChoiceGroup, migrate Reception; GREEN unit suite before each subsequent task migration.
- [x] Move per-decision catalogs into explicit CaseVariant groups; reject foreign IDs at submission using Task 1.
- [x] Migrate Routing, Search, Response independently, GREEN after each; commit focused changes.

## Task 3: approved longitudinal case content

Files: canonical `content/goldenContractCase.ts` and its CaseVariant mapper/tests; Golden stage evidence and catalogs.
Interfaces: `SERVICIOS_CONTRATO_GOLDEN_V1` preserves its own case identity with explicit stage evidence/catalogs/expected IDs. Does not promote or duplicate data into `SERVICIOS_CONTRATO_V1` and does not fabricate sources.
- [x] Resolve domain gate with a separate synthetic `SERVICIOS_CONTRATO_GOLDEN_V1`; do not promote or combine `SERVICIOS_CONTRATO_V1`.
- [x] RED tests stage-local catalogs, stable IDs, seed/order/labels independent evaluation.
- [x] Add approved custodians, stage evidence, expected decisions, sources/rules and frozen bundle; retain the original variants as Practice-only.

## Task 4: golden orchestration and mode integration

Files: application golden integration tests; Mesa1Experience and Mesa1Controller; tests/e2e golden spec.
Interfaces: current case/stage, available interaction, directed transition, submission, feedback, return/next stage; preserve Foundation immutable Evaluation close.
- [x] RED integration tests four stages, office returns, unlock only after registration, Practice feedback/revision, no Evaluation feedback before close, irreversible presentation.
- [x] Wire shared contracts/components to existing orchestration; do not modify scene. GREEN integration/unit before E2E.
- [x] Add Golden Evaluation E2E through the UI, including active/completed restore and review-only.
- [x] Run npm test, npm run typecheck, npm run build, npm run test:e2e, git diff --check; full vertical slice baseline passed before the current integrity gate.

## Task 5: isolated Triplex spike

- [ ] Only after Task 4 green: create spike/triplex-office worktree; inspect official current Triplex documentation before installing.
- [ ] Measure editing existing scene objects/camera/light; compare code quality and iteration, run Vite/tests/build.
- [ ] Record GO/NO-GO/DEFER ADR; do not merge automatically. Final skills/audio/assets remain deferred.

## Self-review and execution record

Self-review: contracts from Task 1 are consumed by 2/4; content eligibility in 3 gates Evaluation in 4. All user requirements map to architecture/art specs and tasks. Inline execution, no new approval gate.

### Initial inspection (historical; later resolved by an approved separate Golden case)

Inspection finding: all nine original Mesa 1 variants were PRACTICE_ONLY, had empty ruleIds/applicableRuleIds and evaluationEligibility=false. `validateEvaluationEligibility` rejected them. The existing service contract had no concrete routing/search evidence. Task 3 was a real domain gate: synthetic Foundation fixtures were not turned into approved Mesa 1 legal rules. The later product ruling created a separate synthetic Golden case and bundle.

### Initial contract checkpoint (historical)

Execution 2026-10-29: Task 1 implementation GREEN (4 tests); full baseline 206 tests across 48 files, typecheck/build PASS, existing E2E 8/8 PASS, diff check PASS. RED observed missing gameInteraction module before implementation. Self-review: validator rejects cross-stage/group IDs, duplicate sets and empty submissions; no React, labels, scoring or mutation dependency. At that checkpoint the contracts were not yet wired into task submissions; later tasks below completed that migration.

### Initial implementation stop (historical; superseded)

The initial domain stop is recorded in ADR 0004. At that point Tasks 2–5 were incomplete and E2E did not cover a complete Golden Evaluation. That blocker was resolved by later approved product/content gates; ADR 0004 remains historical and is marked SUPERSEDED.

### Closure update

Tasks 2–4 and Golden content/eligibility, orchestration, persistence and Golden E2E are complete. Golden Evaluation was manually exercised through four stages, final result and review-only; the dedicated Playwright flow and full suite passed. ADR 0005 records the approved synthetic case and normative bundle. ADR 0006 records submission validation and immutable awarded results. Original Practice variants remain unchanged. Triplex remains deferred and is the only unchecked task in this plan. The integrity code baseline at this Gate is `e2e3522`; this documentation closure commit follows it. Earlier baseline and blocker notes above are historical execution records, not current status.
