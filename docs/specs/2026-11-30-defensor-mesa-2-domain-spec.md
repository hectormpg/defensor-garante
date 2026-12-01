# Especificación Técnica y Contratos de Dominio — Bloque 3 (Mesa 2: Análisis Documental, Testado Real y Comité de Transparencia UG)

**Fecha de actualización:** 2026-12-01  
**Estado:** `APPROVED_FOR_BLOCK_3_IMPLEMENTATION`  
**Rama / Worktree base:** `feat/testado-gate-8f` (`C:\Desarrollo\Defensor\.worktrees\feat-testado-8f`, baseline `9eba222`)  
**Fuentes rectoras:**
- Normativa aprobada de Bloque 3 (Universidad de Guanajuato / Comité de Transparencia UG).
- `docs/specs/2026-10-22-defensor-garante-v1-spec.md` y Plan Maestro `2026-10-22-defensor-garante-v1-master-plan.md`.
- Núcleo Foundation vigente y Mesa 1 cerrada en `9eba222` (respetando los 5 hashes protegidos y conservando intacto `src/features/testado/TestadoDesk.tsx`).

---

## 1. Principios arquitectónicos no negociables

1. **Dominio 100% determinista y puro:** `src/features/mesa2/domain/` opera en TypeScript puro y Vitest sin depender de React, DOM, WebGL ni Three.js; toda salida evaluada se congela con `Object.freeze`.
2. **Invisibilidad estricta de regiones semánticas en UI:** el visor documental recibe únicamente `CleanDocumentRenderModel` (`fieldId`, `label`, `value`, `kind`, `section`), sin bordes delatores ni atributos `data-classification`, `data-sensitive`, `data-expected` o pistas visuales en el DOM.
3. **Preservación de contratos e integridad de Mesa 1:** `Mesa1Controller.ts`, `src/engine/scoring.ts`, `goldenContractCase.ts`, `src/features/testado/state.ts`, `defensor-garante-office-v1.png`, así como `src/features/testado/TestadoDesk.tsx` y `src/features/testado/payroll.ts`, permanecen intactos.
4. **Continuidad longitudinal verificable:** el resultado exacto de Mesa 2 —incluidos errores de **subtestado** (fuga de datos personales) y **sobretestado** (ocultamiento de obligaciones de transparencia)— persiste en el expediente (`Mesa2ToMesa3Handoff`) para su posterior evaluación en Mesa 3.

---

## 2. Contratos de Dominio (Fase 3A — TDD en `src/features/mesa2/domain/`)

### 2.1 `SemanticRegion` (`semanticRegion.ts`)
Modela regiones semánticas invisibles asociadas por `fieldId` a un documento limpio:
- **Clasificación jurídica real:**
  - `PUBLIC_OBLIGATION` — Obligación de transparencia / información pública (`expectedMarker: null`, `overRedactionIfHidden: true`).
  - `CONFIDENTIAL_PERSONAL_DATA` — Dato personal confidencial sin temporalidad (`expectedMarker: 'BLACK_CONFIDENTIAL'`, `overRedactionIfHidden: false`).
  - `RESERVED_CANDIDATE` — Información susceptible de reserva temporal (`expectedMarker: 'AMBER_RESERVED'`, `overRedactionIfHidden: false`).
- **Campos clave:** `regionId`, `documentId`, `fieldId`, `label`, `classification`, `legalBasis`, `expectedMarker`, `overRedactionIfHidden`, `expectedRedactionTag`.
- **Modelo limpio de renderizado (`CleanDocumentRenderModel`):** excluye cualquier propiedad de `SemanticRegion` mediante `buildCleanDocumentRenderModel(...)`.

### 2.2 `RedactionEngine` (`redactionEngine.ts`)
Evalúa de manera 100% reproducible las marcas aplicadas por el participante:
- **Plumón Negro (`BLACK_CONFIDENTIAL`):** información confidencial **sin temporalidad** (`reservationYears` y `extensionYears` deben ser `0` o indefinidos).
- **Plumón Ámbar (`AMBER_RESERVED`):** información reservada con temporalidad ordinaria máxima de **5 años** (`1..5`) + prórroga excepcional máxima de **5 años** (`0..5`).
- **Métricas deterministas calculadas (`RedactionEvaluationResult`):**
  - `hits`: aciertos totales (dato confidencial/reservado protegido correctamente + obligación pública conservada visible).
  - `underRedactions`: **subtestado** (fuga de datos personales o reservados dejados sin testar).
  - `overRedactions`: **sobretestado** (ocultamiento indebido de obligaciones de transparencia pública).
  - `markerMismatches`: aplicación de plumón incorrecto (p. ej. Plumón Ámbar en datos personales confidenciales o Plumón Negro en supuesto de reserva).
  - `invalidTemporalityCount`: asignación de años/prórroga a información confidencial o exceso sobre los plazos legales UG (5 + 5).
  - `accuracyPercent` (`0..100`), `score` (`0..100`), `hasPersonalDataLeak`, `hasPublicObligationHidden`, `evaluationFingerprint` y `findings` congelados.

### 2.3 `PruebaDeDanoValidator` (`pruebaDeDanoValidator.ts`)
Valida el constructor de Prueba de Daño exigiendo los **3 elementos copulativos de reserva**:
1. `realDemonstrableRisk` — Riesgo real, demostrable e identificable de perjuicio significativo al interés protegido.
2. `harmExceedsPublicInterest` — El riesgo de perjuicio supera el interés público general de que la información se difunda.
3. `leastRestrictiveMeans` — La limitación se adecua al principio de proporcionalidad y representa el medio menos restrictivo disponible.

Adicionalmente:
- Exige `legalCause` fundada y plazos legales válidos (`initialYears` entero `1..5`, `extensionYears` entero `0..5`).
- **Rechaza automáticamente** (`rejectedByAbsoluteException: true`, `valid: false`) cuando existen **excepciones absolutas**:
  - `involvesGrossHumanRightsViolations === true` (violaciones graves a derechos humanos o delitos de lesa humanidad).
  - `involvesAccreditedCorruptionActs === true` (actos de corrupción acreditados conforme a derecho).

### 2.4 `ComiteResolutionContract` (`comiteResolutionContract.ts`)
Modela la sesión colegiada del **Comité de Transparencia de la Universidad de Guanajuato**:
- **Integración oficial (`UG_COMITE_TRANSPARENCIA_COMPOSITION`):**
  - **Presidencia (voz y voto):** Secretaría General.
  - **Vocalía 1 (voz y voto):** Oficina del Abogado General.
  - **Vocalía 2 (voz y voto):** Defensoría de los Derechos Humanos en el Entorno Universitario.
  - **Secretaría Técnica (voz sin voto):** Unidad de Transparencia (UT).
- **Sentidos de resolución:** `CONFIRM | MODIFY | REVOKE`.
- **Reglas de quorum, votación e incompatibilidad normativa:**
  1. La Secretaría Técnica (UT) participa únicamente con `VOICE_ONLY`; cualquier voto emitido por la UT invalida el acuerdo (`SECRETARIA_TECNICA_CANNOT_VOTE`).
  2. El sentido requiere mayoría de los 3 integrantes votantes (`>= 2` votos `APPROVE`).
  3. **Criterio 1/16 IACIP / SO-012-2023:** rechazo automático a confirmar **inexistencia y clasificación simultáneas** sobre la misma información (`INCOMPATIBLE_INEXISTENCE_AND_CLASSIFICATION`); procede `REVOKE` o `MODIFY` para subsanar la contradicción.
  4. **Cero estadístico:** un dato cuantitativo o estadístico en cero **no requiere declaratoria de inexistencia**; confirmar una declaratoria de inexistencia por cero estadístico se rechaza (`ZERO_STATISTICAL_NO_INEXISTENCE_DECLARATION`).
  5. **Criterio SO/005/2024:** cuando la solicitud versa sobre **denuncias en trámite sin sanción firme**, confirmar una respuesta que confirme o niegue la existencia o omita la confidencialidad del pronunciamiento se rechaza (`PENDING_COMPLAINT_MUST_BE_CONFIDENTIAL_PRONOUNCEMENT`).
  6. Confirmar una reserva cuando la Prueba de Daño es inválida o rechazada por excepción absoluta se bloquea (`RESERVATION_WITHOUT_VALID_HARM_TEST`).

---

## 3. Caso Longitudinal Piloto `UG-2026-0142` y Persistencia (`Mesa1ToMesa2Handoff` → `Mesa2ToMesa3Handoff`)

1. **Entrada (`Mesa1ToMesa2Handoff`):** acepta la transición real desde Mesa 1 (cuando `mesa1-response-outcome` resuelve `CONTINUE_TO_MESA2`, conservando `sourceCaseId`, `sourceMode` y `mesa1DecisionSummary`) o la apertura directa del expediente piloto `UG-2026-0142`.
2. **Pieza documental 1 — Recibo de Nómina limpio (`UG-2026-0142`):** reutiliza los 12 campos base de `payroll.ts` en una hoja limpia sin bordes delatores:
   - `PUBLIC_OBLIGATION` (6 campos, `overRedactionIfHidden: true`): `nom_nombre`, `nom_cargo`, `nom_sueldo`, `nom_compensacion`, `nom_isr`, `nom_neto`.
   - `CONFIDENTIAL_PERSONAL_DATA` (6 campos, `expectedMarker: 'BLACK_CONFIDENTIAL'`): `nom_rfc`, `nom_curp`, `nom_empleado`, `nom_cuenta`, `nom_prestamo`, `nom_firma`.
3. **Pieza documental 2 — Planteamiento de denuncia en trámite sin sanción firme:** requiere resolución colegiada del Comité UG conforme al **Criterio SO/005/2024**, permitiendo además ejercitar y validar Prueba de Daño y reglas de incompatibilidad (`1/16 IACIP / SO-012-2023` y `cero estadístico`).
4. **Salida persistente (`Mesa2ToMesa3Handoff` en `mesa2-expediente-store.ts`):** almacena de manera reproducible en `localStorage` (`defensor-garante:mesa2:expediente:v1`) las marcas confirmadas, el dictamen completo de `RedactionEngine` (conservando `underRedactions` y `overRedactions` exactos), la validación de Prueba de Daño y el acuerdo emitido por el Comité UG para consumo futuro de **Mesa 3**.

---

## 4. Interfaz 2.5D de Mesa 2 (Fase 3B)

Reutiliza el chasis físico 2.5D establecido en `src/features/mesa1/ui/mesa1DeskChassis.css` (madera, barra única superior crema, banda azul de misión, hojas rayadas y sellos físicos) en dos escritorios coordinados por `Mesa2Experience.tsx`:
- **`Mesa2TestadoDesk.tsx`:** Recibo de Nómina limpio (sin pistas en DOM/CSS), selector de Plumón Negro / Plumón Ámbar (con temporalidad 1–5 años + prórroga 0–5), confirmación irreversible con sello físico y dictamen completo de aciertos / subtestado / sobretestado.
- **`Mesa2ComiteDesk.tsx`:** Integración colegiada UG (3 votos + UT voz sin voto), constructor de Prueba de Daño en vivo, controles de contexto normativo y emisión del acuerdo colegiado con sello físico y persistencia para Mesa 3.
