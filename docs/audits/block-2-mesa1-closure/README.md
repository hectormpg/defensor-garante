# Bloque 2 — Cierre Técnico y Preparación Humana de Mesa 1

Estado técnico: `PASS` (suite completa `403/403` unitarias y `88/88` E2E activos en verde; checkpoint en `feat/testado-gate-8f`).  
Estado de experiencia humana: **`UX_STATUS=PENDING` / `HUMAN_GAMEPLAY_APPROVAL=PENDING`**.

---

## 1. Estado de criterios pendientes de Gate 8P (actualizado post-Bloque 1)

| Indicador Gate 8P | Antes (17/11) | Actual (30/11) | Sustento |
|---|---|---|---|
| `MOBILE_NAVIGATION` | `PASS` | `PASS` | `gate-8p-reception.spec.ts` valida 320×568 y 390×844 sin desbordamiento de página. |
| `OFFICE_CONTINUITY` | `PASS` | `PASS` | Retorno a oficina enfoca `AREA_DIRECTORY` con progreso actualizado. |
| `EVALUATION_INTEGRITY` | `FAIL` | `PASS` | `Foundation` (2/2), `Triplex` (3/3), `Golden` (1/1) y `product-entry` (1/1) pasan; `5/5` hashes protegidos intactos; botón «Volver al fragmento» restaurado por TDD en `GoldenReceptionDesk.tsx`. |
| `GIT_CHECKPOINT` | `BLOCKED` | `PASS` | Trabajo acumulado (Gates 8L–8P + Bloque 1) commiteado atómicamente en `feat/testado-gate-8f`; PNGs archivados en disco y en `C:\Desarrollo\Defensor-backups\2026-11-30-block0-recovery\`. |
| `RECEPTION_USABILITY` | `FAIL` | `PENDING` | Sin sesiones humanas todavía (no indica rechazo humano; requiere 2–3 participantes). |
| `HUMAN_GAMEPLAY_APPROVAL` | `PENDING` | `PENDING` | Pendiente observación humana en vivo. |

---

## 2. Revisión de continuidad: Recepción → Oficina → Turnado

1. **Contratos y persistencia (`Mesa1Controller.ts`):**
   - Recepción (`mesa1-request-triage`) persiste únicamente `{ requestedInformationIds, clarificationAssessment, clarificationNeeded, competence, alreadyPublic }`. Notas personales, citas y `requestSummary` quedan fuera del checkpoint canónico.
   - Turnado (`mesa1-area-routing`) persiste exclusivamente `{ selectedAreaIds }`.
2. **Transición en oficina (`Mesa1Experience.tsx`):**
   - En **Golden / Foundational / Triplex (Evaluación):** al registrar Recepción, el controller desbloquea `AREA_DIRECTORY`, `Mesa1Experience` actualiza `activePoint = 'AREA_DIRECTORY'` y muestra «Recepción quedó registrada. Siguiente acción: continúa en Turnado.» En modo consulta previa sobre Recepción ya registrada, preserva la selección expresa y recuerda cuál es la estación siguiente.
   - En **Práctica introductoria / NÓMINA 2/C2:** tras registrar Recepción en `INBOX`, volver a oficina enfoca `AREA_DIRECTORY`; `RoutingTask` filtra cualquier borrador de la estación auxiliar `DESK` y toma únicamente la decisión registrada en `INBOX`.
   - En **Experimental NÓMINA (`ExperimentalTurnadoDesk`):** proyecta literalmente las citas extraídas en Recepción junto a las carpetas de áreas y compara periodos de forma derivada sin añadir campos al payload (`selectedAreaIds`).
3. **Observación abierta para evaluación humana (no tocar antes de probar):**
   - `GoldenReceptionDesk` (escritorio de dos objetos de Gate 8P) aplica solo a `servicios-contrato-golden-v1` (`TaskWorkspace.tsx:29`), mientras `Foundational` y `Triplex` mantienen `TaskWorkspace` clásico en Recepción (ya usando `RoutingDocumentDesk`, `SearchDocumentDesk` y `OutputDocumentDesk` en las demás etapas). Se recomienda recabar primero la respuesta de los usuarios en Golden antes de decidir si el patrón `GoldenReceptionDesk` se generaliza a los demás casos de Evaluación.

---

## 3. Análisis del estado `UNCLEAR` en Salida

- **Dónde ocurre:** en la ruta experimental de Práctica `NOMINA_FULL_PROCESS_PRACTICE_V1` (`ExperimentalNominaOutputDesk.tsx` + `experimentalNominaOutputState.ts`), cuando el jugador registra en Búsqueda `assessment = 'UNCLEAR'` con `requestedAction = 'CLARIFY_SEARCH_RECORD'`.
- **Estado actual:** `getExperimentalNominaOutputState` devuelve `{ kind: 'CLARIFICATION_PENDING', caseState: null }`. La mesa deja consultables el expediente y las constancias de las áreas turnadas, muestra «Aclaración pendiente» y **bloquea las opciones de Salida** (no permite registrar).
- **Causa raíz arquitectónica:** `Mesa1Controller.ts` no cuenta con una segunda actuación o constancia posterior de aclaración (a diferencia de `mesa1-search-recovery` cuando `assessment === 'INSUFFICIENT'`), por lo que no existe evidencia autorizada para determinar si la aclaración fue atendida y habilitar `RESPONSE_READY` o `SUBSTANTIVE_ANALYSIS_REQUIRED`.
- **Opciones para decisión del propietario (no implementar sin aprobación):**
  - **Opción A (Recomendada para v1 / Mesa 1):** Mantener el bloqueo explícito documentado en `ExperimentalNominaOutputDesk` para `CLARIFICATION_PENDING`, añadiendo únicamente si se aprueba un aviso claro de por qué no procede emitir Salida mientras la aclaración no conste atendida. *Ventaja:* cero cambios en `Mesa1Controller`, schema v2 ni reglas normativas; preserva integridad jurídica.
  - **Opción B (Extensión de dominio):** Crear un punto de decisión `mesa1-search-clarification` con constancias condicionales y checkpoint schema v3 en `Mesa1Controller.ts`, análogo a `mesa1-search-recovery`. *Costo:* cambio de contrato de persistencia y diseño normativo nuevo.
  - **Opción C (Solo Práctica):** Permitir un botón explícito en Salida para regresar a `Archivo` y usar «Preparar otra valoración» (que ya existe en `SearchDocumentDesk` para Práctica) si el participante decide reconsiderar su valoración de Búsqueda.

---

## 4. Auditoría de componentes de escritorio (`src/features/mesa1/ui/`)

Todos los componentes actuales tienen consumidor real y pruebas unitarias/E2E activas; **no hay código muerto ni huérfano**:

| Componente | Consumidor activo | Contrato / Uso | Cobertura | Recomendación |
|---|---|---|---|---|
| `GoldenReceptionDesk` | `TaskWorkspace` (`servicios-contrato-golden-v1`) | Recepción 2 objetos (Gate 8P), Evaluación + Práctica Golden | Unit + E2E (`8P`, `golden-evaluation`, `golden-desk`) | **Conservar** como base candidata para Evaluación tras prueba humana. |
| `ReceptionDocumentDesk` | `RequestTriageTask` (Práctica clásica e introductoria) | Recepción documental con citas/lupa y ruta progresiva Gate 8K | E2E (`introductory`, `practice`, `reception-document-desk`) | **Conservar** hasta validar si Golden + Práctica convergen. |
| `ReceptionEvidenceWorkbench` | `ReceptionDocumentDesk` (`experimentalWorkbench`) | Mesa experimental de extracción literal NÓMINA 2/C2 | E2E (`gate-8l-*`, `nomina-*`) | **Mantener aislado** como experimento; no fusionar antes del veredicto UX. |
| `RoutingDocumentDesk` | `RoutingTask` (`documentary`) | Turnado unificado en Práctica y Evaluación (`Golden`/`Foundational`/`Triplex`) | Unit (`RoutingTask`) + E2E (`routing-desk`, `evaluation`) | **Estándar vigente** de Turnado. |
| `ExperimentalTurnadoDesk` | `RoutingTask` (`experimentalWorkbench`) | Turnado experimental con contraste de procedencia | Unit (`ExperimentalTurnadoDesk`) + E2E (`gate-8m-*`) | **Mantener aislado** en ruta experimental. |
| `SearchDocumentDesk` | `SearchAssessmentTask` (`documentary`) | Búsqueda unificada en Práctica y Evaluación (`Golden`/`Foundational`/`Triplex`) | Unit + E2E (`search-desk`, `evaluation`) | **Estándar vigente** de Búsqueda. |
| `ExperimentalNominaSearchDesk` | `SearchAssessmentTask` (`NOMINA_FULL_PROCESS_PRACTICE_ID`) | Búsqueda experimental filtrada por áreas turnadas | Unit + E2E (`nomina-full-process-search`) | **Mantener aislado** en NÓMINA 2/C2. |
| `OutputDocumentDesk` | `ResponseDecisionTask` | Salida unificada (Golden, Foundational, Triplex y Práctica) | Unit + E2E (`evaluation`, `practice`) | **Estándar vigente** de Salida. |
| `ExperimentalNominaOutputDesk` | `Mesa1Experience` (`NOMINA_FULL_PROCESS_PRACTICE_ID`) | Salida experimental con constancias turnadas y estado `UNCLEAR` | Unit + E2E (`nomina-full-process-output`) | **Mantener aislado** hasta decidir sobre Opción A/B/C de `UNCLEAR`. |
| `TaskWorkspace` | `RequestTriageTask`, `RoutingTask`, `SearchAssessmentTask` (rutas no documentales) | Fallback clásico + puente hacia `GoldenReceptionDesk` | Unit (`TaskWorkspace`) | **Conservar** como fallback de accesibilidad/compatibilidad; evaluar migración de Recepción Foundational/Triplex solo tras Bloque 2. |

**Conclusión de duplicidad:** No se recomienda eliminar ni fusionar escritorios experimentales todavía. La dualidad actual separa limpiamente la ruta estable de Evaluación/Práctica de los prototipos de NÓMINA 2/C2. Consolidar antes de contar con resultados de usuarios humanos añadiría riesgo sin evidencia.

---

## 5. Guía operativa para prueba humana de UX y jugabilidad

### Arranque local
```powershell
cd C:\Desarrollo\Defensor\.worktrees\feat-testado-8f
npm run dev -- --host 127.0.0.1 --port 4173
```
Abrir `http://127.0.0.1:4173/` en navegador limpio (usar ventana privada o limpiar `localStorage`/`IndexedDB` entre participantes).

### Protocolo (2–3 participantes sin experiencia previa)
1. **Dispositivos/viewports:** P1 en escritorio (`1440×900`), P2 en móvil (`390×844`), P3 opcional en móvil estrecho (`320×568`).
2. **Caso:** Selección **Evaluación** → *Solicitud de contrato de servicios profesionales* (un intento limpio por persona).
3. **Consigna inicial:** Decir únicamente: *«Empieza cuando estés listo»*. No explicar botones, pestañas ni criterios jurídicos.
4. **Tarea de rectificación:** Tras su primera anotación espontánea en Recepción, pedir en voz alta: *«Antes de registrar, rectifica esa valoración»*.
5. **Cierre del tramo observado:** Dejar completar las cuatro valoraciones, abrir revisión, confirmar registro, regresar a la oficina y pedir que señale cuál es la siguiente estación y la abra. Detener la sesión al abrir Turnado (o continuar el resto del flujo como observación exploratoria separada).
6. **Criterios objetivos de aprobación:** (a) localiza y examina la solicitud sin ayuda verbal, (b) completa la anotación y rectificación sin perder borrador, (c) comprende la advertencia irreversible de Evaluación, (d) identifica Turnado como siguiente estación al regresar a la oficina, (e) 0 errores de bloqueo o pérdida de foco en móvil.

### Registro de observación (pendiente de ejecución humana)

| Participante / Viewport | Tiempo a 1.ª inspección | Tiempo a 1.ª anotación | Rectificación exitosa | Registro y advertencia | Localiza Turnado | Errores / Fricciones | Frases literales si pidió ayuda |
|---|---:|---:|---|---|---|---|---|
| P1 / 1440×900 | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |
| P2 / 390×844 | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |
| P3 / 320×568 (opc.) | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |

---

## 6. Plan de integración de ramas (pendiente de autorización expresa)

La rama `feat/testado-gate-8f` es descendiente lineal directa (fast-forward) de `feat/mesa-1` (`19c9ff7`), y esta a su vez de `main` (`8677989`). Cuando el propietario autorice la integración:

1. **Verificación previa en `.worktrees/feat-testado-8f`:** confirmar árbol limpio, `typecheck`, `npm test`, `npm run build` y E2E en verde.
2. **Limpieza previa en `main` y `feat/mesa-1` (solo con autorización):**
   - Los 2 borradores sin seguimiento en `main` (`docs/superpowers/plans/2026-10-28-defensor-garante-mesa-1*.md`) y la carpeta duplicada `Defensor_Garante_Arte_Aprobado_v1/` en `feat/mesa-1` ya están respaldados en `C:\Desarrollo\Defensor-backups\2026-11-30-block0-recovery\other-worktrees-untracked.tar` y tienen versiones posteriores rastreadas en `feat/testado-gate-8f`. Deben retirarse antes del merge para evitar colisiones de archivos sin seguimiento.
3. **Secuencia de integración fast-forward:**
   - `git -C C:\Desarrollo\Defensor\.worktrees\feat-mesa-1 merge --ff-only feat/testado-gate-8f`
   - `git -C C:\Desarrollo\Defensor merge --ff-only feat/mesa-1`
4. **Saneamiento posterior opcional (solo bajo orden expresa):** retirar los worktrees redundantes (`spike-triplex-office`, `feat-mesa-1`, `feat-testado-8f`) y trabajar sobre `main` limpio para **Bloque 3 (Mesa 2)**.
