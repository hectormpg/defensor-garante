import { describe, expect, it } from 'vitest';
import {
  buildProceduralClockData,
  evaluateProceduralClockTone,
  getProceduralClockForCaseStage,
} from './proceduralClock';

describe('ProceduralClock domain', () => {
  it('classifies green, amber, and red tones deterministically from elapsed business days', () => {
    expect(evaluateProceduralClockTone(2, 5)).toEqual({ tone: 'green', toneLabel: 'En tiempo' });
    expect(evaluateProceduralClockTone(4, 5)).toEqual({ tone: 'amber', toneLabel: 'Por vencer' });
    expect(evaluateProceduralClockTone(3, 4)).toEqual({ tone: 'amber', toneLabel: 'Por vencer' });
    expect(evaluateProceduralClockTone(5, 4)).toEqual({ tone: 'red', toneLabel: 'Plazo vencido' });

    expect(evaluateProceduralClockTone(8, 15)).toEqual({ tone: 'green', toneLabel: 'En tiempo' });
    expect(evaluateProceduralClockTone(12, 15)).toEqual({ tone: 'amber', toneLabel: 'Por vencer' });
    expect(evaluateProceduralClockTone(16, 15)).toEqual({ tone: 'red', toneLabel: 'Plazo vencido' });
  });

  it('formats official UG stage headlines and progress percentages cleanly', () => {
    const comite = buildProceduralClockData({ stageKey: 'COMITE_UG_4_DIAS', currentDay: 3 });
    expect(comite.headline).toBe('Día 3 de 4 hábiles · Comité UG');
    expect(comite.tone).toBe('amber');
    expect(comite.progressPercent).toBe(75);
    expect(comite.detailText).toContain('Último día hábil');

    const compliance = buildProceduralClockData({ stageKey: 'CUMPLIMIENTO_10_DIAS', currentDay: 6 });
    expect(compliance.headline).toBe('Día 6 de 10 hábiles · Cumplimiento');
    expect(compliance.tone).toBe('green');
    expect(compliance.detailText).toContain('Restan 4 días hábiles');

    const overdue = buildProceduralClockData({ stageKey: 'CUMPLIMIENTO_10_DIAS', currentDay: 12 });
    expect(overdue.headline).toBe('Día 12 de 10 hábiles · Cumplimiento');
    expect(overdue.tone).toBe('red');
    expect(overdue.progressPercent).toBe(100);
    expect(overdue.detailText).toContain('Excedido por 2 días hábiles');
  });

  it('resolves case-specific stage clocks and honors live day overrides', () => {
    const c215 = getProceduralClockForCaseStage({ folio: 'UG-2026-0215', stageKey: 'COMITE_UG_4_DIAS' });
    expect(c215.headline).toBe('Día 2 de 4 hábiles · Comité UG');
    expect(c215.tone).toBe('green');

    const c419 = getProceduralClockForCaseStage({ folio: 'UG-2026-0419', stageKey: 'RECURSO_15_DIAS' });
    expect(c419.headline).toBe('Día 12 de 15 hábiles · Recurso');
    expect(c419.tone).toBe('amber');

    const c308Compliance = getProceduralClockForCaseStage({ folio: 'UG-2026-0308', stageKey: 'CUMPLIMIENTO_10_DIAS' });
    expect(c308Compliance.headline).toBe('Día 12 de 10 hábiles · Cumplimiento');
    expect(c308Compliance.tone).toBe('red');

    const liveOverride = getProceduralClockForCaseStage({
      folio: 'UG-2026-0142',
      stageKey: 'RECURSO_15_DIAS',
      overrideCurrentDay: 16,
    });
    expect(liveOverride.tone).toBe('red');
    expect(liveOverride.headline).toBe('Día 16 de 15 hábiles · Recurso');
  });
});
