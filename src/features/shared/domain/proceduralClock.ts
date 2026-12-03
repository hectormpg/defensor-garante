import type { UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';

export type ProceduralClockTone = 'green' | 'amber' | 'red';

export type ProceduralStageKey =
  | 'RESPUESTA_5_DIAS'
  | 'COMITE_UG_4_DIAS'
  | 'RECURSO_15_DIAS'
  | 'FONDO_AUTORIDAD_GARANTE'
  | 'CUMPLIMIENTO_10_DIAS';

export interface ProceduralClockData {
  readonly stageKey: ProceduralStageKey;
  readonly stageLabel: string;
  readonly currentDay: number;
  readonly totalDays: number;
  readonly headline: string;
  readonly detailText: string;
  readonly tone: ProceduralClockTone;
  readonly toneLabel: string;
  readonly progressPercent: number;
}

const STAGE_LABELS: Readonly<Record<ProceduralStageKey, string>> = Object.freeze({
  RESPUESTA_5_DIAS: 'Respuesta',
  COMITE_UG_4_DIAS: 'Comité UG',
  RECURSO_15_DIAS: 'Recurso',
  FONDO_AUTORIDAD_GARANTE: 'Fondo AG',
  CUMPLIMIENTO_10_DIAS: 'Cumplimiento',
});

const STAGE_DEFAULT_TOTALS: Readonly<Record<ProceduralStageKey, number>> = Object.freeze({
  RESPUESTA_5_DIAS: 5,
  COMITE_UG_4_DIAS: 4,
  RECURSO_15_DIAS: 15,
  FONDO_AUTORIDAD_GARANTE: 20,
  CUMPLIMIENTO_10_DIAS: 10,
});

export function evaluateProceduralClockTone(currentDay: number, totalDays: number): {
  readonly tone: ProceduralClockTone;
  readonly toneLabel: string;
} {
  if (totalDays <= 0 || currentDay > totalDays) {
    return Object.freeze({ tone: 'red', toneLabel: 'Plazo vencido' });
  }
  const remaining = totalDays - currentDay;
  const ratio = currentDay / totalDays;
  if (remaining <= 1 || ratio >= 0.75) {
    return Object.freeze({ tone: 'amber', toneLabel: 'Por vencer' });
  }
  return Object.freeze({ tone: 'green', toneLabel: 'En tiempo' });
}

export function buildProceduralClockData(input: {
  readonly stageKey: ProceduralStageKey;
  readonly currentDay: number;
  readonly totalDays?: number;
}): ProceduralClockData {
  const totalDays = input.totalDays ?? STAGE_DEFAULT_TOTALS[input.stageKey];
  const currentDay = Math.max(0, Math.round(input.currentDay));
  const stageLabel = STAGE_LABELS[input.stageKey];
  const { tone, toneLabel } = evaluateProceduralClockTone(currentDay, totalDays);
  const remaining = totalDays - currentDay;
  const progressPercent =
    totalDays <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((currentDay / totalDays) * 100)));

  const detailText =
    remaining > 0
      ? remaining === 1
        ? 'Último día hábil antes del vencimiento.'
        : `Restan ${remaining} días hábiles del plazo reglamentario.`
      : remaining === 0
        ? 'Vence hoy al cierre del día hábil.'
        : `Excedido por ${Math.abs(remaining)} ${Math.abs(remaining) === 1 ? 'día hábil' : 'días hábiles'}.`;

  return Object.freeze({
    stageKey: input.stageKey,
    stageLabel,
    currentDay,
    totalDays,
    headline: `Día ${currentDay} de ${totalDays} hábiles · ${stageLabel}`,
    detailText,
    tone,
    toneLabel,
    progressPercent,
  });
}

const CASE_STAGE_DAYS: Readonly<
  Record<UGCaseFolio, Readonly<Partial<Record<ProceduralStageKey, number>>>>
> = Object.freeze({
  'UG-2026-0142': Object.freeze({
    RESPUESTA_5_DIAS: 4,
    COMITE_UG_4_DIAS: 3,
    RECURSO_15_DIAS: 10,
    FONDO_AUTORIDAD_GARANTE: 14,
    CUMPLIMIENTO_10_DIAS: 9,
  }),
  'UG-2026-0215': Object.freeze({
    RESPUESTA_5_DIAS: 3,
    COMITE_UG_4_DIAS: 2,
  }),
  'UG-2026-0308': Object.freeze({
    RESPUESTA_5_DIAS: 4,
    COMITE_UG_4_DIAS: 3,
    RECURSO_15_DIAS: 8,
    FONDO_AUTORIDAD_GARANTE: 16,
    CUMPLIMIENTO_10_DIAS: 12,
  }),
  'UG-2026-0419': Object.freeze({
    RESPUESTA_5_DIAS: 5,
    COMITE_UG_4_DIAS: 3,
    RECURSO_15_DIAS: 12,
    FONDO_AUTORIDAD_GARANTE: 17,
    CUMPLIMIENTO_10_DIAS: 7,
  }),
});

export function getProceduralClockForCaseStage(input: {
  readonly folio?: UGCaseFolio | string;
  readonly stageKey: ProceduralStageKey;
  readonly overrideCurrentDay?: number;
}): ProceduralClockData {
  if (input.overrideCurrentDay !== undefined) {
    return buildProceduralClockData({
      stageKey: input.stageKey,
      currentDay: input.overrideCurrentDay,
    });
  }
  const byCase =
    input.folio && input.folio in CASE_STAGE_DAYS
      ? CASE_STAGE_DAYS[input.folio as UGCaseFolio][input.stageKey]
      : undefined;
  const fallbackByStage: Readonly<Record<ProceduralStageKey, number>> = {
    RESPUESTA_5_DIAS: 4,
    COMITE_UG_4_DIAS: 3,
    RECURSO_15_DIAS: 10,
    FONDO_AUTORIDAD_GARANTE: 14,
    CUMPLIMIENTO_10_DIAS: 8,
  };
  return buildProceduralClockData({
    stageKey: input.stageKey,
    currentDay: byCase ?? fallbackByStage[input.stageKey],
  });
}
