# Mesa 1 Triplex Recovery — Technical Design

## Current architecture

- `Mesa1Attempt` in `src/features/mesa1/application/createMesa1Attempt.ts` freezes one validated bundle, a case roster/catalog, `seed`, case versions and a `Mesa1Session`.
- Decisions are a flat ordered `readonly Mesa1Decision[]` in `Mesa1ControllerSnapshot` (`Mesa1Controller.ts`). A decision has one `decisionPointId` and structured `selectedValue`; the controller validates against the canonical case catalog at submit and restore.
- Evaluation stage order is fixed in `Mesa1Controller.ts`: Reception, Routing, Search, Response, then Finalize. `projectMesa1EvaluationProgress` derives unlocks from one submitted decision per stage.
- Active Evaluation persistence serializes the controller checkpoint to `ActiveMesa1AttemptStore`; `restoreActiveMesa1Attempt` reloads and validates through `restoreMesa1Controller`. Final records are stored separately and review uses their awarded result.
- `SearchAssessmentTask` currently submits one `mesa1-search-assessment` decision. Evaluation submission returns to Office; that submission locks Search and unlocks Response. Search evidence is currently an unconditional `caseDefinition.documents` list rendered by that task.
- Bundle schema is the general `KnowledgeBundle` (`src/knowledge/bundle.ts`): version, sources, references, criteria, rules, optional `crossStageRules`, status and fingerprint. `CaseVariant` has authored option catalogs and expected decisions; there is no conditional-evidence or recovery contract.
- Evaluator v2 is `evaluateSession` plus bundle-authored `Rule`s and `resolveCrossStageFindings`. It scores submitted decisions, preserves raw/effective findings and supports authored causal deduplication between Search and Response.

## Constraint discovered

**Recovery cannot be represented by the current submitted-stage contract.** `submitDecision` expects exactly the next stage's decision point; after Search it expects Response. Search validation requires exactly `assessment`, `searchGapIds`, and `requestedAction`. Checkpoints derive `unlockedStage` from decision count and reject more than four decisions. Therefore a submitted initial Search assessment cannot remain active while a second, immutable Recovery decision is made. A one-decision mutable draft would violate `INITIAL_SEARCH_DECISION_MUTABLE=NO` and fail the audit/reload requirement.

## Recovery representation

Add a declarative, bundle/case-capability-gated Search subdecision, represented as a second immutable decision within the existing Search stage:

- Initial: `decisionPointId: 'mesa1-search-assessment'`, existing structured value and validation; immutable once submitted.
- Recovery: `decisionPointId: 'mesa1-search-recovery'`, `selectedValue: { actionId: <semantic option ID> }`; allowed only after an `INSUFFICIENT` initial assessment on a case whose frozen content declares recovery capability.
- The Search stage is complete immediately for cases without recovery capability, and only after the required Recovery submission for enabled cases. An insufficient assessment must enter `RECOVERY_REQUIRED`; a sufficient assessment completes Search without Recovery. An invalid Recovery is still a submitted decision, completes Search, does not reveal conditional evidence, and remains available for evaluation/feedback.
- Response stays a distinct existing stage. Recovery does not add a stage and never reopens or replaces initial Search.

The option IDs are semantic and case-authored: Triplex's correct recovery option represents locating formal authorization/modification records; distractors represent plausible but nonresponsive follow-up searches. Labels never enter evaluation.

## Search internal state machine

`ASSESSMENT_OPEN → RECOVERY_REQUIRED → SEARCH_COMPLETE` for insufficient assessment; `ASSESSMENT_OPEN → SEARCH_COMPLETE` for sufficient assessment. Recovery submission from `RECOVERY_REQUIRED` yields `SEARCH_COMPLETE` with either `RECOVERY_RESOLVED` or `RECOVERY_UNRESOLVED` derived from the submitted action ID. Invalid transitions: Recovery before an insufficient assessment; duplicate assessment; duplicate Recovery; Response before Search is complete; any edits to submitted decisions; any transition from completed/review-only back to active.

Cases without the capability retain current `SEARCH_SUBMITTED → RESPONSE_AVAILABLE` behavior.

## Persistence contract

Persist only submitted decisions and derive Search state from their ordered semantic values plus the immutable case/bundle capability. Do not persist a separate mutable `currentStage` or evidence flag. Assessment, Recovery action, selected evidence outcome, case/bundle fingerprints, seed and lifecycle are validated on restore. Recovery checkpoints use schema version 2 because their ordered decision contract includes a Search subdecision. Existing schema-version-1 checkpoints remain restorable only for canonical cases that do not declare Recovery; a version-1 checkpoint cannot be interpreted as a Recovery attempt. Restore rejects unsupported versions and schema/capability mismatches rather than guessing whether Recovery occurred. A completed record stores both submitted decisions and the awarded result as it does today.

## Evidence reveal contract

Store the Triplex agreement/convenio as a normal authored case document with a stable semantic `documentId`, and declare its reveal condition in the frozen case content as a recovery-action ID (not a label). The UI derives visibility from the canonical submitted Recovery decision. Initial search documents remain visible only in Search; the conditional document remains hidden before Recovery and remains visible after reload only when the correct recovery ID is present. No case-ID checks or evaluator decisions in React.

`CONDITIONAL_CONTENT_SUPPORT=NO` in the current model. A general authored conditional-document contract is required: this is a domain/content capability and a small application/presentation integration change, not a new user-facing stage. `ENGINE_CHANGE_FOR_EVIDENCE=YES` because restore/controller state must preserve and validate the recovery decision that authorizes disclosure.

## Evaluator contract

v2 can score the current initial Search assessment, current Search action, Response outcome, and authored causal Search→Response suppression. It cannot currently validate/score a second `mesa1-search-recovery` decision: existing eligibility expects one Search rule outcome containing `assessment`, `searchGapIds`, and `requestedAction`; the decision validator, expected-rule completeness, stage projection, and evaluator tests know only four decision points. Its causal resolver also only maps assessment `SUFFICIENT` to a premature Response. It cannot distinguish wrong recovery target from correct recovery, or partial recovery from no recovery.

First add domain tests with a v2-compatible rule catalog to determine whether generic `Rule` evaluation can score a Recovery decision point and whether cross-stage relations can link the initial Search error, Recovery outcome and Response consequence without duplicate penalties. Current code evidence indicates v2 is **not sufficient as-is**; the minimum likely change is a generalized authored causal relation over semantic decision predicates/decision IDs plus `mesa1-evaluator-v2` behavior/version bump to v3 if awarded semantics change. Do not bump preemptively: make this a gated decision after RED tests. Golden and Foundational historical records must keep their stored results and evaluator versions.

## Backward compatibility

Golden has no recovery capability and keeps its one Search submission and immediate Response unlock. Foundational also has no recovery capability and keeps its current Search→Response cross-stage relation. Triplex alone opts in through frozen authored capability/configuration; never branch on `caseId` or `CasePurpose` in runtime logic.

## Failure modes

- Corrupt/duplicate/out-of-order Recovery decision: restore rejects, no silent repair.
- Wrong recovery action: record it, do not disclose the agreement, allow Response only after the Recovery choice is committed, evaluate as partial recovery.
- Attempt interrupted after initial insufficient assessment: restore to Search Recovery, with initial assessment locked and evidence still hidden.
- Store write failure: preserve the prior valid checkpoint and do not advance the visible substate.
- Bundle/case fingerprint mismatch or lost eligibility: fail closed to safe Mesa 1 entry.
- Completed Attempt: restore only from immutable final record, all tasks read-only.

## Test strategy

TDD gates start with controller/domain RED tests for multi-decision Search ordering and validation; then checkpoint round trips for each Search substate; then bundle-authored conditional evidence; then evaluator A–D causal matrix plus correct/partial/incorrect Recovery. UI/E2E tests prove no early document disclosure, no duplicate assessment, correct Recovery reveal, locked submitted decisions, reload in every state, correct final causal feedback, review-only, and unchanged Golden/Foundational behavior.

## Findings

`ENGINE_CHANGE_REQUIRED=YES` for a general Search subdecision/lifecycle/checkpoint capability and conditional content disclosure.

`EVALUATOR_CHANGE_REQUIRED=YES (provisionally)` because no Recovery decision predicate or Recovery→Response causal scoring exists in v2. Re-evaluate only after the focused v2 capability tests; if generic existing rule/causal contracts pass the matrix without changed awarded semantics, retain v2.
