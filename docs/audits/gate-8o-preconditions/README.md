# Gate 8O — preconditions and Evaluation regression diagnosis

**Historical status at diagnosis:** implementation not started. The implementation candidate is now documented in [Gate 8O Salida 2.5D](../gate-8o-output/README.md).  
**Human review:** `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Golden Evaluation E2E diagnosis

The first failure was a stale locator, not a missing source document. In Evaluation, `SearchAssessmentTask` renders Golden's existing search statements as visible `<h3>` headings with their text in the following paragraph. The E2E expected each statement to be a button that reveals content, an interaction supplied by a different/older desk path. The page snapshot showed both statements already present.

After replacing those selectors with heading and adjacent-content assertions, the test reached another stale assumption: it called the Practice-only `registerSearchAssessment` helper, which clicks `Confirmar registro`. Evaluation's non-documentary Search form submits the existing decision directly to the controller; no confirmation dialog is part of that path. The test now follows the actual Evaluation interaction and asserts that Archivo is registered and Salida becomes available. Product behavior was not modified to satisfy the test.

Verification:

- `npm run test:e2e -- tests/e2e/mesa1-golden-evaluation.spec.ts --workers=1` — **1 passed**. The run includes finalization, score/result, restoration and locked prior decisions.
- The E2E run before adapting the Practice helper timed out at `Confirmar registro`; this was the second test mismatch and did not indicate a controller rejection.
- No `SearchAssessmentTask`, controller, scoring, Case Bank, response options, or Evaluation runtime behavior was changed for this correction.

## Continuity finding for NOMINA 2/C2

The current rules conflate physical station access with substantive readiness. Salida opens after the three prior station acts. The Search record may contain `REQUEST_ADDITIONAL_SEARCH`, but the current static `caseState` derivation does not read that record. NOMINA has no recovery capability or later search constance, so there is no representation of an expanded search. Its current UI can still call the flow ready for response and expose `RESPOND_DIRECTLY`.

The implementation keeps access based on existing prerequisites, derives a Practice-only NÓMINA pending state from the already-recorded Search decision, filters to existing `SEARCH_IN_PROGRESS` options, and never claims that a request was executed. It adds no decision field or response document. The `UNCLEAR` / `CLARIFY_SEARCH_RECORD` subcase is now represented as consultable but blocked while clarification is pending; the controller has no outcome/evidence field that would safely enable registration.

See [refined Gate 8O design](../../superpowers/specs/2026-11-13-gate-8o-output-refined-design.md) and [implementation plan](../../superpowers/plans/2026-11-13-gate-8o-output-implementation-plan.md). Those documents propose future work; this Gate made no Output implementation.
