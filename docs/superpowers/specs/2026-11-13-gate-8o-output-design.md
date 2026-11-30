# Gate 8O — Salida: feasibility diagnosis and design proposal

**Status:** design proposal only; no Output implementation in this Gate.  
**Human review:** `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## 1. Current contracts and access conditions

### Practice access

`Mesa1Experience.tsx` enables the Output station only after the Practice flow has registered `INBOX` (Recepción), `AREA_DIRECTORY` (Turnado), and `ARCHIVE` (Búsqueda). `canOpenMesa1Response` checks those three completed points. A point is completed by `submitPracticeDecision` after the existing controller accepts the decision. This is a UI/workflow condition; it does not validate a legal outcome.

### What a Search request for additional search does today

For the experimental NÓMINA mission, Search records only `assessment`, `searchGapIds`, and `requestedAction`. `REQUEST_ADDITIONAL_SEARCH` is retained as the player's recorded Search action. It does not by itself unlock Output, create a new response from an area, change the case facts, or alter a later response option.

The case state consumed by `ResponseDecisionTask` is derived from static case facts: `SUBSTANTIVE_ANALYSIS_REQUIRED` if that flag is true; otherwise `SEARCH_IN_PROGRESS` only when both `systemsSpecified` and `systemsVerified` are numbers and the verified count is lower; otherwise `RESPONSE_READY`. `NOMINA_FULL_PROCESS_PRACTICE_V1` defines only synthetic topic and requested-period facts, so its current state falls through to `RESPONSE_READY`, including after the player records `REQUEST_ADDITIONAL_SEARCH`.

`ResponseDecisionTask` filters the existing outcome catalog by that case state in Practice. `RESPONSE_READY` exposes `RESPOND_DIRECTLY` and `CONTINUE_TO_MESA2`; it does not expose `REQUEST_ADDITIONAL_SEARCH`. Thus the current UI can show an apparent tension: the preceding Search act may request more search, while Output is still in the static `RESPONSE_READY` state. Gate 8O must disclose this as a limitation and must not silently repair it by changing facts, eligibility, or controller behavior.

### Persisted response shape

The current response act is the controller's `mesa1-response-outcome` resolution with exactly `{ outcome, targetLevel }`. `targetLevel` is derived from the existing choice (`MESA2` for `CONTINUE_TO_MESA2`, otherwise `MESA1`). There is no response-body, addressee, attachment, notification, delivery, or transmission field in this contract. No response is sent externally. Search excerpts and their player annotations are temporary and are not part of the Search decision.

## 2. Feasibility

**Feasible without contract changes:** a 2.5D desk can present the already registered request, Reception and Turnado acts, selected Search outcome, selected gaps, and the two synthetic Search statements when available. It can offer a physical dossier, tabs, comparison surface, temporary drafting worksheet, review dialog, and a registration seal while submitting only the existing outcome decision. The worksheet must label unsupported answer content as pending and must not claim that an actual response was prepared or sent.

**Not supported by current data:** composing a fact-complete substantive answer, citing records beyond the existing synthetic case documents, creating an additional-search result, verifying real custodianship or legal authority, recording response text or attachments, and dispatching/notifying a requester. These must not be simulated as completed work.

**Human decision needed before claiming an actual response game loop:** the existing mismatch between a recorded request for more search and static `RESPONSE_READY` availability prevents the UI from truthfully asserting that its available response outcome follows the preceding Search record. This design documents the mismatch; it does not ask for an exception or propose a controller/scoring change under this Gate.

## 3. Proposed 2.5D station

Keep the approved warm wood, parchment, navy, brass, layered paper and mission-cue language from the four references in `C:\Users\hm.perez\Pictures\Defensor`. The office 3D art remains untouched.

### Physical layout

- **Received expediente folder:** read-only registered Reception, Turnado and Search acts, including exact decision values and their chronology.
- **Source folio:** only existing request and synthetic Search statements, with each quotation attributed to its source and visibly marked as practice material.
- **Open comparison mat:** player opens and compares the request and available statements; it never implies missing records do not exist.
- **Drafting blotter:** temporary notes derived from displayed evidence. Separate source quotation, player interpretation, and unresolved source question. Nothing here is persisted by the current controller contract.
- **Decision tray:** the existing response outcome choices, shown only when the station is available. Do not reveal expected outcomes or add options.
- **Review and register seal:** a readable summary of the selected controller outcome and target level, with a return-to-edit action before registration. After registration, the act becomes read-only.

### Player loop

1. Open the received expediente and inspect what earlier stations recorded.
2. Open each available source folio and compare it with the registered request and the Search record.
3. Place optional quotations and interpretations on the temporary blotter; mark unanswered points as pending rather than asserting absence.
4. Inspect the exact outcome options currently supplied by the case state and select one.
5. Review the existing response decision, edit it or return to its source materials, then confirm the immutable controller act.
6. Show the registered outcome in the expediente and the office's current station state. Do not claim external delivery.

## 4. Integrity rules for a future implementation

- Do not change Case Bank, controller, scoring, Evaluation, eligibility, OfficeScene or the response payload.
- Do not infer `RESPONSE_READY` from evidence collection or from the Search request; continue to display the state actually supplied by current case facts.
- Do not auto-select or grade the response outcome.
- Do not invent answer documents, source replies, folios, custodial powers, law, delivery confirmations, or requester notifications.
- Preserve original registered decisions. Pre-registration editing changes only the draft; post-registration is read-only.
- Use the 2.5D desk as a view of the actual procedure; do not represent a temporary worksheet as a persisted response document.

## 5. References inspected

- `src/features/mesa1/ui/Mesa1Experience.tsx`: station availability, Practice completion, static case-state projection and routing to Response.
- `src/features/mesa1/ui/ResponseDecisionTask.tsx`: outcomes filtered by case state and persisted `{ outcome, targetLevel }` shape.
- `src/features/mesa1/application/Mesa1Controller.ts`: structured Evaluation decision contracts and stage sequence.
- `src/features/mesa1/content/caseVariants/nominaFullProcessPractice.ts`: NÓMINA 2/C2 synthetic facts and existing options/documents.
- `src/features/mesa1/content/caseVariants/types.ts`: shared option catalogs.

No code was changed for Gate 8O.
