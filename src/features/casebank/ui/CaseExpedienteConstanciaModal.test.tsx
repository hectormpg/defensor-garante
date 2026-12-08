import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getUGCaseByFolio } from '../domain/ugCaseBank';
import type { UGCaseFolio } from '../domain/ugCaseBankTypes';
import type { UGCaseProgressRecord } from '../persistence/caseBankProgressStore';
import { CaseBankSelector } from './CaseBankSelector';
import { CaseExpedienteConstanciaModal } from './CaseExpedienteConstanciaModal';

function makeProgressMap(
  overrides: Partial<Record<UGCaseFolio, UGCaseProgressRecord>>,
): Readonly<Record<UGCaseFolio, UGCaseProgressRecord>> {
  const empty = (folio: UGCaseFolio): UGCaseProgressRecord => ({
    folio,
    status: 'NOT_STARTED',
    mesa1Completed: false,
    mesa2Completed: false,
    mesa3Completed: false,
    mesa1Deliverable: null,
    mesa2Deliverable: null,
    mesa3Deliverable: null,
    lastSummary: null,
    updatedAt: null,
  });
  return {
    'UG-2026-0142': overrides['UG-2026-0142'] ?? empty('UG-2026-0142'),
    'UG-2026-0215': overrides['UG-2026-0215'] ?? empty('UG-2026-0215'),
    'UG-2026-0308': overrides['UG-2026-0308'] ?? empty('UG-2026-0308'),
    'UG-2026-0419': overrides['UG-2026-0419'] ?? empty('UG-2026-0419'),
  };
}

describe('CaseExpedienteConstanciaModal & CaseBankSelector', () => {
  it('renders complete Mesa 1 -> Mesa 2 -> Mesa 3 deliverables in UG-2026-0142 final constancia', () => {
    const entry = getUGCaseByFolio('UG-2026-0142');
    const progress: UGCaseProgressRecord = {
      folio: 'UG-2026-0142',
      status: 'COMPLETED',
      mesa1Completed: true,
      mesa2Completed: true,
      mesa3Completed: true,
      mesa1Deliverable: {
        folioRecepcion: 'UT-UG/REM-2026/0142',
        unidadesTurnadas: ['rh-ug', 'organo-interno-control-ug'],
        resultadoBusqueda: 'La evidencia permite continuar',
        sentidoSalida: 'Continuar a análisis de Mesa 2',
        dictamen: 'Conforme a criterios normativos UG',
        completedAt: '2026-12-08T10:00:00.000Z',
      },
      mesa2Deliverable: {
        sentidoComite: 'Modificada',
        accuracyPercent: 100,
        redactionSummary: '5 bloques · 0 subtestados · 0 sobretestados',
        blocksAppliedCount: 5,
        actaSummary: 'COMITÉ DE TRANSPARENCIA UG · MODIFICADA',
        completedAt: '2026-12-08T10:05:00.000Z',
      },
      mesa3Deliverable: {
        admisibilidad: 'Admitido a estudio de fondo',
        sentidoResolucion: 'CONFIRMAR',
        medidasCumplimiento: 'COMPLIED_ARCHIVED',
        dictamenFinal: 'Cumplimiento verificado · Expediente archivado',
        completedAt: '2026-12-08T10:10:00.000Z',
      },
      lastSummary: 'Cumplimiento verificado · Expediente archivado',
      updatedAt: '2026-12-08T10:10:00.000Z',
    };

    const html = renderToStaticMarkup(
      <CaseExpedienteConstanciaModal entry={entry} progress={progress} onClose={vi.fn()} />,
    );

    expect(html).toContain('ug-case-constancia-modal-UG-2026-0142');
    expect(html).toContain('constancia-stage-mesa1');
    expect(html).toContain('constancia-stage-mesa2');
    expect(html).toContain('constancia-stage-mesa3');
    expect(html).toContain('UT-UG/REM-2026/0142');
    expect(html).toContain('Modificada');
    expect(html).toContain('Admitido a estudio de fondo');
  });

  it('displays global counter, per-mesa summary and Ver constancia final CTA for concluded cases', () => {
    const map = makeProgressMap({
      'UG-2026-0215': {
        folio: 'UG-2026-0215',
        status: 'COMPLETED',
        mesa1Completed: true,
        mesa2Completed: true,
        mesa3Completed: false,
        mesa1Deliverable: {
          folioRecepcion: 'UT-UG/REM-2026/0215',
          unidadesTurnadas: ['dcsh-ug'],
          resultadoBusqueda: 'CONTEO_CERO',
          sentidoSalida: 'Remisión al Comité',
          dictamen: 'Práctica Mesa 1',
          completedAt: '2026-12-08T10:00:00.000Z',
        },
        mesa2Deliverable: {
          sentidoComite: 'Revocada',
          accuracyPercent: 100,
          redactionSummary: '0 bloques',
          blocksAppliedCount: 0,
          actaSummary: 'COMITÉ DE TRANSPARENCIA UG · REVOCADA',
          completedAt: '2026-12-08T10:05:00.000Z',
        },
        mesa3Deliverable: null,
        lastSummary: 'COMITÉ DE TRANSPARENCIA UG · REVOCADA',
        updatedAt: '2026-12-08T10:05:00.000Z',
      },
    });

    const html = renderToStaticMarkup(
      <CaseBankSelector
        progressByFolio={map}
        onOpenCase={vi.fn()}
        onOpenMesa1ForCase={vi.fn()}
        onViewConstancia={vi.fn()}
        onResetCase={vi.fn()}
      />,
    );

    expect(html).toContain('1/4');
    expect(html).toContain('data-testid="view-constancia-UG-2026-0215"');
    expect(html).toContain('data-testid="reset-case-UG-2026-0215"');
    expect(html).toContain('Revocada');
  });
});
