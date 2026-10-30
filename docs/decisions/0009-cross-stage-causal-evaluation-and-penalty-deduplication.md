# ADR 0009: Cross-stage causal evaluation and penalty deduplication

Date: 2026-10-30. Status: accepted and implemented for domain evaluation (Gate 5B.2).

## Decision

A cross-stage relation evaluates existing Search and Response decisions. It introduces no stage, learner response, competency or automatic penalty. Relations are typed, authored bundle content and participate in the bundle fingerprint. Each identifies the primary/propagated rules, semantic predicates and stable penalty group. The referenced approved rules provide the legal-reference/source chain.

`UNRESOLVED_SEARCH_GAP_TO_PREMATURE_RESPONSE` in scholarship bundle 1.1.0 identifies a missed material gap (Search incorrectly marked sufficient) followed by a premature closing action. Both stage rules must actually have produced negative findings. A Search error of another kind is not grouped merely because it shares C3/C4.

Session evaluation preserves `rawFindings`, raw rule evaluations, legal traces and `rawCompetencyProfile`. The causal resolver produces `effectiveFindings` and an audit resolution with PRIMARY/PROPAGATED decision and rule IDs. `findings` is the effective view consumed by accreditation; raw data remains available for diagnostic feedback. Stored v2 results require this audit data.

Only effective rule evaluations reach the unchanged scoring formula. The propagated incorrect rule evaluation is excluded from both penalty and assessed weight; it is neither counted as a separate opportunity nor relabeled correct. For the current four equally weighted stage decisions, the causal double error scores 67 (one effective error among three assessed opportunities), while two independent errors score 50. This is an explicit consequence of preserving the existing denominator/weight formula. Effective competency scores use that same view; the raw profile still records diagnostic evidence from both stages.

The minimal relation contract requires equal primary/propagated severity so that suppressing a propagated finding cannot silently discard a stronger severity. Stronger/more complex chains require a separately reviewed extension. Independent errors remain independent. Correct Response after wrong Search receives no extra inconsistency penalty; correct Search followed by wrong Response receives its own integration penalty.

## Versioning and readiness

- Scholarship bundle 1.0.0 remains constructible without relations; its content/fingerprint remains historical and readiness remains blocked.
- Scholarship bundle 1.1.0 contains the new relation and a new fingerprint. Case facts, options and expected decisions remain version 1.0.0; its mapper binds the case snapshot to the requested bundle version. That binding records the evaluative dependency without reauthoring the case facts.
- New Mesa 1 awards use `mesa1-evaluator-v2`. Scoring formula and accreditation policy versions/thresholds stay unchanged.
- Historical v1 awards retain their persisted results; review does not call the current evaluator. New audit fields are optional only for historical results.
- Foundational content and full domain readiness pass with 1.1.0. Its runtime `evaluationEligible` remains false and it stays outside the visible Evaluation catalog pending Gate 5B.3.

The Golden has no authored cross-stage relation; its score, substantive feedback and legal bundle remain unchanged.
