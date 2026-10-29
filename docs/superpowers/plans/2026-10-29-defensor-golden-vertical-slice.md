# Defensor golden vertical slice Implementation Plan

> For agentic workers: use superpowers:executing-plans inline, task-by-task. Product direction and execution are already approved.

**Goal:** prove one longitudinal Mesa 1 case through the common game loop in both modes.
**Architecture:** preserve Foundation domain/evaluation and office presentation; consolidate semantic interaction contracts and existing UI before longitudinal orchestration.
**Tech Stack:** React, TypeScript, Vite, Three/R3F/Drei, Vitest, Playwright.
**Spec:** docs/specs/2026-10-29-defensor-game-architecture-v1.md and 2026-10-29-defensor-art-ux-bible-v1.md.

## Global constraints

Use feat/mesa-1, baseline f90bb91. No destructive Git commands. No new engines, state libraries, physics, backend, generated cases, audio or Theatre. No scoring/accreditation/bundle changes. Triplex waits for golden baseline; isolated branch only.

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
- [ ] RED tests for single replacement/multi toggle/disabled/aria-pressed/Respondido/Pendiente/no text controls.
- [ ] Extract existing ChoiceGroup, migrate Reception; GREEN unit suite before each subsequent task migration.
- [ ] Move per-decision catalogs into explicit CaseVariant groups; reject foreign IDs at submission using Task 1.
- [ ] Migrate Routing, Search, Response independently, GREEN after each; commit focused changes.

## Task 3: approved longitudinal case content

Files: content/goldenMesa1Case.ts/test.ts; one existing service variant, stage evidence definitions.
Interfaces: goldenMesa1Case preserves case identity and explicit stage evidence/catalogs/expected IDs. Does not fabricate sources.
- [ ] Resolve domain gate: concrete routing areas, search record and approved applicable rule IDs for SERVICIOS_CONTRATO_V1. Existing generic areas/gaps are not approved longitudinal evidence.
- [ ] RED tests stage-local catalogs, stable IDs, seed/order/labels independent evaluation.
- [ ] Extend only that variant with supplied approved content; GREEN then commit.

## Task 4: golden orchestration and mode integration

Files: application golden integration tests; Mesa1Experience and Mesa1Controller; tests/e2e golden spec.
Interfaces: current case/stage, available interaction, directed transition, submission, feedback, return/next stage; preserve Foundation immutable Evaluation close.
- [ ] RED integration tests four stages, office returns, unlock only after registration, Practice feedback/revision, no Evaluation feedback before close, irreversible presentation.
- [ ] Wire shared contracts/components to existing orchestration; do not modify scene. GREEN integration/unit before E2E.
- [ ] RED E2E golden Practice/Evaluation in WebGL and reduced-motion 2D; implement smallest orchestration changes and get GREEN.
- [ ] Run npm test, npm run typecheck, npm run build, npm run test:e2e, git diff --check; commit baseline.

## Task 5: isolated Triplex spike

- [ ] Only after Task 4 green: create spike/triplex-office worktree; inspect official current Triplex documentation before installing.
- [ ] Measure editing existing scene objects/camera/light; compare code quality and iteration, run Vite/tests/build.
- [ ] Record GO/NO-GO/DEFER ADR; do not merge automatically. Final skills/audio/assets remain deferred.

## Self-review and execution record

Self-review: contracts from Task 1 are consumed by 2/4; content eligibility in 3 gates Evaluation in 4. All user requirements map to architecture/art specs and tasks. Inline execution, no new approval gate.

Inspection finding: all nine real Mesa 1 variants are PRACTICE_ONLY, have empty ruleIds/applicableRuleIds and evaluationEligibility=false. validateEvaluationEligibility rejects them. Existing service contract has no concrete routing/search evidence. Task 3 is a real domain gate: do not turn synthetic Foundation fixtures into approved Mesa 1 legal rules. Task 4/Triplex must remain pending if content cannot be supplied from existing sources.

Execution 2026-10-29: Task 1 implementation GREEN (4 tests); full baseline 206 tests across 48 files, typecheck/build PASS, existing E2E 8/8 PASS, diff check PASS. RED observed missing gameInteraction module before implementation. Self-review: validator rejects cross-stage/group IDs, duplicate sets and empty submissions; no React, labels, scoring or mutation dependency. Contracts are not wired into existing task submissions yet; Task 2 remains pending.

Domain stop: see docs/decisions/0004-golden-mesa1-content-gate.md. Tasks 2–5 remain incomplete; current E2E verifies existing practice loop and Evaluation lock, not a completed golden Evaluation. No Triplex worktree, package, audio or final skills created. User explicitly authorized stopping at a real domain blocker.
