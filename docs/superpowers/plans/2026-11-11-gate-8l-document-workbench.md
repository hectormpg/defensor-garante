# Gate 8L experimental document workbench

## Intent

Create one browser-playable, mouse-first document investigation scene for the introductory Practice case. Keep the current introductory flow available as a reference. The experiment should make reading, marking, organizing, and recording request evidence the primary activity, while retaining existing decision choices and controller submission.

## Approaches

- Replace the current first mission: simpler routing, but loses the requested reference flow.
- Add an evidence board beside the current progressive questionnaire: minimal code, but leaves the form as the scene's center.
- Add an isolated experimental entry with a document and dossier workbench: preserves comparison and makes evidence extraction the center. Selected as the best fit for the explicit scope.

## Scope and constraints

- Practice only; first mission only; no 3D office, master art, domain engine, validated cases, scoring, Evaluation, search, or response stages.
- Extract object, period, and delivery format independently from the existing synthetic request sentence, retaining exact source quotes.
- Mark competence and publication as unverified / pending other sources; do not infer a legal result or invent sources.
- Keep the existing decision options and controller contract; do not preselect answers.
- Support mouse, keyboard, and touch.
- A registration visibly attaches the evidence sheet to the dossier and activates the existing Turnado-pending office cue.
- Save screenshots to a new evidence folder; preserve existing Gate 8L and historical audit files.
- Human gameplay approval stays pending.

## Files and responsibilities

- `src/features/mesa1/ui/Mesa1Experience.tsx`: expose a separate experimental entry and retain existing flow.
- `src/features/mesa1/ui/RequestTriageTask.tsx`: route only the experimental entry into the workbench and retain the existing form/controller contract.
- `src/features/mesa1/ui/ReceptionDocumentDesk.tsx` and `receptionDocumentDesk.css`: render the new experimental document/dossier scene only under an explicit experiment cue.
- `tests/e2e/gate-8l-document-workbench.spec.ts`: extraction, evidence provenance, decision tool, registration, touch/keyboard, and screenshot evidence.
- `docs/audits/gate-8l-experiment/`: new screenshots, manifest, validation, and reviewer notes.

## Plan

1. Add E2E coverage for the experimental entry, initially visible source document and empty dossier, three independently extractable fragments, pending-source labels, unchanged decision tool, attached sheet after registration, and the office Turnado cue. Run the focused test and verify it fails for the missing experimental entry.
2. Add an isolated experimental route and a focused extraction model in the view layer. Each source fragment must keep its exact quote; assigning evidence must not alter decision fields. Allow keyboard activation and real touch taps.
3. Integrate the existing decision controls without changing their values or the controller. Keep them secondary until the player opens the analysis tool. On registration, show the recorded evidence sheet and existing registered action state; preserve the existing office transition.
4. Capture initial, extracted, built-sheet, and registered-expediente screens into the new folder; write hash manifest and validation notes. Do not claim human approval.
5. Run focused E2E, full unit, typecheck, production build, and full E2E regression. Recheck historical protected-file hashes and inspect only this slice's diff.

## Acceptance checks

- The main interaction transfers identifiable source facts into typed evidence slots; no question opens from selecting text.
- All three facts can be collected independently from the same sentence.
- Competence/publication remain explicitly pending a source.
- Evidence persists into the registered expediente view and changes its visual state.
- Existing introductory route remains available unchanged as a reference.
- Automated verification passes while human gameplay approval remains pending.
