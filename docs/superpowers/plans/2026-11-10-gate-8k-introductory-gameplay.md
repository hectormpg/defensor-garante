# Gate 8K Introductory Gameplay Implementation Plan

> **For agentic workers:** This plan is executed natively in the current session.

**Goal:** Add an optional, playable first-visit Practice route that teaches the existing Mesa 1 intake activity through document work and returns the player to the office with Turnado identified as the next available station.

**Architecture:** Reuse the existing attempt/controller, ReceptionDocumentDesk, office HUD, and controller availability. The guided route receives only the already-authored `NOMINA_DIRECT_ROUTING_V1` Practice variant, while free Practice keeps its existing randomized roster. Tutorial progress stays transient UI state and never affects decisions, eligibility, scoring, persistence, or Evaluation.

**Tech Stack:** React, TypeScript, Vitest, Playwright, Vite.

**Spec:** Gate 8K request in the user message dated 2026-11-10.

## Global Constraints

- Preserve the controller, Case Bank content, scoring, Knowledge Bundles, historical results, office 3D, master art, and Gate 8D.
- Keep the existing 20 modified Gate 8F.2 PNGs unchanged and unstaged.
- Do not start Output redesign or add unverified legal content or persistence.

## Review Focus

- The guided attempt must contain exactly the existing introductory case and must not change free Practice or Evaluation selection.
- Document interaction must use existing text and tools, clearly identify synthetic content, and not force artificial answers.
- Registration remains cancelable and controller-driven; return-to-office points to the actual next available activity.
- Library must disclose the absence of verified sources without implying a functional normative lookup.
- The guided route and contextual cues must work at mobile widths, with keyboard focus and 2D fallback.

### Task 1: Isolate and start the optional introductory Practice route

**Files:** `Mesa1Experience.tsx`, `Mesa1Experience.test.tsx`

- [x] Add a dedicated Practice CTA for the existing `NOMINA_DIRECT_ROUTING_V1` case, starting the same controller with a single authored Practice variant.
- [x] Keep the current free Practice path intact and add tests for each roster/mode selection.

### Task 2: Guide the first document activity and office return

**Files:** `RequestTriageTask.tsx`, `ReceptionDocumentDesk.tsx`, scoped styles, relevant tests/E2E.

- [x] Add transient contextual cues for opening/reading the request, using existing document-selection tools, preparing/reviewing the four existing values, and after registration returning to the office.
- [x] Show the registered state and actual next station in the office without modifying availability.
- [x] Add responsive and keyboard journey coverage and real screenshots.

### Task 3: Clarify station/library states and validate

**Files:** `Mesa1Experience.tsx`, scoped styles/tests, `docs/audits/gate-8k/`.

- [x] Explain that the Library has no verified sources available, without authoring sources.
- [x] Run unit, E2E, typecheck, build, and diff checks; capture desktop/mobile journey and record concise human-test criteria.
- [x] Confirm protected-file hashes/status and commit only explicit Gate 8K paths.
