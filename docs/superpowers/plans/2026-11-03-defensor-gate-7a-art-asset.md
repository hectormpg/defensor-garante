# Gate 7A — Anclaje del arte aprobado y primer corte 3D

> **Modo de ejecución recomendado:** Native, con commits pequeños y verificación de regresiones. Partir de `feat/mesa-1` en `e5496e8a780d3ae8ceda42d366bfd049038d7d3f` o del HEAD más reciente si cambió legítimamente. No tocar `spike/triplex-office`.

**Objetivo:** fijar la referencia maestra en Git y comenzar la implementación 3D real del diseño aprobado sin cambiar funcionalidad.

**Stack:** React + TypeScript + Vite + R3F + Three.js. Triplex `DEFER`.

**Spec:** `docs/specs/2026-11-03-defensor-art-lock-office-v1.md`.

## Task 1 — Congelar referencia en repo

- [x] Verificar SHA-256 del PNG con `Get-FileHash docs/art/reference/defensor-garante-office-v1.png -Algorithm SHA256`.
- [x] Comprobar que coincide exactamente con el manifiesto. Si no coincide, DETENER y recuperar el original, sin regenerarlo.
- [x] Incorporar PNG, manifiesto, spec y plan en un commit `docs(art): lock approved mesa 1 office reference` (`8a6cc41`).
- [x] Registrar la referencia en el archivo de dirección artística vigente y la ruta en la documentación principal, sin reemplazar el arte.

## Task 2 — Revisar el layout existente contra el arte

- [x] Inspeccionar `OFFICE_SCENE_LAYOUT`, `OfficeSceneContent`, `OfficeEnvironment`, `OfficeObjects`, `OfficeHotspots` y `OfficeCameraRig`.
- [x] Elaborar tabla de correspondencia objeto/ID/posición/asset objetivo, SIN inventar IDs nuevos: `docs/art/evidence/gate-7a-desk-comparison.md`.
- [x] Identificar qué geometrías actuales son placeholders y las distancias relativas que habrá que cambiar.
- [x] Guardar screenshot de baseline actual separado de la referencia en `docs/art/evidence/office-before.png`.
- [x] Verificar tests de identidad funcional de los seis hotspots.

## Task 3 — Primer asset vertical slice sin rediseñar

- [x] Empezar por la **mesa central** (objeto protagonista) y su composición cercana: madera, lámpara y carpetas; no sustituir de golpe los seis objetos.
- [x] Verificar disponibilidad de Blender. No está instalado; se prepararon geometrías/materiales R3F, sin pipeline alterno ni GLB.
- [x] Integrar el asset en la escena R3F y mantener el mismo hotspot funcional de la mesa.
- [x] Capturar render 4:3 y compararlo con la referencia maestra: cámara, escala, legibilidad y materiales.
- [x] Ejecutar tests focalizados y build. No agregar fake escudos.

## Task 4 — Criterio de continuación

- [x] Demostrar con captura antes/después que la mesa se acerca visiblemente al arte aprobado.
- [x] Confirmar que Golden, Foundational, cámara y fallback no cambian.
- [x] No implementar los otros cinco assets ni la arquitectura decorativa completa sin revisar el primer vertical slice 3D.
- [x] Reportar gaps concretos de modelado, herramientas y assets oficiales en `docs/art/evidence/gate-7a-desk-comparison.md`.

## Verificación final

`npm test`; `npm run typecheck`; `npm run build`; `npm run test:e2e`; `git diff --check`; `git status --short`.

**Estado esperado:** `ART_REFERENCE_LOCKED=PASS`, `DESK_VERTICAL_SLICE=PASS|BLOCKED`, `REGRESSION=PASS`.

**No objetivos:** nuevas pantallas/casos, scoring, avatar definitivo, animaciones complejas, Triplex, optimización cosmética del chunk 3D, escudos inventados o nuevos renders de concepto.
