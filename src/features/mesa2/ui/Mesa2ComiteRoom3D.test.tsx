import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getUGCaseByFolio } from '../../casebank/domain/ugCaseBank';
import { ChamberEnvironmentShell } from '../../office3d/ChamberEnvironment';
import { getMesa2RoomStationStates, Mesa2ComiteRoom3D } from './Mesa2ComiteRoom3D';

vi.mock('@react-three/fiber', () => ({
  Canvas: () => null,
  useFrame: () => undefined,
  useThree: () => () => undefined,
}));

describe('Mesa2ComiteRoom3D', () => {
  const entry = getUGCaseByFolio('UG-2026-0308');
  const defaultHandoff = entry.mesa2!.defaultMesa1Handoff;

  it('renders animated clock, UG Comité plaque, and dynamic window light beam in ChamberEnvironmentShell', () => {
    const html = renderToStaticMarkup(
      <ChamberEnvironmentShell animated plaqueTitle="COMITÉ DE TRANSPARENCIA · UG" rugColor="#123149" />,
    );
    expect(html).toContain('institutional-wall-sign');
    expect(html).toContain('institutional-wall-clock');
    expect(html).toContain('clock-minute-hand');
    expect(html).toContain('clock-second-hand');
    expect(html).toContain('afternoon-window-rays');
  });

  it('renders all five Mesa 2 Comité stations, Practice step hint, and Normative Library CTA', () => {
    const html = renderToStaticMarkup(
      <Mesa2ComiteRoom3D
        caseEntry={entry}
        factsMode="FIXED_FACTS"
        mesa1Handoff={defaultHandoff}
        marks={[]}
        redactionResult={null}
        sealedHandoff={null}
        onMarksChange={vi.fn()}
        onConfirmRedactions={vi.fn()}
        onSealAgreement={vi.fn()}
        onOpenDeskMode={vi.fn()}
        onReset={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(html).toContain('data-testid="mesa2-3d-room"');
    expect(html).toContain('data-testid="room-navigation-hud"');
    expect(html).toContain('Convocatoria');
    expect(html).toContain('Presidencial');
    expect(html).toContain('Análisis');
    expect(html).toContain('Votación');
    expect(html).toContain('Acta');
    expect(html).toContain('Paso recomendado:');
    expect(html).toContain('data-testid="mesa2-3d-library-btn"');
  });

  it('enforces sequence gates in Practice mode and removes all gates in Evaluation mode', () => {
    const practice = getMesa2RoomStationStates({
      isEvaluation: false,
      convocatoriaReviewed: false,
      testadoCompleted: false,
      comiteCompleted: false,
    });
    expect(practice.ANALISIS.unavailableReason).toBeNull();
    expect(practice.VOTACION.unavailableReason).toBeTruthy();
    expect(practice.ACTA.unavailableReason).toBeTruthy();

    const evaluation = getMesa2RoomStationStates({
      isEvaluation: true,
      convocatoriaReviewed: false,
      testadoCompleted: false,
      comiteCompleted: false,
    });
    expect(evaluation.CONVOCATORIA.unavailableReason).toBeNull();
    expect(evaluation.MESA_PRESIDENCIAL.unavailableReason).toBeNull();
    expect(evaluation.ANALISIS.unavailableReason).toBeNull();
    expect(evaluation.VOTACION.unavailableReason).toBeNull();
    expect(evaluation.ACTA.unavailableReason).toBeNull();
  });
});
