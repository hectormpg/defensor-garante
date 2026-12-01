# Gate 8N-C closure and Gate 8O design plan

## Scope

Close the Search 2.5D vertical slice with narrowly scoped mission-progress and review-dialog adjustments, collision-safe evidence capture, regression verification, and a browser evidence bundle. Separately document Gate 8O feasibility and a visual/interaction proposal. Do not implement Output, change the controller, rules, eligibility, scoring, Case Bank content, Evaluation, or the 3D office.

## Tasks

1. Add regression coverage for the registered Search state and review-dialog edit return path.
2. Make the registered mission state and four-step indicator coherent without implying unobserved research actions. Keep the registered action read-only.
3. Return review edits to their actual controls: decision fields to the decision tray and temporary citations to the findings tray. Scope 2.5D review styling to the experimental Search desk; leave the shared review component and other desks unchanged.
4. Add an evidence helper that reserves a unique Gate-local run directory, refuses existing destinations, hashes captured artifacts, and refuses manifest replacement. Point Search E2E captures at a new Gate 8N-C closure path.
5. Run targeted and full unit tests, Search and route/Evaluation regression E2E, typecheck, and build. Capture desktop/mobile states including citation correction and registered result; do not edit prior audit folders.
6. Inspect and document current Output availability, response choices, and Search request behavior. Produce Gate 8O design only; do not implement it.

## Verification boundaries

- Search decision payload remains exactly `assessment`, `searchGapIds`, and `requestedAction`.
- Temporary excerpts and interpretations remain view-only.
- Practice UI completion opens Output; no user choice or finding is inferred from completion.
- Evidence is written only to `docs/audits/gate-8n-c-closure/evidence/<unique-run-id>/` after reservation.
- Preserve all pre-existing worktree changes; do not stage, commit, merge, or mark human gameplay approved.
