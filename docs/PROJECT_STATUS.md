# Estado Persistente del Proyecto — Defensor Garante

Última actualización: 2026-11-30  
Rama activa: `feat/testado-gate-8f` (`C:\Desarrollo\Defensor\.worktrees\feat-testado-8f`)  
Bloque activo: **Bloque 2 — Cierre funcional y humano de Mesa 1**

## 1. Topología de ramas, worktrees y respaldo

| Elemento | Referencia / Ruta | Estado |
|---|---|---|
| Worktree activo | `C:\Desarrollo\Defensor\.worktrees\feat-testado-8f` (`feat/testado-gate-8f`) | Checkpoint técnico limpio sobre base `09bb051` (+5 commits Bloque 1/2). |
| Ancestro Mesa 1 | `C:\Desarrollo\Defensor\.worktrees\feat-mesa-1` (`feat/mesa-1`, `19c9ff7`) | +94 commits sobre `main`; carpeta sin seguimiento `Defensor_Garante_Arte_Aprobado_v1/`. |
| Raíz del repo | `C:\Desarrollo\Defensor` (`main`, `8677989`) | Solo Fundación (PR #1) + 2 borradores de planes 2026-10-28 sin seguimiento. |
| Spike Triplex | `C:\Desarrollo\Defensor\.worktrees\spike-triplex-office` (`spike/triplex-office`, `6189349`) | Cerrado en `DEFER` ([ADR 0010](decisions/0010-triplex-office-spike.md)); no reactivar sin nueva evidencia interactiva. |
| Respaldo externo | `C:\Desarrollo\Defensor-backups\2026-11-30-block0-recovery\` | Bundle `--all`, `.tar` de 1,529 archivos (530.95 MB), parche binario y `SHA256SUMS.txt` verificados por restauración real. |

## 2. Decisiones vigentes e invariantes no negociables

- **Arquitectura ([ADRs 0001–0003](decisions/0001-core-separation.md), [Plan Maestro](superpowers/plans/2026-10-22-defensor-garante-v1-master-plan.md)):** núcleo evaluador determinista desacoplado de React/Three.js, sin Docker ni backend obligatorio en v1, sin IA generativa como árbitro, trazabilidad `Decision → Rule → Criterion → LegalReference → LegalSource`, decisiones de Evaluación inmutables.
- **Normativa y evaluación ([ADRs 0005–0009](decisions/0009-cross-stage-causal-evaluation-and-penalty-deduplication.md), [transparencyLaw2026.ts](../src/features/mesa1/content/transparencyLaw2026.ts)):** Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato (08/04/2026), arts. 3, 4, 118, 124, 125, 126 y 130; validación fail-closed en `Mesa1Controller.ts`; esquema v2 con `mesa1-evaluator-v2` / `mesa1-accreditation-v1` y causalidad transversal sin doble penalización en `Foundational` y `Triplex`.
- **Arte y oficina 3D ([ADR 0010](decisions/0010-triplex-office-spike.md), [manifest.json](art/reference/manifest.json)):** `DG-OFFICE-ART-LOCK-001` (`defensor-garante-office-v1.png`, SHA-256 `6efe9297...`) congelado; escena 3D con 6 hotspots y fallback 2D preservados.
- **Contratos de estaciones:**
  - *Recepción:* escritorio 2.5D con solicitud + hoja/actuación; citas/notas locales sin alterar el payload.
  - *Turnado:* persiste únicamente `selectedAreaIds`; comparaciones de periodo y procedencia son derivadas.
  - *Búsqueda:* persiste `{ assessment, searchGapIds, requestedAction }` (y recuperación `{ actionId }`).
  - *Salida:* persiste `{ outcome, targetLevel }`; registrar no equivale a enviar ni notificar.
  - *Testado ([Gate 8F](audits/gate-8f/README.md)):* slice formativo en memoria (`src/features/testado/state.ts`), `onClick` único sin `onMouseUp`. *(Nota para Bloque 3: alinear el término «sobretestado» hacia «testado indebido» conforme a [Spec v1 §12](specs/2026-10-22-defensor-garante-v1-spec.md#L412-L431)).*
- **Política de evidencias:** las capturas PNG pesadas de `docs/audits/**/*.png` se conservan localmente en disco y en el respaldo externo, excluidas de Git vía `.gitignore`; Git rastrea informes, `SHA256SUMS` y `validation.json`.

## 3. Verificación vigente y salud técnica

- `npm run typecheck`: `PASS`
- `npm test`: `PASS` (**76 archivos / 403 pruebas**, incluida la restauración TDD de `dg:locate-annotation` en `GoldenReceptionDesk`)
- `npm run build`: `PASS` (`index` 556.60 kB, `OfficeScene` 938.62 kB)
- `node scripts/e2e-runner.mjs --reporter=list`: `PASS` (**88 passed, 1 skipped** [`golden-scene-capture` bajo flag], **0 failed** en los 28 specs)
- Hashes protegidos (`Mesa1Controller.ts`, `scoring.ts`, `goldenContractCase.ts`, `testado/state.ts`, `defensor-garante-office-v1.png`): `5/5 MATCH`

## 4. Criterios de aceptación del bloque activo (Bloque 2) y pendientes

- [x] Checkpoint técnico atómico ejecutado en `feat/testado-gate-8f` sin pérdida de código ni evidencias.
- [x] Continuidad Recepción → Oficina → Turnado, estado `UNCLEAR` en Salida y matriz de componentes documentados en [docs/audits/block-2-mesa1-closure/README.md](audits/block-2-mesa1-closure/README.md).
- [ ] **Decisión del propietario sobre `UNCLEAR` en Salida** (Opción A recomendada: conservar bloqueo explícito en Práctica NÓMINA; o Opción B/C).
- [ ] **Pruebas humanas reales de UX/jugabilidad** (`RECEPTION_USABILITY=PENDING`, `HUMAN_GAMEPLAY_APPROVAL=PENDING`).
- [ ] **Autorización de integración de ramas** (`feat/testado-gate-8f` → `feat/mesa-1` → `main`) antes de iniciar **Bloque 3 (Mesa 2: Análisis documental, Testado y Comité)**.

## 5. Bloqueos, riesgos y siguiente acción

- **Bloqueos técnicos:** Ninguno.
- **Bloqueos de gobierno/producto:** Aprobación humana de UX pendiente (Gate 8P / 8N-C / 8O / 8K); decisión sobre estado `UNCLEAR` en Salida; autorización de merge a `main`.
- **Riesgos vigilados:** Heterogeneidad intencional entre escritorios Golden, Foundational/Triplex y NÓMINA experimental (no consolidar antes del veredicto humano); término `testado indebido` pendiente de unificación antes de Mesa 2.
- **Siguiente acción concreta:** Ejecutar sesiones humanas guiadas con el protocolo de [block-2-mesa1-closure/README.md](audits/block-2-mesa1-closure/README.md) y recabar decisiones del propietario para cerrar Bloque 2 e integrar ramas hacia Bloque 3.
