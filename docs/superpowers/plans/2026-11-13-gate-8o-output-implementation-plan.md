# Gate 8O — implementation plan (pending design review)

**Status:** plan only. No Output implementation authorized by this document.  
**Human review:** `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Precondition

Review [the refined Gate 8O design](../specs/2026-11-13-gate-8o-output-refined-design.md), especially its narrow `INSUFFICIENT` + `REQUEST_ADDITIONAL_SEARCH` branch and the unresolved `UNCLEAR` + `CLARIFY_SEARCH_RECORD` branch. Do not start implementation until that design is accepted. This plan does not add an approval requirement to the already authorized Gate 8N-C test correction.

## Planned work after design acceptance

1. Add a pure view-model test for the registered NÓMINA Search decision: distinguish registered act, request, missing later expansion record, and station availability. Do not infer execution from the request.
2. Add a Practice-only, NÓMINA-only state projection from the saved Search decision. Preserve the existing office prerequisite rule and response decision payload. Do not change controller, scoring, Case Bank, eligibility or Evaluation.
3. Build an isolated Output desk in the 2.5D visual language of the four approved references. Reuse presentation elements where practical, but do not restyle standard Output or other variants.
4. Present earlier acts and available synthetic documents as read-only dossier materials with provenance. Label the absence of a recorded expansion narrowly; do not assert that information does not exist.
5. Bind the interactive decision tray only to options available for the derived workflow state. The preparation sheet remains a view-only draft of the existing choice.
6. Review, edit and confirm through existing `{ outcome, targetLevel }`. After registration, present only the saved outcome and target level. Do not claim response text, attachments, delivery, or notification.
7. Verify the NÓMINA pending-search branch, a non-pending branch, route access prerequisites, registration immutability, unchanged controller payload, standard Practice, Golden Evaluation and desktop/mobile E2E. Capture into a newly reserved Gate-specific directory with a SHA-256 manifest.

## Acceptance criteria

- Output remains blocked until the three existing prerequisite acts are registered.
- With Search `INSUFFICIENT` and `REQUEST_ADDITIONAL_SEARCH`, Output states that an additional search was requested and no later expansion act is recorded. It never labels the search complete or the case ready for a substantive answer.
- Only existing `SEARCH_IN_PROGRESS` outcomes are selectable; no choice is auto-selected or scored in the UI.
- No document, source reply, legal basis, response text, attachment, notification or sending event is invented.
- Registration persists the exact existing response decision. The final dossier is read-only and agrees with the controller record.
- Standard cases, controller, scoring, Case Bank, eligibility, Evaluation, Testado, Knowledge Bundles and office art remain unchanged.
- Desktop and mobile captures, regression results and checksums are reproducible and do not overwrite earlier evidence.

## Protected surface / change boundary

The implementation boundary is experimental NÓMINA Practice presentation, its isolated styles/tests, and new Gate 8O audit evidence. The `UNCLEAR` + `CLARIFY_SEARCH_RECORD` branch must be designed before implementation; do not silently map it to an outcome or change the case catalog.
