# Gate 8L — Recepción documental 2.5D

## Intent

Present the already-working experimental Reception activity as a hands-on documentary workbench. A first-time player should see the request, the analysis folder, the mission, and the next useful action while retaining direct control of every selection and decision.

## Goals

- Use real DOM controls and selectable source text, arranged as a layered desk with paper, folder, clipboard, depth and shadows.
- Keep the mission panel visible and update its next action from actual evidence and registration state.
- Make fragment linking visibly add a sourced citation to the analysis folder; make registration visually stamp and incorporate the record.
- Adapt deliberately to mobile and preserve keyboard, touch, focus, reduced-motion, Familiarization and Practice behavior.
- Capture new desktop and mobile evidence and run the full regression suite.

## Non-goals and constraints

- Do not change the master 3D office, standard Reception, Turnado, Evaluation, controller, contracts, scoring, Case Bank, knowledge bundles or legal rules.
- Do not add source facts, legal conclusions, automatic player decisions or new stations.
- Do not use the references as backgrounds or replace interactive controls with image elements.
- Do not commit the pre-existing dirty worktree.

## Approaches considered

1. **Repo-native DOM/CSS desk (chosen):** keep the existing experimental document, dossier and tools as interactive React, build desk depth from gradients, pseudo-elements, shadows, z-order and responsive layout. This preserves selection semantics and accessibility and isolates the experience.
2. **Three.js Reception scene:** offers spatial depth but would require a second rendered interface for text selection and accessible tools; higher complexity without improving the document mechanic.
3. **Image-backed mockup:** closest at a glance but makes paper and controls non-native and fails the requirement that references are direction, not static backgrounds.

## Visual interpretation

The four supplied images contain a general office view, two Reception/workbench views and an entry view. The Reception/workbench images guide paper, clipboard, desk, progress and mission composition; other wording drawn into all images is reference content, not additional instructions. Their office graphics do not authorize changes to the approved office art.

## Behavior

Mission copy shows what to do, why the filed evidence matters, and the next action. The next action tracks the active evidence field, selected fragment, decision tool and registered state. All existing selection, correction, decision and review controls remain the source of truth. A linked citation changes the folder contents and visual state. Registration changes the draft stamp to a registered stamp and presents the existing saved evidence/decision readonly.

## Validation

Add E2E assertions for the mission, state changes, desktop visual surfaces and mobile layout/actions; preserve existing Familiarization, Practice, keyboard and touch coverage. Capture new evidence in its own audit directory so historical captures are not overwritten. Run unit tests, the complete E2E suite, typecheck and build. Keep human gameplay approval pending.
