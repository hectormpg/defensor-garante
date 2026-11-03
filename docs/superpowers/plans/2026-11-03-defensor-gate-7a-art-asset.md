# Gate 7A — Anclaje del arte aprobado y primer corte 3D

> **Modo de ejecución recomendado:** Native, con commits pequeños y verificación de regresiones. Partir de `feat/mesa-1` en `e5496e8a780d3ae8ceda42d366bfd049038d7d3f` o del HEAD más reciente si cambió legítimamente. No tocar `spike/triplex-office`.

**Objetivo:** fijar la referencia maestra en Git y comenzar la implementación 3D real del diseño aprobado sin cambiar funcionalidad.

**Stack:** React + TypeScript + Vite + R3F + Three.js. Triplex `DEFER`.

**Spec:** `docs/specs/2026-11-03-defensor-art-lock-office-v1.md`.

## Task 1 — Congelar referencia en repo

- [ ] Verificar SHA-256 del PNG con `Get-FileHash docs/art/reference/defensor-garante-office-v1.png -Algorithm SHA256`.
- [ ] Comprobar que coincide exactamente con el manifiesto. Si no coincide, DETENER y recuperar el original, sin regenerarlo.
- [ ] Incorporar PNG, manifiesto, spec y plan en un commit `docs(art): lock approved mesa 1 office reference`.
- [ ] Registrar la referencia en el archivo de dirección artística vigente y la ruta en la documentación principal, sin reemplazar el arte.

## Task 2 — Revisar el layout existente contra el arte

- [ ] Inspeccionar `OFFICE_SCENE_LAYOUT`, `OfficeSceneContent`, `OfficeEnvironment`, `OfficeObjects`, `OfficeHotspots` y `OfficeCameraRig`.
- [ ] Elaborar tabla de correspondencia objeto/ID/posición/asset objetivo, SIN inventar IDs nuevos.
- [ ] Identificar qué geometrías actuales son placeholders y las distancias relativas que habrá que cambiar.
- [ ] Guardar screenshot de baseline actual separado de la referencia.
- [ ] Verificar tests de identidad funcional de los seis hotspots.

## Task 3 — Primer asset vertical slice sin rediseñar

- [ ] Empezar por la **mesa central** (objeto protagonista) y su composición cercana: madera, lámpara y carpetas; no sustituir de golpe los seis objetos.
- [ ] Verificar disponibilidad de Blender. Si existe, crear un asset GLB con escala, pivotes, nombres y materiales reproducibles; si no existe, documentar el bloqueo y preparar sólo componentes/materiales R3F sin inventar un pipeline alterno.
- [ ] Integrar el asset en la escena R3F y mantener el mismo hotspot funcional de la mesa.
- [ ] Capturar render 4:3 y compararlo con la referencia maestra: cámara, escala, legibilidad y materiales.
- [ ] Ejecutar tests focalizados y build. No agregar fake escudos.

## Task 4 — Criterio de continuación

- [ ] Demostrar con captura antes/después que la mesa se acerca visiblemente al arte aprobado.
- [ ] Confirmar que Golden, Foundational, cámara y fallback no cambian.
- [ ] No implementar los otros cinco assets ni la arquitectura decorativa completa sin revisar el primer vertical slice 3D.
- [ ] Reportar gaps concretos de modelado, herramientas y assets oficiales.

## Verificación final

`npm test`; `npm run typecheck`; `npm run build`; `npm run test:e2e`; `git diff --check`; `git status --short`.

**Estado esperado:** `ART_REFERENCE_LOCKED=PASS`, `DESK_VERTICAL_SLICE=PASS|BLOCKED`, `REGRESSION=PASS`.

**No objetivos:** nuevas pantallas/casos, scoring, avatar definitivo, animaciones complejas, Triplex, optimización cosmética del chunk 3D, escudos inventados o nuevos renders de concepto.
