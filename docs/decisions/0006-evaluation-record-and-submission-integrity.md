# ADR 0006: Evaluation submission and awarded-result integrity

Date: 2026-10-29. Status: accepted and implemented.

## Decision

Mesa 1 Evaluation decisions are checked at the application submission boundary against the frozen CaseVariant's stage-local catalogs. The same semantic validator is used for submitted decisions, checkpoint serialization/restoration, and the defensive pre-finalization check. It validates decision point/type, SingleDecision or MultiDecision shape, allowed semantic IDs, cardinality, duplicates, and stage order. UI limits are not treated as a domain integrity boundary.

The result awarded at finalization is part of the immutable local Evaluation record. The record retains submitted decisions, case and bundle snapshots/fingerprints, the awarded result, evaluator version (`mesa1-evaluator-v1`), and accreditation policy version (`mesa1-accreditation-v1`) with its awarded decision. Review validates the stored record and presents that awarded result; it does not invoke the current evaluator or accreditation policy to replace history. Any future recalculation is an explicit audit/verification operation and is not the canonical historical result.

Evaluation record schema 2 requires an evaluator version and awarded result. Schema 1 records are rejected as unsupported rather than presented as if they contained an original award. Previously stored local records may therefore require a new attempt; no implicit migration or reassessment is performed.

## Legal traceability update

Golden total competence now references Articles 3 and 4 of the Guanajuato 2026 transparency law for obligated-subject scope and access to information held by autonomous bodies, and Article 130 for incompetence/partial-competence handling. The DRH institutional process source remains context for plausible custodians only. This is reflected by Golden Knowledge Bundle v1.1.0; case and bundle fingerprints are derived from their frozen contents.

## Scope and limitations

This is browser-local integrity, not server-side anti-cheat or a cryptographic signature. The record fingerprint detects accidental/inconsistent modification through the application path; a user controlling browser storage and runtime can alter local data. Evaluation correctness is still determined by the engine and frozen bundle at award time. The Foundation UI and the existing Golden flow consume the same general EvaluationRecord contract.

## Consequences

- Invalid structured Evaluation decisions fail before mutating the Attempt.
- An internally inconsistent or incomplete structured decision set cannot finalize.
- Completed review is stable across evaluator implementation changes and page reloads.
- Historical schema 1 records fail closed and are not silently recalculated.
- Changing Golden normative content requires a bundle version/fingerprint change; prior records retain their original bundle snapshot.
