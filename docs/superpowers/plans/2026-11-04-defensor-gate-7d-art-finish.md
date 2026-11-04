# Gate 7D — Acabado artístico de Defensor Garante

> Plan de implementación por tareas en el worktree actual.

**Goal:** Acercar la oficina R3F al contrato visual `DG-OFFICE-ART-LOCK-001` sin alterar la imagen maestra, estaciones ni lógica de Mesa 1.

**Architecture:** Mantener R3F/Three y `OFFICE_SCENE_LAYOUT` como origen de poses. Mejorar el avatar con geometría low-poly suave y materiales estándar, corregir solo poses/cámaras de presentación, refinar geometría/materiales locales y construir el paisaje urbano con primitivas estilizadas.

**Tech Stack:** React 19, React Three Fiber, Three.js, Vitest, Playwright.

**Spec:** `docs/specs/2026-11-03-defensor-art-lock-office-v1.md` y solicitud Gate 7D del usuario.

## Global Constraints

- No modificar `docs/art/reference/defensor-garante-office-v1.png`; SHA-256 requerido: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.
- No cambiar los seis IDs, objetos funcionales, controller, scoring, persistencia, modos Golden/Foundational, fallback 2D ni movimiento automático.
- No añadir navegación manual, personalización, Triplex, distribución nueva, logotipos inventados o monumentos identificables.
- Mantener marcadores solo en selección activa y preservar transiciones dirigidas.
- Guardar nuevas capturas bajo `docs/art/evidence/gate-7d/` y no sobrescribir evidencia Gate 7C.

## Review Focus

- El avatar oculte objetos en una pose dirigida: revisar las siete vistas seleccionadas y garantizar separación visible.
- La nueva cabeza pierda ojos/expresión por orientación de cámara: confirmar frontal, perfil y vista superior de oficina.
- Paisaje parezca un sitio real identificable o introduzca emblemas: inspección visual y búsqueda de contenido.
- Refinamientos provoquen regresión de ID, transición, fallback o legibilidad: suite existente y E2E solicitados.
- La imagen maestra cambie inadvertidamente: comparar hash antes y después.

## Files

- Modify `src/features/mesa1/ui/StylizedAvatar.tsx` y su test para silueta, rostro, ropa, brazos/manos, pantalón y zapatos.
- Modify `src/features/mesa1/ui/officePresentation.ts` y camera tests para encuadre/poses.
- Modify `src/features/mesa1/ui/OfficeEnvironment.tsx` para ventana urbana, lámparas, balance de luz y ornamentación discreta.
- Modify `OfficeDesk.tsx`, `OfficeStationGeometry.tsx`, `OfficeStorageStations.tsx`, `OfficeDocumentStations.tsx`, `OfficeDirectory.tsx` para materiales/detalles puntuales.
- Add `docs/art/evidence/gate-7d/` captures and comparison notes.

## Tasks

### Task 1: Avatar estilizado

- Replace capsule-only construction with rounded torso/jacket, head, layered swept hair, two neutral eyes and small nose/mouth, articulated sleeves/forearms/hands, beige trousers and dark shoes.
- Keep `StylizedAvatar` props compatible and leave avatar interpolation untouched.
- Add structural tests for face, hands, legs/shoes and institutional navy outfit; avoid asserting renderer pixels.
- Commit as `feat(office): refine stylized avatar model`.

### Task 2: Camera and avatar poses

- Use Gate 7C captures to shift/rotate avatar positions so the active station stays unobscured, while keeping presentation pose outside the scene domain.
- Reframe each directed camera to include full furniture where possible; preserve interpolation and overview 4:3 framing.
- Add pose/clearance assertions and update camera pose expectations.
- Commit as `fix(office): keep stations clear in directed views`.

### Task 3: Materials, lighting and window scene

- Apply restrained tonal wood variation, rounded/less rigid edge details and metallic gold response to existing objects.
- Add small printer and filing details without replacing silhouettes or adding hotspots.
- Add warm non-photographic city layers behind the arched window using generic rooftops/buildings only; do not draw recognizable landmarks, crests or logos.
- Soften shadow contrast and tune warm lighting while retaining legibility.
- Commit as `feat(office): warm materials and window backdrop`.

### Task 4: Capture and verification

- Capture office overview, avatar, desk, archive, directory, library and output at 4:3 through the live WebGL flow.
- Compare captures to Gate 7C and master; document improvements and remaining differences honestly.
- Verify reference hash, then run `npm test`, `npm run typecheck`, `npm run build`, `npm run test:e2e`, `git diff --check`.
- Commit evidence/report separately. Do not modify or stage user-provided untracked package content.

## Approach

Use incremental React Three Fiber geometry/material refinements, since the current office already provides all required station forms and interaction wiring. Replacing furniture or importing a model would add risk and work against the Gate 7D constraint. Procedural, generic geometry is appropriate for the distant city because no licensed location asset was supplied.
