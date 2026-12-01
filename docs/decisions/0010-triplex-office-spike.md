# 0010 — Triplex Office Spike

**Date:** 2026-11-03
**Branch:** `spike/triplex-office`
**Base:** `e01cdf088bef3c7fb87e848ba22c3c35bf1a1bf1`

## Triplex verdict

**DEFER**

The official extension installed and the existing scene source opened in VS Code, but this execution environment has no interactive desktop controls for invoking Triplex's CodeLens or manipulating its visual editor. No visual edits were performed through Triplex. Installation alone is not evidence of editing value.

## Environment

- VS Code extension: `trytriplex.triplex-vsce` **0.72.5**, installed from the official Visual Studio Marketplace.
- React **19.3.1**
- `@react-three/fiber` **9.8.2**
- Three **0.186.1**
- `@react-three/drei` **10.7.9**
- Vite **8.3.5**
- The Triplex renderer manifest declares peers `@react-three/fiber >=8.0.0`, `react >=18.0.0`, `react-dom >=18.0.0`, and `three >=0.153.0`; the installed app versions satisfy those ranges. No official Vite compatibility matrix was found, so Triplex/Vite 8 integration remains unverified.
- App dependencies were restored with `npm ci` from the existing lockfile. No Triplex package dependency, Vite config, or lockfile change was made.
- Official references: [VS Code setup](https://triplex.dev/docs/get-started/vscode), [pre-existing projects](https://triplex.dev/docs/get-started/starting-a-project/pre-existing-project), [Triplex repository](https://github.com/pmndrs/triplex), [0.72.5 release](https://github.com/pmndrs/triplex/releases/tag/v0.72.5), [renderer peer manifest](https://github.com/pmndrs/triplex/blob/main/packages/renderer/package.json).

## Changes tested

- Created this spike worktree at the required Gate 6A base.
- Installed the official Triplex extension and opened `src/features/mesa1/ui/OfficeSceneContent.tsx` in VS Code using the CLI.
- The environment did not permit using the Triplex CodeLens or its visual controls. **Visual edits performed: 0/7.** No source file was edited through Triplex or manually to simulate an edit.
- Ran `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:e2e`. Playwright used the isolated Vite server on port 4176.
- Ran `git diff --check`.

## What worked

- The extension installed at the exact requested version.
- The actual exported `OfficeSceneContent` source was opened in VS Code; no template project or second office was created.
- Existing app verification passed: **335/335 unit tests**, typecheck, build, and **15/15 E2E**. The E2E suite exercised Product Entry, Golden, Foundational, six office actions, WebGL rendering, and the 2D fallback.

## What failed

- The default Playwright server attempts on port 4173 returned pages without the app entry point in this worktree. Running the same 15-test suite against a separately started Vite server on port 4176 passed; no application source change was required.

- This environment has no interactive editor control to invoke **Open File in Triplex**, inspect the rendered component, or move and save scene elements. The CLI can open the TSX file but cannot operate its CodeLens or visual controls.
- Because no visual edit could be made, saving editor changes, dynamic component handling, and Triplex/React 19 + Vite 8 runtime integration were not verified.

## Generated/modified code quality

No code was generated or modified by Triplex. The application source, dependencies, and Vite configuration remain unchanged in this spike. Code quality of Triplex-authored changes is therefore **not verified**.

## Hotspot impact

No Triplex transform was applied. The existing hotspot regression suite passed, but whether Triplex preserves hotspot IDs when moving rendered objects remains **not verified in the editor**.

## Camera impact

No Triplex camera edit was applied. The existing directed-camera tests and E2E coverage passed. Editing camera framing in Triplex and retaining the directed runtime behavior remains **not verified in the editor**.

## Bundle/build impact

Build passed. Output remains at the Gate 6A baseline: initial JS **388.56 kB raw / 113.02 kB gzip**; lazy OfficeScene chunk **920.25 kB raw / 244.25 kB gzip**. The existing >500 kB warning remains. No Triplex package or build configuration was introduced.

## Workflow impact

No productivity time was measured because the visual editor could not be operated. The observed CLI path only opened the source file; it did not provide an `edit → visualize → adjust` cycle. No claim of workflow improvement is made.

## R3F visual iteration (separate from Triplex verdict)

After the editor investigation, a small visual iteration was made directly in TSX to test whether centralizing the scene's presentational values improves the composition. These changes are **not Triplex edits**: Triplex visual edits remain **0/7**, code/editor synchronization remains **NOT VERIFIED**, and the Triplex verdict remains **DEFER**.

### Existing properties and centralized controls

- **Desk:** object center `[-1.05, 0.01, 0.35]`; avatar landing `[1.2, 0, 0.35]`; directed camera position `[0.2, 2.4, 3.4]`, target `[-1.05, 1.1, 0.35]`. Desk top is `1.6 × 0.12 × 1`, legs `0.12 × 0.86 × 0.12`.
- **Request tray / INBOX:** object center `[-3.2, 0.58, 2]`; avatar `[-2.05, 0, 2.15]`; camera `[-4.5, 2.7, 4.6]` targeting `[-3.2, 1.05, 2]`. Tray box is `0.48 × 0.08 × 0.32`.
- **Directory / AREA_DIRECTORY:** object center `[2.75, 0.58, 1.65]`; avatar `[1.55, 0, 2.25]`; camera `[4.1, 2.5, 4.2]` targeting `[2.75, 1.05, 1.65]`.
- **Archive:** object center `[-3.55, 0.58, -1.9]`; avatar `[-2.25, 0, -1.45]`; camera `[-4.8, 2.5, -0.1]` targeting `[-3.55, 1.05, -1.9]`.
- **Library:** object center `[3.45, 0.58, -1.9]`; avatar `[2.15, 0, -1.4]`; camera `[4.7, 2.5, 0]` targeting `[3.45, 1.05, -1.9]`.
- **Output:** object center `[0.15, 0.58, -3.25]`; avatar `[0.5, 0, -2]`; camera `[1.6, 2.6, -5.1]` targeting `[0.15, 1.05, -3.25]`.
- **Avatar overview:** `[1, 0, 0.6]`; station-specific facings remain in the same presentation layout and the existing automatic transition remains in `AvatarRig`.
- **Lighting:** ambient `1.05`, `#fffdf8`; key light at `[-3.5, 7, 5]`, intensity `2.05`, `#fff7e9`; background `#eeeae1`.
- **Camera overview:** `[4.5, 6.8, 10.5]`, target `[0, 0.45, 0]`, FOV `39`.
- Storage/station box dimensions are centralized alongside desk, tray, and output bundle dimensions. Object rotation and scale remain Three.js defaults; no generic transform editor was added.

### Visual comparison

Both captures use the same 1440 × 900 browser viewport and the same practice-office entry. The after view places all six stations more evenly within the directed overview, moves the desk left of the avatar, and uses warmer lighting. The existing room and stylized primitives remain; this is a moderate composition adjustment, not a redesign.

| Before | After |
| --- | --- |
| ![Office before](evidence/0010-office-before.png) | ![Office after](evidence/0010-office-after.png) |

### Architecture and regression evidence

- `OFFICE_SCENE_LAYOUT` is now the single presentation source for overview, station object positions, avatar landing poses/facings, and directed camera poses. The controller still consumes only the stable interaction IDs; visual positions do not enter gameplay state.
- The six hotspot IDs are unchanged. A characterization test checks each avatar landing point is clear of its station and all stations remain within the room bounds. Existing E2E covers all office actions, directed camera transitions, renderer presence, and the reduced-motion 2D fallback.
- A test initially exposed the stale desk camera target after moving its presentation object. Updating the camera target to the moved desk restored the expected composition; automated behavior remains driven by the existing camera rig.
- Final verification: **336/336 unit tests**, typecheck, build, and **15/15 E2E** passed. The final E2E run used an isolated Vite port and four workers after a prior overlapping run caused timeouts. Product Entry, Golden Evaluation, Foundational Evaluation, Triplex flows, six office actions, and 2D fallback passed.
- Build output: initial JavaScript remains **388.56 kB raw / 113.02 kB gzip**; OfficeScene is **920.76 kB raw / 244.42 kB gzip**, a **0.51 kB raw** increase from the recorded baseline. The existing large-chunk warning remains.
- Screenshot generation confirmed WebGL rendering. No Triplex-controlled property editing, TSX synchronization, or productivity timing was measured.

### Composition recommendation

The before/after comparison showed a clearer overview and separated the avatar from the desk. This manually authored R3F composition was reviewed and cherry-picked separately into `feat/mesa-1`. That integration contains no Triplex tooling or Triplex-authored edits, so the Triplex adoption verdict remains **DEFER** pending interactive visual edits on existing components.

## Recommendation

Keep Triplex adoption **DEFER**. To complete the evidence, an operator with interactive VS Code access should open `OfficeSceneContent` using the **Open in Triplex** CodeLens and try all seven trials: desk position, inbox tray position, archive position, library position, avatar position, one lighting property, and camera framing or pose. Save at least three actual visual edits through Triplex and inspect the TSX diff. For each target, record whether dynamic properties can be edited; document any limitation and do not change gameplay logic to expose a property. Then run build, typecheck, hotspot, camera, and fallback checks. Do not integrate Triplex tooling or Triplex-authored changes before that evidence is reviewed.
