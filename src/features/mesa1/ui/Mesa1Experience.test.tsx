import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { canOpenMesa1Response, chooseMesa1Presentation, getMesa1NextAction, getMesa1NextAvailablePoint, getMesa1StationUnavailableReason, normalizeMesa1PracticeSeed, selectMesa1PracticeCaseIndex } from './Mesa1Experience';
import { Mesa1Experience } from './Mesa1Experience';
import { createInteractionTransitionScheduler } from './InteractionOverlay';
import { createGoldenEvaluationAttempt } from '../application/goldenEvaluation';
import { persistActiveMesa1Attempt } from '../application/Mesa1AttemptPersistence';
import { createMesa1Decision } from '../foundationAdapter';
import type { DecisionValue } from '../../../domain/decisions';
import { createMesa1AttemptStore } from '../../../persistence/mesa1-attempt-store';

class MemoryStorage implements Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
}

vi.mock('./OfficeScene', () => ({ OfficeScene: () => null }));

describe('Mesa1Experience presentation parity', () => {
  it('requires triage, routing and search actions before opening response preparation', () => {
    expect(canOpenMesa1Response(new Set())).toBe(false);
    expect(canOpenMesa1Response(new Set(['INBOX', 'AREA_DIRECTORY']))).toBe(false);
    expect(canOpenMesa1Response(new Set(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE']))).toBe(true);
  });

  it('derives the next office action from controller progress and explains locked stations', () => {
    expect(getMesa1NextAction(new Set())).toBe('Recepción');
    expect(getMesa1NextAction(new Set(['INBOX']))).toBe('Turnado');
    expect(getMesa1NextAction(new Set(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE']))).toBe('Salida');
    expect(getMesa1NextAction(new Set(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE', 'OUTPUT']))).toBeNull();
    expect(getMesa1NextAction(new Set(['INBOX']), ['ARCHIVE'])).toBe('Búsqueda');
    expect(getMesa1StationUnavailableReason('OUTPUT', 'PRACTICE', new Set(['INBOX']))).toContain('Turnado y Búsqueda');
    expect(getMesa1StationUnavailableReason('DESK', 'EVALUATION', new Set(), [])).toBeNull();
    expect(getMesa1StationUnavailableReason('LEGAL_LIBRARY', 'PRACTICE', new Set())).toBeNull();
    expect(getMesa1StationUnavailableReason('LEGAL_LIBRARY', 'EVALUATION', new Set(), [])).toBeNull();
    expect(getMesa1StationUnavailableReason('AREA_DIRECTORY', 'EVALUATION', new Set(), [])).toBeNull();
    expect(getMesa1StationUnavailableReason('OUTPUT', 'EVALUATION', new Set(), [])).toBeNull();
  });

  it('derives the visually focused office station from the next registered-available step', () => {
    expect(getMesa1NextAvailablePoint(new Set())).toBe('INBOX');
    expect(getMesa1NextAvailablePoint(new Set(['INBOX']))).toBe('AREA_DIRECTORY');
    expect(getMesa1NextAvailablePoint(new Set(['INBOX']), ['ARCHIVE'])).toBe('ARCHIVE');
    expect(getMesa1NextAvailablePoint(new Set(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE', 'OUTPUT']))).toBeNull();
  });

  it('uses the attempt seed to move practice retries through the available roster', () => {
    expect(selectMesa1PracticeCaseIndex(42, 6)).toBe(0);
    expect(selectMesa1PracticeCaseIndex(43, 6)).toBe(1);
  });

  it('normalizes the default clock seed to the random engine supported range', () => {
    expect(normalizeMesa1PracticeSeed(Number.NaN, 1_798_000_000_000)).toBe(1_798_000_000_000 % 0x1_0000_0000);
    expect(normalizeMesa1PracticeSeed(0x1_0000_0000, 42)).toBe(0);
    expect(normalizeMesa1PracticeSeed(0xffff_ffff, 42)).toBe(0xffff_ffff);
  });

  it('switches to the 2D office when WebGL is unavailable or initialization fails', () => {
    expect(chooseMesa1Presentation('AUTO', false, false)).toBe('2D');
    expect(chooseMesa1Presentation('3D', false, false)).toBe('2D');
  });

  it('uses the fallback for reduced motion without changing the selected point command', () => {
    expect(chooseMesa1Presentation('AUTO', true, true)).toBe('2D');
    vi.useFakeTimers();
    const selected: string[] = [];
    const scheduler = createInteractionTransitionScheduler(true);
    scheduler.select('AREA_DIRECTORY', (pointId) => selected.push(pointId));
    vi.advanceTimersByTime(0);
    expect(selected).toEqual(['AREA_DIRECTORY']);
    vi.useRealTimers();
  });

  it('keeps 3D when requested and WebGL is available', () => {
    expect(chooseMesa1Presentation('3D', false, true)).toBe('3D');
  });

  it('presents Practice and Evaluation inside a diegetic mission overlay over the 3D/2D office without dev jargon', () => {
    const markup = renderToStaticMarkup(createElement(Mesa1Experience, { presentation: '2D', webglAvailable: false }));
    expect(markup).toContain('data-testid="diegetic-mission-overlay"');
    expect(markup).toContain('class="mesa1-map"');
    expect(markup).toContain('aria-label="Seleccionar modo"');
    expect(markup).toContain('>Práctica</button>');
    expect(markup).toContain('>Evaluación</button>');
    expect(markup).toContain('Comenzar misión 1');
    expect(markup).toContain('Abrir expediente de nómina');
    expect(markup).toContain('Iniciar Práctica');
    expect(markup).not.toContain('NÓMINA 2/C2');
    expect(markup).not.toContain('roster habitual');
    expect(markup).not.toContain('mesa documental experimental');
  });

  it('restores a submitted Golden Reception with neutral Registrada/Pendiente states, zero hints and all stations openable', () => {
    const store = createMesa1AttemptStore(new MemoryStorage(), 'test:experience:');
    const { controller, attempt } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 42, '2026-10-29T12:00:00.000Z');
    const variant = attempt.roster[0];
    controller.submitDecision(createMesa1Decision({
      decisionId: 'reception', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
      selectedValue: { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), requestSummary: 'resumen legible', clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL' },
      timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE',
    }), '2026-10-29T12:01:01.000Z');
    persistActiveMesa1Attempt(controller, store);

    const markup = renderToStaticMarkup(createElement(Mesa1Experience, { presentation: '2D', attemptStore: store }));
    expect(markup).toContain('data-case-variant-id="SERVICIOS_CONTRATO_GOLDEN_V1"');
    expect(markup).toContain('Evaluación');
    expect(markup).toContain('Bandeja de solicitudes');
    expect(markup).toContain('aria-label="Directorio y turnado" aria-pressed="false" aria-disabled="false"');
    expect(markup).toContain('data-point-id="ARCHIVE" aria-label=');
    expect(markup).not.toContain('data-availability="blocked"');
    expect(markup).toContain('data-availability="pending"');
    expect(markup).toContain('Recepción: registrada');
    expect(markup).toContain('Turnado: pendiente');
    expect(markup).toContain('data-testid="finalize-evaluation" disabled=""');
    expect(markup).not.toContain('Siguiente acción:');
    expect(markup).not.toContain('Solicitar pista');
    expect(markup).not.toContain('Correcto');
    expect(markup).not.toContain('Incorrecto');
  });

  it('restores a submitted Golden Routing keeping neutral Registrada and Pendiente labels with zero hints', () => {
    const store = createMesa1AttemptStore(new MemoryStorage(), 'test:experience:routing:');
    const { controller, attempt } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 43, '2026-10-29T12:00:00.000Z');
    const variant = attempt.roster[0];
    controller.submitDecision(createMesa1Decision({
      decisionId: 'reception', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
      selectedValue: { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), requestSummary: 'presentation only', clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL' },
      timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE',
    }), '2026-10-29T12:01:01.000Z');
    controller.submitDecision(createMesa1Decision({
      decisionId: 'routing', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING',
      selectedValue: { selectedAreaIds: variant.expectedDecisions?.routing ?? [] },
      timestamp: '2026-10-29T12:02:00.000Z', submissionState: 'ACTIVE',
    }), '2026-10-29T12:02:01.000Z');
    persistActiveMesa1Attempt(controller, store);

    const markup = renderToStaticMarkup(createElement(Mesa1Experience, { presentation: '2D', attemptStore: store }));
    expect(markup).toContain('data-point-id="ARCHIVE" aria-label=');
    expect(markup).toContain('data-point-id="OUTPUT" aria-label=');
    expect(markup).toContain('Turnado: registrada');
    expect(markup).toContain('Búsqueda: pendiente');
    expect(markup).not.toContain('Siguiente acción:');
  });

  it('enables finalization only when the controller reports all four stages submitted', () => {
    const store = createMesa1AttemptStore(new MemoryStorage(), 'test:experience:complete:');
    const { controller, attempt } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 44, '2026-10-29T12:00:00.000Z');
    const variant = attempt.roster[0];
    const submit = (decisionPointId: string, decisionType: 'CLASSIFICATION' | 'ROUTING' | 'RESOLUTION', selectedValue: DecisionValue, decisionId: string, at: string) => controller.submitDecision(createMesa1Decision({
      decisionId, caseId: variant.caseDefinition.caseId, decisionPointId, decisionType, selectedValue,
      timestamp: at, submissionState: 'ACTIVE',
    }), at);
    submit('mesa1-request-triage', 'CLASSIFICATION', { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL' }, 'reception', '2026-10-29T12:01:00.000Z');
    submit('mesa1-area-routing', 'ROUTING', { selectedAreaIds: variant.expectedDecisions?.routing ?? [] }, 'routing', '2026-10-29T12:02:00.000Z');
    submit('mesa1-search-assessment', 'CLASSIFICATION', { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' }, 'search', '2026-10-29T12:03:00.000Z');
    submit('mesa1-response-outcome', 'RESOLUTION', { outcome: 'CONTINUE_TO_MESA2', targetLevel: 'MESA2' }, 'response', '2026-10-29T12:04:00.000Z');
    persistActiveMesa1Attempt(controller, store);

    const markup = renderToStaticMarkup(createElement(Mesa1Experience, { presentation: '2D', attemptStore: store }));
    expect(markup).toContain('data-testid="finalize-evaluation">Finalizar evaluación</button>');
    expect(markup).not.toContain('data-testid="finalize-evaluation" disabled=""');
  });
});
