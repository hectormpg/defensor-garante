# Gate 8M Continuity and Turnado 2.5D Plan

## Global constraints

- Preserve the extensive pre-existing dirty worktree; do not stage or commit.
- Keep Reception's existing extraction mechanics and CSS language, except for evident hierarchy/scroll/action-feedback issues found by E2E review.
- Keep the standard Turnado route and `selectedAreaIds` contract unchanged.
- Do not change controller, scoring, Case Bank, legal rules, Evaluation, Testado, Search/Output behavior, or office master art.
- Create evidence only under `docs/audits/gate-8m-continuity-turnado-25d/`.
- `HUMAN_GAMEPLAY_APPROVAL=PENDING` at delivery.

## Task 1 — Continuous route and office handoff

Files: `src/features/mesa1/ui/Mesa1Experience.tsx`, `src/features/mesa1/ui/OfficeNavigationHud.tsx` or scoped office styles only if required, `tests/e2e/gate-8m-continuity-turnado.spec.ts`.

- Extend the current E2E from experimental Reception registration through returning to the 3D office and opening Turnado.
- Assert the registered Reception state and its next-destination cue, and that Turnado is selected/available in the real office without changing art or route state contracts.
- Add only a scoped visible handoff cue if the current `EXPERIMENT_NEXT_TURNADO` presentation lacks sufficient visual emphasis.
- Capture the office handoff.

## Task 2 — Turnado 2.5D desk

Files: `src/features/mesa1/ui/ExperimentalTurnadoDesk.tsx`, `src/features/mesa1/ui/experimentalTurnadoDesk.css`, focused unit/E2E tests.

- Add a dynamic mission panel whose next action follows received evidence, assignment, review and registration state.
- Recompose the isolated Turnado work surface as a real DOM workbench with a received dossier, native document page, consultable folder cards, assignment tray and registration seal.
- Make directory expansion, assignments, document updates and registration produce short state-linked visual feedback.
- Preserve literal citations, provenance, unresolved-source labels, correction/review and irreversible read-only registration.
- Verify the controller still records only its existing area-selection decision shape.

## Task 3 — Mobile focus and evidence package

Files: `src/features/mesa1/ui/ExperimentalTurnadoDesk.tsx`, scoped CSS, `tests/e2e/gate-8m-continuity-turnado.spec.ts`, `docs/audits/gate-8m-continuity-turnado-25d/`.

- Add mobile focus controls for Expediente, Documento and Herramientas; preserve keyboard and touch access and avoid horizontal overflow.
- Extend E2E through Reception → registration → virtual office → Turnado → consult/assign/review/correct/register, on desktop and mobile.
- Capture 2.5D Reception as visual comparison, the office handoff, Turnado desktop and mobile states, and registered Turnado.
- Run focused E2E, all unit tests, typecheck, production build and the full E2E regression suite.
- Write README, validation summary, and image hash/dimension manifest. Stop for human review; no automated approval claim.

## Completion record

- [x] Continuous Reception → registration → virtual office → Turnado E2E on desktop and mobile.
- [x] Isolated Turnado 2.5D desk, consultable synthetic folders, received dossier, dynamic document, assignment tray, review and immutable registration.
- [x] Mobile focus switching and real touch checks; no horizontal page overflow.
- [x] 375 unit tests, TypeScript typecheck, Vite production build, and full 78-test E2E regression pass.
- [x] Protected artifact integrity baseline verified (68/68).
- [x] Evidence package and recovery note written. Three overwritten historical captures are disclosed; see `docs/audits/gate-8l-turnado-adjustment/RECOVERY-NOTE.md`.
- [x] Human gameplay approval remains pending; stop here for review.
