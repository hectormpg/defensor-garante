# Gate 6 Office Scene Preparation and Triplex Spike Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement Gate 6A task-by-task. Gate 6B is a separate experiment in its own worktree and must not be merged automatically.

**Goal:** Prepare the current Mesa 1 office for visual editing with a small presentation-only refactor, fix the directly related shadow deprecation, and evaluate Triplex in an isolated spike before recommending GO, NO-GO, or DEFER.

**Architecture:** Gate 6A separates the 3D environment, object visuals, stable-ID hotspots, and directed camera while retaining the current office and interaction flow. It also moves 3D pose data out of the domain interaction transition so gameplay depends on semantic point IDs rather than coordinates. Gate 6B opens the shared R3F scene in Triplex on a branch from the green Gate 6A commit; all scene edits remain isolated until an ADR records the evidence and verdict.

**Tech Stack:** React 19.3.1, TypeScript 7.0.2, Vite 8.3.5, Three 0.186.1, `@react-three/fiber` 9.8.2, `@react-three/drei` 10.7.9, Vitest 5.0.5, Playwright 1.64.1. Triplex for VS Code 0.72.5 is evaluated only in Gate 6B and is not an application dependency.

**Spec:** The approved Gate 6 brief supplied in the user request dated 2026-11-03. There is no separate local design document for this gate.

## Global Constraints

- Do not install or configure Triplex until Gate 6A is green and the spike worktree exists.
- Keep Triplex changes on `spike/triplex-office`; do not merge them into `feat/mesa-1` during this plan.
- Keep progression, eligibility, attempts, decisions, controllers, and persistence in the existing domain/application path. Presentation components may consume stable interaction IDs and render their current availability.
- Triplex may edit transforms, composition, lighting, and framing. It does not own game state or gameplay behavior.
- Preserve the six interaction IDs, their callbacks, the directed camera, the reduced-motion behavior, and the current 2D fallback.
- Do not change camera timing/easing, avatar model/rig, case content, evaluator/scoring, or product entry.
- Do not add Blender/GLB assets, glTF tooling, Theatre.js, Howler, postprocessing, WebGPU, new shaders, final textures, or a new office.
- Do not upgrade React, Three, R3F, Drei, Vite, or other packages without evidence that the current versions prevent the required behavior.
- Keep the app Vite configuration independent from Triplex. Triplex is a development editor, not a production plugin or runtime dependency.
- Gate 6A must be green before creating or starting Gate 6B.

## Review Focus

1. **A moved hotspot changes its functional identity.** Keep `InteractionPointId` as the stable key and assert the same ID reaches the callback in `OfficeScene.test.tsx`, `FallbackOffice.test.tsx`, and `interactionGraph.test.ts` (Tasks 2–3).
2. **Extracting the camera changes its directed target or transition.** Preserve the overview and per-point camera poses, the current `useFrame` interpolation, and the existing 520 ms interaction scheduler; cover the camera component and run the existing office and E2E flows (Tasks 1 and 4–6).
3. **The 2D fallback loses parity with the 3D office.** Preserve its six named actions, stable IDs, and stage availability; run fallback unit tests and the reduced-motion/fallback E2E (Tasks 1, 3, and 6).
4. **Triplex creates a second visual source of truth.** Open the same exported R3F content used by `OfficeScene`; reject a separate scene or duplicated office model during spike review (Tasks 3 and 9).
5. **Triplex tooling leaks into production/build.** Keep its installation out of `package.json`, `package-lock.json`, and `vite.config.ts`; inspect the spike diff and run build/typecheck (Tasks 8 and 10).

## Baseline and Repository Findings

### Gate 6 starting point

- Branch: `feat/mesa-1`.
- HEAD before this plan: `e639b13978de876e46657dd1869a038a997e251e` (`test(mesa1): verify foundational evaluation selector`).
- `git status --short` was empty and `git diff --check` passed before creating this plan. The worktree was clean before Gate 6.
- Unit tests: **332 PASS** across 60 files.
- E2E: **15/15 PASS**, including Product Entry, Golden Evaluation, and Foundational Evaluation.
- Typecheck: PASS. Build: PASS. Build still reports the existing OfficeScene chunk-size warning.

### Current 3D architecture

- `src/features/mesa1/ui/OfficeScene.tsx` is the R3F/DOM boundary. It owns `<Canvas>`, the six-button accessible point menu, selection gating, the transition scheduler, the camera and avatar `useFrame` components, room geometry, point-object meshes, and the active-point marker.
- `OfficeRoom` currently composes the camera, room shell/lights, point objects, and avatar. `OfficePointObject` combines mesh visuals with click handling. Both are private nested components; Triplex’s current docs say only exported components can be opened directly.
- `src/features/mesa1/ui/officePresentation.ts` already contains the overview pose and object/avatar/camera overrides. The default object position is currently derived from an avatar position, so visual coordinates are not yet a standalone presentation catalog.
- `src/features/mesa1/content/interactionPoints.ts` defines the six stable IDs, labels and purposes, but also stores avatar/camera positions and avatar facing. `src/features/mesa1/domain/interactionGraph.ts` copies those presentation coordinates into `DirectedTransition`. This is a real boundary leak: domain selection needs `from`/`to` IDs; R3F owns the coordinates.
- `Mesa1Experience.handlePointSelected` enforces stage availability and opens the selected task. `OfficeScene` also checks the supplied available IDs before starting a visual transition. Gate 6 must retain both safeguards and must not move progression into R3F.
- `src/features/mesa1/ui/InteractionOverlay.tsx` owns the 520 ms transition scheduler and reduced-motion immediate path. No timing or easing changes are planned.
- `src/features/mesa1/ui/StylizedAvatar.tsx` owns the current procedural avatar. The movement rig is a small private component in `OfficeScene.tsx`; keep it there unless extraction proves necessary. The `avatarFacing` field is not currently read by the R3F avatar.
- `src/features/mesa1/ui/FallbackOffice.tsx` renders the same stable IDs as a 2D room map. Its visual zones are keyed by ID and its controls call the same typed interaction callback.
- Existing protections include `OfficeScene.test.tsx` (six semantic controls, emitted ID, transition start, locked points, overview framing), `FallbackOffice.test.tsx` (six IDs, callback parity, availability), `interactionGraph.test.ts` (transition semantics), `Mesa1Experience.test.tsx`, and Playwright’s WebGL/2D fallback coverage. Do not duplicate these tests without a specific uncovered regression.
- Both `DirectedCamera` and `AvatarRig` call `useFrame` continuously while mounted. They keep applying interpolation even after the target is visually reached. No performance change is planned: there is no measured cost, and changing the loops risks altering motion.

### Deprecations and bundle baseline

- **PCFSoftShadowMap origin:** `OfficeScene.tsx` currently uses `<Canvas shadows>`. In the installed R3F 9.8.2 development build, `node_modules/@react-three/fiber/dist/events-0dab3c53.cjs.dev.js` maps boolean `shadows={true}` to `THREE.PCFSoftShadowMap`. Three 0.186.1 then warns in `node_modules/three/src/renderers/webgl/WebGLShadowMap.js` and falls back to `PCFShadowMap`. R3F explicitly supports `shadows="percentage"`, which maps to `PCFShadowMap`; Gate 6A should select that supported mode without changing light placement/intensity. Verify the image because the rendered result should remain equivalent to the current fallback.
- **THREE.Clock origin:** there is no project-side `new Clock()` call. The R3F development bundle creates `new THREE.Clock()` in its root store (`events-0dab3c53.cjs.dev.js`, around line 1232); Three’s `Clock` constructor emits the deprecation warning (`three/src/core/Clock.js`, around line 61). Classification: **B — indirect use by R3F**, not project use and not an unidentified caller. During Gate 6A, try to capture a runtime development stack while mounting the office; retain the exact R3F source call as evidence if the editor/browser console does not expose a useful stack. Do not suppress the warning or upgrade packages for this warning alone; record it as upstream debt.
- `vite.config.ts` only installs the React plugin and Vitest config; no scene-specific bundle plugin or accidental Triplex import exists.
- Latest baseline production build: initial JS `dist/assets/index-ClKK-FtD.js` **389.25 kB raw / 113.27 kB gzip**; lazy OfficeScene chunk `dist/assets/OfficeScene-BZV4aDBT.js` **919.28 kB raw / 244.01 kB gzip**. The latter contains the Three/R3F scene code and exceeds Vite’s 500 kB warning threshold. It is intentionally lazy-loaded by `Mesa1Experience`; no accidental import was found. This warning is not a blocker and does not justify splitting Three.js artificially.

### Triplex documentation and compatibility research

Consulted official Triplex documentation and release/package metadata on 2026-11-03:

- The latest release listed by the official repository is **Triplex for VS Code 0.72.5**: [release](https://github.com/pmndrs/triplex/releases/latest), [extension manifest](https://github.com/pmndrs/triplex/blob/main/apps/vscode/package.json).
- The official [VS Code install/open guide](https://triplex.dev/docs/get-started/vscode) installs the editor extension from the Marketplace and opens exported React components through CodeLens or the command palette. The [pre-existing project guide](https://triplex.dev/docs/get-started/starting-a-project/pre-existing-project) says existing projects can be opened directly and Triplex reports missing required dependencies.
- Triplex renders components in isolation. If a component depends on external context/state or required props, the official [scene guide](https://triplex.dev/docs/building-your-scene/scene) recommends making it self-contained, opening an appropriate child component, adding a provider, or supplying defaults. Only exported components can be opened. This supports exporting the shared R3F composition with preview defaults rather than building a parallel scene.
- Triplex’s official [props guide](https://triplex.dev/docs/api-reference/props) exposes tuple positions as three numeric controls; the [scene guide](https://triplex.dev/docs/building-your-scene/scene) documents transform controls, and the [UI guide](https://triplex.dev/docs/building-your-scene/ui-glossary) says Save writes visual changes back to the component source. Confirm the current R3F expression-based transforms work in the spike instead of assuming every visual node is editable.
- The official renderer package manifest declares peers `@react-three/fiber >=8`, `react >=18`, `react-dom >=18`, and `three >=0.153`: [renderer manifest](https://github.com/pmndrs/triplex/blob/main/packages/renderer/package.json). Repo versions R3F 9.8.2, React 19.3.1, and Three 0.186.1 satisfy these ranges. Triplex documents support for existing projects, but it publishes no Vite compatibility matrix; Vite 8.3.5 remains an integration question for the isolated spike. The extension’s own manifest uses Vite 6.3.5 internally; this is not evidence that the app must downgrade or alter its Vite config.
- `.triplex/config.json` is optional according to the official [config reference](https://triplex.dev/docs/api-reference/config-options). Do not add one unless the isolated spike demonstrates it is needed to scope files or provide preview context.

## Gate 6A — Office preparation

### Task 1: Capture Gate baseline and scene characterization

**Files:** Inspect `src/features/mesa1/ui/OfficeScene.tsx`, `officePresentation.ts`, `StylizedAvatar.tsx`, `InteractionOverlay.tsx`, `FallbackOffice.tsx`, `Mesa1Experience.tsx`, `src/features/mesa1/ui/OfficeScene.test.tsx`, `src/features/mesa1/ui/FallbackOffice.test.tsx`, `src/features/mesa1/ui/Mesa1Experience.test.tsx`, `src/features/mesa1/ui/InteractionOverlay.test.tsx`, `src/features/mesa1/domain/interactionGraph.test.ts`, the existing Mesa 1 E2E specs under `tests/e2e/`, `vite.config.ts`, `package.json`, and `package-lock.json`. Do not modify production files in this task.

**Interfaces:** Record current stable point IDs, current scene props, camera pose helpers, `OfficeScene` callback contract, reduced-motion behavior, and fallback callback contract. Save a before screenshot of the rendered office under `test-results/gate6-office-before.png` for local visual comparison; do not commit it.

**RED:** None. Existing behavior is implemented and already has characterization coverage; do not manufacture a failing test.

- [ ] Re-run the focused existing office/domain tests and record the already verified baseline versions, HEAD, test counts, and bundle output in the task notes.
- [ ] Capture the same 3D office view that will be used after the shadow fix; include the 2D fallback screenshot only if the existing E2E cannot make that state visible reliably.
- [ ] Verify the local screenshot and note whether the two frame callbacks continue after convergence; do not change them.
- [ ] **Verify:** `npm test -- src/features/mesa1/ui/OfficeScene.test.tsx src/features/mesa1/ui/FallbackOffice.test.tsx src/features/mesa1/domain/interactionGraph.test.ts`
- [ ] **Commit:** none; this task records evidence only.

### Task 2: Keep visual poses out of the domain interaction transition

**Files:** Modify `src/features/mesa1/domain/interactionGraph.ts`, `src/features/mesa1/domain/interactionGraph.test.ts`, `src/features/mesa1/content/interactionPoints.ts`, and `src/features/mesa1/ui/officePresentation.ts`; update `src/features/mesa1/ui/OfficeScene.test.tsx` only for the resulting presentation helper contract.

**Interfaces:** Keep `InteractionPointId` derived from the canonical six IDs. Narrow `DirectedTransition` to `{ from: InteractionPointId; to: InteractionPointId }`. Add a presentation-only record keyed by those IDs for current object, avatar, and camera poses; keep the existing `getOfficeObjectPosition`, `getOfficeAvatarPosition`, `getOfficeCameraPose`, and overview helper behavior and values.

- [ ] **RED:** Assert an exact ID-only transition from `INBOX` to `DESK`; this should fail against the current transition that carries 3D coordinates. Characterize current per-point visual helper values before relocating them.
- [ ] **Verify RED:** `npm test -- src/features/mesa1/domain/interactionGraph.test.ts src/features/mesa1/ui/OfficeScene.test.tsx`
- [ ] Move the current vectors from the content/domain interaction graph to the presentation mapping without changing their values or the visible office. Keep semantic labels/purposes available to the 2D fallback.
- [ ] **GREEN:** Re-run both focused test files and the `FallbackOffice` test. Confirm gameplay code receives only stable IDs and no progression logic moved to UI.
- [ ] **Commit:** `refactor(office): keep scene geometry out of interaction state`.

### Task 3: Extract environment, visuals, hotspots, and an editor-openable scene root

**Files:** Create `src/features/mesa1/ui/OfficeEnvironment.tsx`, `OfficeObjects.tsx`, `OfficeHotspots.tsx`, and `OfficeSceneContent.tsx`; modify `OfficeScene.tsx` and existing `OfficeScene.test.tsx`/`FallbackOffice.test.tsx` only where needed.

**Interfaces:**

- `OfficeEnvironment(): React.JSX.Element` owns only room shell, floor, walls, window/rug, background, and base lights.
- `OfficeObjects({ pointId, activePoint, available }): React.JSX.Element` owns point-object geometry/materials/active marker and receives an ID; it does not decide stage availability or progression.
- `OfficeHotspots({ activePoint, availablePoints, onSelectPoint }): React.JSX.Element` maps the canonical IDs to clickable 3D wrappers. Each wrapper is keyed by `pointId`, not position, and emits that same typed ID.
- Export `OfficeSceneContent` as the R3F-only composition consumed by the production `OfficeScene` Canvas and directly openable by Triplex. It composes the shared environment, visuals/hotspots, and existing avatar rig; it does not create another Canvas, controller, or scene. Give only editor-preview props safe defaults: no-op selection, overview (`activePoint=null`), all IDs available, and the current Mesa 1 avatar appearance. Production `OfficeScene` continues to pass its real props.
- `OfficeScene` remains the DOM/Canvas shell and owns only visual transition scheduling, accessible navigation controls, and forwarding the selected ID to the existing `Mesa1Experience` callback.

- [ ] **RED:** No new RED for moving existing markup. Before changing structure, confirm existing tests cover all six IDs, callback identity, locked hotspots, transition scheduling, and fallback parity; add a focused identity assertion only if one of these is absent.
- [ ] **Implement:** Move only the responsibilities listed above. Keep the 2D menu and `FallbackOffice` intact. Do not duplicate the office, add visual state to the domain, or expand the number of interaction points.
- [ ] **Verify:** `npm test -- src/features/mesa1/ui/OfficeScene.test.tsx src/features/mesa1/ui/FallbackOffice.test.tsx src/features/mesa1/ui/Mesa1Experience.test.tsx`; then open `OfficeSceneContent` locally and verify it renders the same shared R3F content.
- [ ] **Commit:** `refactor(office): separate visual scene responsibilities`.

### Task 4: Isolate the directed camera without changing motion

**Files:** Create `src/features/mesa1/ui/OfficeCameraRig.tsx` and `OfficeCameraRig.test.tsx`; modify `OfficeSceneContent.tsx` and `OfficeScene.tsx` to consume it.

**Interfaces:** `OfficeCameraRig({ targetPoint }: { readonly targetPoint: InteractionPointId | null }): null`. It consumes only the presentation pose helpers and R3F camera; it does not consume progression, decisions, or controllers. Keep `AvatarRig` and `StylizedAvatar` as they are unless the composition cannot render without an extraction.

- [ ] Characterize the existing camera callback during the move: overview/per-point target selection, `camera.position.lerp` with factor `1 - Math.exp(-delta * 5)`, and `camera.lookAt` must remain identical. Do not introduce a failing test for already present behavior before establishing the current values.
- [ ] Move `DirectedCamera` unchanged to `OfficeCameraRig.tsx`; do not change the 520 ms scheduler, the camera pose values, user controls, or motion curves.
- [ ] **Verify:** `npm test -- src/features/mesa1/ui/OfficeCameraRig.test.tsx src/features/mesa1/ui/OfficeScene.test.tsx src/features/mesa1/ui/InteractionOverlay.test.tsx`; manually compare the before/after focused camera view.
- [ ] **Commit:** `refactor(office): isolate the directed camera rig`.

### Task 5: Replace the removed shadow mode and record the Clock caller

**Files:** Modify `src/features/mesa1/ui/OfficeScene.tsx` and `src/features/mesa1/ui/OfficeScene.test.tsx`. No dependency files or general lighting values change.

**Interfaces:** Pass R3F’s supported shadow mode through Canvas: `shadows="percentage"` (mapped by installed R3F to `THREE.PCFShadowMap`). Keep all current light settings.

- [ ] **RED:** Assert the Canvas receives `shadows="percentage"`; it currently receives boolean `true`.
- [ ] Change only the Canvas shadow mode. Capture the same office view and compare with Task 1’s screenshot; current Three behavior already substitutes `PCFShadowMap`, so the image should remain materially the same.
- [ ] Capture a development-console stack for the `THREE.Clock` warning while mounting the office if available. Confirm the installed R3F store’s `new THREE.Clock()` call and the Three warning source. Record classification **B** and leave this warning documented as dependency debt; do not suppress it or upgrade Three/R3F/Drei.
- [ ] **Verify:** `npm test -- src/features/mesa1/ui/OfficeScene.test.tsx`; visually compare the screenshot; `npm run typecheck`; `npm run build`.
- [ ] **Commit:** `fix(office): select supported percentage shadows`.

### Task 6: Close Gate 6A with the full regression

**Files:** Existing suites under `src/**/*.test.ts`, `src/**/*.test.tsx`, and `tests/e2e/*.spec.ts`; no unrelated source changes. If a test failure requires a fix, keep it in the specific preceding task’s files.

**Interfaces:** Gate 6A’s public behavior remains the existing `OfficeScene` props, the six typed `InteractionPointId` callbacks, the current evaluation progression, and the 2D fallback.

- [ ] Run `npm test`, `npm run typecheck`, `npm run build`, `npm run test:e2e`, and `git diff --check`.
- [ ] Confirm Product Entry, Golden Evaluation, and Foundational Evaluation; unit tests remain at least 332 and all 15 existing E2E tests pass (or report the higher total if a useful test was added).
- [ ] Confirm build changes are limited to the expected minimal refactor; do not optimize the 919.28 kB scene chunk unless an accidental import was discovered.
- [ ] Commit any remaining scoped fix; then require a clean `feat/mesa-1` worktree and record the exact green HEAD. Do not create the spike before this point.

## Gate 6B — Isolated Triplex spike

### Task 7: Create the spike worktree from the green Gate 6A HEAD

**Files:** Git metadata only; do not modify `feat/mesa-1`.

**Interfaces:** New branch `spike/triplex-office` starts at the recorded Gate 6A green commit and has worktree path `../spike-triplex-office` relative to `feat/mesa-1`.

- [ ] Run `git worktree add ..\spike-triplex-office -b spike/triplex-office <GATE6A_GREEN_SHA>` only after Task 6 passes and `feat/mesa-1` is clean.
- [ ] Verify the new worktree’s branch and HEAD match the recorded SHA; verify the original `feat/mesa-1` branch remains at the same clean Gate 6A commit.
- [ ] **Commit:** none; this task creates an isolated worktree.

### Task 8: Install Triplex for the isolated experiment

**Files:** VS Code/Cursor/Windsurf extension installation. Create `.triplex/config.json` only if the current extension requires file scoping or preview providers; keep any such config inside the spike worktree.

**Interfaces:** Install Marketplace extension `trytriplex.triplex-vsce` at the researched release **0.72.5** in the development editor. Do not add Triplex to the application dependency graph or change `package.json`, `package-lock.json`, or `vite.config.ts`.

- [ ] Install/enable the extension from the official Marketplace and open the spike worktree.
- [ ] Use CodeLens/Command Palette to open the exported `OfficeSceneContent`; confirm Triplex renders that same R3F composition, and note any required preview props/config.
- [ ] If the spike worktree lacks application `node_modules`, restore only the existing locked app dependencies (`npm ci`); do not install Triplex as an app package.
- [ ] **Verify:** editor lists and opens `OfficeSceneContent`; `git diff -- package.json package-lock.json vite.config.ts` remains empty.
- [ ] **Commit:** none unless an optional `.triplex/config.json` is required; if created, include it in the first spike evidence commit.

### Task 9: Perform the seven visual edit trials

**Files:** In `spike/triplex-office` only: the Gate 6A `OfficeEnvironment.tsx`, `OfficeObjects.tsx`, `OfficeHotspots.tsx`, `OfficeSceneContent.tsx`, `OfficeCameraRig.tsx`, and `officePresentation.ts` as necessary. No app/domain changes to make Triplex succeed.

**Interfaces:** Work through the actual scene components and their transforms/props. Keep `InteractionPointId` as the hotspot key and the original callback path. Save each visual trial back to its existing source component; do not make a second scene or keep an editor-only duplicate.

- [ ] Try editing the desk, inbox tray, archive, library, avatar position, one existing light, and camera framing/position. Record each before/after transform and whether the visual control wrote the intended source change.
- [ ] Make at least three real, reversible visual edits through Triplex and save them into the spike worktree. Use small changes that demonstrate composition rather than redesigning the room.
- [ ] Record each `edit → visualize → adjust` cycle and compare it with the current source/browser workflow. Note when `useFrame` or computed transforms prevent direct editing; do not work around that by moving gameplay ownership into the editor.
- [ ] Verify the editor changed the shared source, the diff remains readable, and the production `OfficeSceneContent` uses that exact source.
- [ ] **Commit:** `spike(triplex): record office visual editing trial` (experimental; not merged).

### Task 10: Verify the spike runtime and score the value

**Files:** Spike worktree source and tests; no changes to `feat/mesa-1`.

**Interfaces:** Same office callbacks, camera poses, visual records, R3F fallback, and `OfficeSceneContent`; no Triplex-only source of truth.

- [ ] Run `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:e2e` in the spike worktree. Record any changed test counts and compare build output with the Gate 6A baseline.
- [ ] Confirm all six hotspots still select the same IDs, the directed camera still opens the selected station, and `FallbackOffice` still renders and routes all six controls.
- [ ] Confirm the visual edits have not introduced a new camera mode, free camera, movement controls, progression logic, or production dependency/configuration.
- [ ] Score each GO/NO-GO/DEFER criterion below from the actual diff, test output, and measured editing cycle. A successful Triplex startup alone is insufficient evidence for GO.
- [ ] **Commit:** `test(spike): verify office editing regressions` only if new spike-only regression tests are needed; otherwise record command output in the ADR without a test-only commit.

### Task 11: Record the verdict in an ADR

**Files:** Create `docs/decisions/0010-triplex-office-spike.md` in `spike/triplex-office` (next ADR number after current `0009`).

**Interfaces:** The ADR records the experiment’s exact extension version, app dependency versions, source changes, test/build results, and trial evidence. It does not alter the Gate 6A architecture or merge the spike.

- [ ] Include exactly these sections: `Triplex verdict` (GO / NO-GO / DEFER), `Environment`, `Changes tested`, `What worked`, `What failed`, `Generated/modified code quality`, `Hotspot impact`, `Camera impact`, `Bundle/build impact`, `Workflow impact`, and `Recommendation`.
- [ ] Apply GO only if Triplex edits existing R3F source, clearly improves composition speed, keeps one understandable visual source, preserves hotspots and directed camera, and produces no relevant build/test regression. Apply NO-GO for duplicated scenes, opaque code, strong gameplay coupling, broken interaction/camera, or tooling cost greater than the measured benefit. Apply DEFER if integration is sound but real GLB editing or current tooling/version uncertainty prevents a reliable value judgment.
- [ ] State explicitly that no final GLB/assets were part of this experiment and that changes remain on the spike branch pending a separate integration decision.
- [ ] **Commit:** `docs(decision): record office Triplex spike verdict` on the spike branch only.

## Gate 6A Definition of Done

- Environment, object visuals, hotspot identity, and camera have only the minimal presentation boundaries needed for editing.
- The domain interaction transition contains stable IDs, not 3D coordinates; all six IDs still reach the same actions.
- Camera behavior, avatar behavior, 2D fallback, and reduced-motion behavior match baseline.
- `PCFSoftShadowMap` warning is removed using an explicitly supported mode; the visual comparison is recorded.
- `THREE.Clock` caller is identified/documented as R3F dependency use, or any additional runtime evidence is recorded without an unjustified dependency upgrade.
- Unit tests PASS (at least the 332-test baseline), typecheck/build PASS, and all 15 existing E2E pass (or higher after a justified test addition).
- Product Entry, Golden, and Foundational pass. `feat/mesa-1` is clean and its green HEAD is recorded before the spike worktree is created.

## Self-review / scope check

- Gate 6A and Gate 6B are separate; no Triplex tooling runs before Gate 6A is green.
- Every requested scene trial, dependency warning, baseline, test, visual regression, GO/NO-GO/DEFER rule, and ADR field maps to Tasks 1–11.
- Gameplay logic remains in existing domain/application modules. The only domain change removes visual coordinates from an interaction transition; stable IDs and transition order remain.
- Avatar/model and camera motion are not redesigned; only the camera component is extracted unchanged.
- The fallback remains a separate 2D renderer using the same IDs/callback. No production bundle optimization or Triplex configuration is assumed.
- The experiment can be discarded by removing `spike/triplex-office`; Gate 6A remains independently green and untouched.
