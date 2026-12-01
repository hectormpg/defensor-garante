# Gate 8N-C closure — Search desk and Gate 8O preparation

**Human review:** `HUMAN_GAMEPLAY_APPROVAL=PENDING`  
**Scope:** Search desk closure and Output diagnosis/design only. Gate 8O was not implemented.

## Gate 8N-C corrections

- When Search is registered, the mission header now says `ACTUACIÓN REGISTRADA · SOLO LECTURA`, the preparation step remains complete, and the next-action cue reports the registered state. The other three steps still reflect observed player actions; registration does not fabricate document examination or findings.
- The shared `DecisionReviewDialog` retains its existing behavior and contract. Styles scoped under `.nomina-search` make its review sheet part of the 2.5D desk. Edit controls remain keyboard-operable; editing decision fields returns to their controls, and `Editar citas` returns focus to the findings tray. After confirmation, the actual Search record remains read-only.
- Search continues to persist exactly `assessment`, `searchGapIds`, and `requestedAction`. Excerpts, provenance display and player interpretations remain temporary and are excluded from the record.
- E2E captures now reserve a unique run directory under this Gate before taking screenshots. Existing destinations cause an error with their contents listed; manifest creation uses exclusive write mode. `SHA256SUMS` contains standard SHA-256 entries relative to the run directory.

## Candidate evidence

The final desktop/mobile run is [evidence/2026-11-13T17-08-38.240Z](evidence/2026-11-13T17-08-38.240Z/). It contains 22 screenshots, the complete Recepción → Turnado → Búsqueda run, error correction/rectification, the review sheet, and the registered record. Every entry passed `sha256sum --check SHA256SUMS`.

| State | Desktop | Mobile |
|---|---|---|
| Recepción initial | [00](evidence/2026-11-13T17-08-38.240Z/00-recepcion-inicial-desktop.png) | [00](evidence/2026-11-13T17-08-38.240Z/00-recepcion-inicial-mobile.png) |
| Búsqueda initial | [03a](evidence/2026-11-13T17-08-38.240Z/03a-busqueda-inicial-desktop.png) | [03a](evidence/2026-11-13T17-08-38.240Z/03a-busqueda-inicial-mobile.png) |
| Comparing sources | [03](evidence/2026-11-13T17-08-38.240Z/03-busqueda-comparacion-desktop.png) | [03](evidence/2026-11-13T17-08-38.240Z/03-busqueda-comparacion-mobile.png) |
| Error correction | [03c](evidence/2026-11-13T17-08-38.240Z/03c-rectificacion-desktop.png) | [03c](evidence/2026-11-13T17-08-38.240Z/03c-rectificacion-mobile.png) |
| Review sheet | [06](evidence/2026-11-13T17-08-38.240Z/06-busqueda-revision-desktop.png) | [06](evidence/2026-11-13T17-08-38.240Z/06-busqueda-revision-mobile.png) |
| Registered expediente | [07](evidence/2026-11-13T17-08-38.240Z/07-expediente-con-busqueda-registrada-desktop.png) | [07](evidence/2026-11-13T17-08-38.240Z/07-expediente-con-busqueda-registrada-mobile.png) |

Additional timestamped directories from the initial diagnostic E2E attempt are retained as generated. That attempt exposed a desktop focus-order failure; it is not the candidate run above. The diagnostic runs also exercised review edits and exposed a native-dialog focus restoration case; only the final passing run is the candidate bundle. These files remain isolated from earlier Gate evidence.

The earlier Gate 8N-B screenshot overwrite remains documented in [Gate 8N-C's original audit](../gate-8n-c-search-presentation/README.md). No attempt was made to reconstruct those lost historical images, and this closure writes only beneath its own Gate directory.

## Verification

- `npm test` — 71 files, 391 tests passed.
- `npm run typecheck` — passed.
- `npm run build` — passed; Vite still reports large JavaScript chunks.
- `npm run test:e2e -- tests/e2e/nomina-full-process-search.spec.ts --workers=1` — 2 passed (desktop and mobile, full route to registered Search).
- Practice regression in the focused run — 6 passed, including Output availability after the controller-recorded prerequisites.
- Golden Evaluation E2E — **not green**: its existing test timed out looking for button `Búsqueda: DRH_CONTRATOS`; the captured page exposed the same source label as a heading and did not expose that expected button. No Evaluation code was changed for this Gate. Treat Evaluation E2E as unresolved rather than claiming full regression success.

Automated evidence is not a human gameplay approval.

## Gate 8O diagnosis and proposal

See [Gate 8O Output design proposal](../../superpowers/specs/2026-11-13-gate-8o-output-design.md). It records the current station preconditions, Search-request behavior, persisted shape, viability boundary, and a proposed physical dossier / source folio / drafting blotter / decision tray. It is design only.

Key limitation: after NÓMINA 2/C2 records `REQUEST_ADDITIONAL_SEARCH`, the existing Practice access rule still opens Output after Recepción, Turnado and Búsqueda are recorded. The case's static facts resolve to `RESPONSE_READY`; current Response options then allow `RESPOND_DIRECTLY` or `CONTINUE_TO_MESA2`, without considering the Search request. The controller stores only `{ outcome, targetLevel }`, so it cannot produce or send a substantive answer. Gate 8O must not conceal this mismatch or claim a real response from the current data.

No Output code, merge, commit, scoring change, eligibility change, controller change, or change to Evaluation/Testado/office art was made for this Gate.
