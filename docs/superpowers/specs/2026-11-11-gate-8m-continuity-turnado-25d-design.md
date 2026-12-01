# Gate 8M — continuidad jugable y Turnado 2.5D

## Intent

Carry the existing opt-in experimental Reception experience into a continuous playable route: Reception registration becomes visible in the virtual office, the office directs the player to Turnado, and Turnado receives and uses the registered Reception file.

## Goals

- Preserve Reception's existing 2.5D desk, document extraction, mission, evidence and registration behavior.
- Restyle the isolated experimental Turnado desk in the same warm wood, layered paper, dossier and brass visual language.
- Give Turnado a live mission cue, consulted institutional folders, a physical assignment tray, a document that changes with selected areas, a complete review, and a registered read-only state.
- On mobile, offer direct focus among the received file, Turnado document and research tools.
- Keep mouse, keyboard and touch interactions usable, with brief state animations and reduced-motion support.
- Produce real desktop/mobile captures and full E2E and regression evidence in a new Gate 8M audit directory.

## Non-goals and constraints

- Do not alter controller contracts, decision shape/scoring, Case Bank, legal rules, Evaluation, Testado, or master office art.
- Do not start Search or Output implementation; they remain as current routes only for regression and office status.
- Do not invent sources, legal conclusions, real dispatches, document folios or administrative authorities.
- Do not rewrite Reception. Only fix an issue if the current flow reveals a clear hierarchy, excessive-scroll, or action-feedback defect.
- Do not claim human gameplay approval from automated checks.

## Approaches considered

1. **Restyle the current Turnado structure in place.** This keeps the isolated controller adapter and directory behavior, while adding physical affordances, state cues and mobile focus. Chosen because the desk already receives real Reception evidence and persists only `selectedAreaIds`.
2. Replace the desk with a separate scene engine or new data model. Rejected because it would duplicate established state and risk changing controller boundaries without improving this slice.
3. Keep Turnado flat and place it inside the office 3D scene. Rejected because it would alter locked master office art and could not provide the requested document workspace without modifying that scene.

## Design calls

- Use native semantic React elements and scoped CSS; visual layers are actual DOM cards and documents, not image backdrops.
- Keep all panels visible on desktop. On narrow screens use local presentation state to switch among Expediente, Documento and Herramientas; this state is not persisted in the controller.
- Keep the existing Receive → Office → Turnado handoff. Add visible next-destination emphasis in the office route and assert the selected/available Turnado HUD state.
- Use brief CSS transitions for folder opening, assignment entering the tray, and registration sealing; disable motion when reduced motion is requested.
- Preserve literal Reception citations and source provenance; the Turnado instruction remains derived display text and never becomes a new decision field.
