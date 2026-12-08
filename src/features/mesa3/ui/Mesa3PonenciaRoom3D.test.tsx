import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getUGCaseByFolio } from '../../casebank/domain/ugCaseBank';
import { ChamberEnvironmentShell } from '../../office3d/ChamberEnvironment';
import { evaluateAdmissibility } from '../domain/admissibilityEngine';
import { analyzeLongitudinalGrievance } from '../domain/longitudinalGrievanceAnalyzer';
import { getMesa3RoomStationStates, Mesa3PonenciaRoom3D } from './Mesa3PonenciaRoom3D';

vi.mock('@react-three/fiber', () => ({
  Canvas: () => null,
  useFrame: () => undefined,
  useThree: () => () => undefined,
}));

describe('Mesa3PonenciaRoom3D', () => {
  const entry = getUGCaseByFolio('UG-2026-0419');
  const mesa3Config = entry.mesa3!;
  const handoff = mesa3Config.createFallbackMesa2Snapshot();
  const grievanceAnalysis = analyzeLongitudinalGrievance(handoff, 'DIRECT_FALLBACK_SNAPSHOT');
  const admInput = mesa3Config.admissibilityFixedFacts.fixedInput;
  const admResult = evaluateAdmissibility(admInput);

  it('renders animated clock and Autoridad Garante Ponencia plaque in ChamberEnvironmentShell', () => {
    const html = renderToStaticMarkup(
      <ChamberEnvironmentShell animated plaqueTitle="PONENCIA AUTORIDAD GARANTE · UG" rugColor="#16293d" />,
    );
    expect(html).toContain('institutional-wall-sign');
    expect(html).toContain('institutional-wall-clock');
    expect(html).toContain('clock-second-hand');
    expect(html).toContain('afternoon-window-rays');
  });

  it('renders all five Mesa 3 Ponencia stations and Practice step hint', () => {
    const html = renderToStaticMarkup(
      <Mesa3PonenciaRoom3D
        caseEntry={entry}
        factsMode="FIXED_FACTS"
        handoff={handoff}
        grievanceAnalysis={grievanceAnalysis}
        admissibilityValidated={false}
        admissibilityInput={admInput}
        admissibilityResult={admResult}
        resolutionMotivation=""
        publicInterestInput={null}
        sealedResolution={null}
        complianceInput={null}
        sealedCompliance={null}
        meritScorePercent={100}
        onAdmissibilityInputChange={vi.fn()}
        onAdmissibilityValidated={vi.fn()}
        onSealResolution={vi.fn()}
        onRecordCompliance={vi.fn()}
        onOpenDeskMode={vi.fn()}
        onReset={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(html).toContain('data-testid="mesa3-3d-room"');
    expect(html).toContain('data-testid="room-navigation-hud"');
    expect(html).toContain('Admisibilidad');
    expect(html).toContain('Fondo');
    expect(html).toContain('Precedentes');
    expect(html).toContain('Resolución');
    expect(html).toContain('Cumplimiento');
    expect(html).toContain('Paso recomendado:');
    expect(html).toContain('data-testid="mesa3-3d-library-btn"');
  });

  it('enforces Admisibilidad & Resolución gates in Practice and unlocks all stations in Evaluation', () => {
    const practice = getMesa3RoomStationStates({
      isEvaluation: false,
      isFixedFacts: true,
      admissibilityValidated: false,
      admDone: false,
      resolutionDone: false,
      complianceDone: false,
      libraryOpen: false,
    });
    expect(practice.ADMISIBILIDAD.unavailableReason).toBeNull();
    expect(practice.PRECEDENTES.unavailableReason).toBeNull();
    expect(practice.FONDO.unavailableReason).toBeTruthy();
    expect(practice.RESOLUCION.unavailableReason).toBeTruthy();
    expect(practice.CUMPLIMIENTO.unavailableReason).toBeTruthy();

    const evaluation = getMesa3RoomStationStates({
      isEvaluation: true,
      isFixedFacts: true,
      admissibilityValidated: false,
      admDone: false,
      resolutionDone: false,
      complianceDone: false,
      libraryOpen: false,
    });
    expect(evaluation.ADMISIBILIDAD.unavailableReason).toBeNull();
    expect(evaluation.FONDO.unavailableReason).toBeNull();
    expect(evaluation.PRECEDENTES.unavailableReason).toBeNull();
    expect(evaluation.RESOLUCION.unavailableReason).toBeNull();
    expect(evaluation.CUMPLIMIENTO.unavailableReason).toBeNull();
  });
});
