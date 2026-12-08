import { lazy, Suspense, useCallback, useState } from 'react';
import type { UGCaseBankEntry, UGCaseFactsMode } from '../../casebank/domain/ugCaseBankTypes';
import { NormativeLibraryModal } from '../../mesa1/ui/NormativeLibraryModal';
import type { Mesa2ToMesa3Handoff } from '../../mesa2/domain/longitudinalCase';
import { ChamberEnvironmentShell } from '../../office3d/ChamberEnvironment';
import {
  RoomSceneShell,
  type RoomPracticeMode,
  type RoomStationDefinition,
  type RoomStationState,
} from '../../office3d/RoomSceneShell';
import type { AdmissibilityEvaluationResult, AdmissibilityInput } from '../domain/admissibilityEngine';
import type { LongitudinalGrievanceAnalysis } from '../domain/longitudinalGrievanceAnalyzer';
import type { PublicInterestTestInput, PublicInterestTestResult } from '../domain/publicInterestTestValidator';
import type {
  ComplianceEvaluationInput,
  ComplianceEvaluationResult,
  Mesa3ResolutionEvaluation,
} from '../domain/resolutionAndComplianceEngine';
import { Mesa3AdmissibilityDesk } from './Mesa3AdmissibilityDesk';
import { Mesa3ComplianceDesk } from './Mesa3ComplianceDesk';
import { Mesa3ResolutionDesk } from './Mesa3ResolutionDesk';
import { MESA3_CHAMBER_LAYOUT, type Mesa3StationId } from './mesa3RoomConfig';

const LazyNormativeLibraryModal = lazy(() =>
  Promise.resolve({ default: NormativeLibraryModal }),
);

const NAVY = '#0f2d47';
const WOOD = '#68442a';
const WOOD_DARK = '#4d311d';
const GOLD = '#d4a238';
const PAPER = '#fbf7ee';

function FixtureBox({
  position,
  size,
  color,
  roughness = 0.72,
}: {
  readonly position: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  readonly color: string;
  readonly roughness?: number;
}): React.JSX.Element {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function MesaAdmisibilidad(): React.JSX.Element {
  return (
    <group name="mesa3-admisibilidad">
      <FixtureBox position={[0, 0.45, 0]} size={[1.05, 0.9, 0.72]} color={WOOD} />
      <FixtureBox position={[0, 0.92, 0]} size={[1.14, 0.07, 0.8]} color={WOOD_DARK} />
      <FixtureBox position={[-0.24, 0.97, 0.08]} size={[0.38, 0.03, 0.48]} color={PAPER} />
      {/* Brass justice scale */}
      <group position={[0.25, 0.96, -0.08]}>
        <FixtureBox position={[0, 0.02, 0]} size={[0.2, 0.04, 0.2]} color={GOLD} roughness={0.32} />
        <FixtureBox position={[0, 0.24, 0]} size={[0.03, 0.42, 0.03]} color={GOLD} roughness={0.32} />
        <FixtureBox position={[0, 0.42, 0]} size={[0.36, 0.025, 0.025]} color={GOLD} roughness={0.32} />
        <mesh position={[-0.16, 0.29, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.05, 0.03, 14]} />
          <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[0.16, 0.29, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.05, 0.03, 14]} />
          <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function EstacionEstudioFondo(): React.JSX.Element {
  return (
    <group name="mesa3-estudio-fondo">
      <FixtureBox position={[0, 0.76, 0]} size={[2.25, 0.09, 1.28]} color={WOOD} roughness={0.58} />
      {[-0.9, 0.9].flatMap((x) =>
        [-0.48, 0.48].map((z) => (
          <FixtureBox key={`${x}:${z}`} position={[x, 0.37, z]} size={[0.1, 0.72, 0.1]} color={WOOD_DARK} />
        )),
      )}
      <FixtureBox position={[-0.45, 0.84, -0.1]} size={[0.52, 0.06, 0.42]} color={NAVY} />
      <FixtureBox position={[0.12, 0.83, 0.08]} size={[0.48, 0.03, 0.4]} color={PAPER} />
      <FixtureBox position={[0.65, 0.86, -0.2]} size={[0.2, 0.14, 0.2]} color={NAVY} />
      <mesh position={[0.65, 1.02, -0.2]} castShadow>
        <cylinderGeometry args={[0.15, 0.21, 0.18, 16]} />
        <meshStandardMaterial color="#f5da88" emissive="#ffc46b" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function BibliotecaPrecedentes(): React.JSX.Element {
  return (
    <group name="mesa3-biblioteca-precedentes">
      <FixtureBox position={[0, 1.28, 0]} size={[1.45, 2.56, 0.54]} color={WOOD_DARK} />
      {[0.46, 1.04, 1.62, 2.18].map((y, row) => (
        <group key={y}>
          <FixtureBox position={[0, y - 0.18, 0.03]} size={[1.32, 0.045, 0.48]} color={WOOD} />
          {[-0.48, -0.32, -0.14, 0.04, 0.22, 0.4].map((x, idx) => (
            <FixtureBox
              key={x}
              position={[x, y, 0.06]}
              size={[0.11, 0.34, 0.3]}
              color={(row + idx) % 3 === 0 ? NAVY : (row + idx) % 2 === 0 ? '#7d2f2b' : '#2e5d47'}
            />
          ))}
        </group>
      ))}
      <FixtureBox position={[0, 2.54, 0.05]} size={[1.54, 0.09, 0.6]} color={GOLD} roughness={0.35} />
    </group>
  );
}

function PodioResolucion(): React.JSX.Element {
  return (
    <group name="mesa3-podio-resolucion">
      <FixtureBox position={[0, 0.12, 0]} size={[1.7, 0.24, 1.1]} color={WOOD_DARK} />
      <FixtureBox position={[0, 0.72, 0]} size={[1.05, 0.96, 0.68]} color={WOOD} />
      <FixtureBox position={[0, 1.24, 0]} size={[1.15, 0.08, 0.78]} color={NAVY} />
      <FixtureBox position={[0, 1.3, 0.06]} size={[0.62, 0.03, 0.46]} color={PAPER} />
      <FixtureBox position={[0, 0.76, 0.36]} size={[0.56, 0.32, 0.03]} color={NAVY} />
      <FixtureBox position={[0, 0.76, 0.38]} size={[0.42, 0.06, 0.02]} color={GOLD} />
      <mesh position={[0.38, 1.34, -0.14]} castShadow>
        <cylinderGeometry args={[0.06, 0.075, 0.12, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.32} />
      </mesh>
    </group>
  );
}

function ModuloCumplimiento(): React.JSX.Element {
  return (
    <group name="mesa3-modulo-cumplimiento">
      <FixtureBox position={[0, 0.46, 0]} size={[1.04, 0.92, 0.72]} color={WOOD} />
      <FixtureBox position={[0, 0.94, 0]} size={[1.12, 0.07, 0.8]} color={WOOD_DARK} />
      <FixtureBox position={[0, 1.12, -0.18]} size={[0.88, 0.34, 0.14]} color={NAVY} />
      <FixtureBox position={[0, 1.14, -0.1]} size={[0.68, 0.18, 0.02]} color="#49b879" />
      <FixtureBox position={[-0.18, 1.0, 0.14]} size={[0.42, 0.04, 0.34]} color={PAPER} />
    </group>
  );
}

function PonenciaChair(): React.JSX.Element {
  return (
    <group name="ponencia-chair" position={[-0.1, 0, -0.8]}>
      <FixtureBox position={[0, 0.56, 0]} size={[0.66, 0.14, 0.62]} color={NAVY} />
      <FixtureBox position={[0, 1.02, -0.26]} size={[0.68, 0.82, 0.1]} color={GOLD} />
      <FixtureBox position={[0, 1.03, -0.19]} size={[0.58, 0.7, 0.08]} color={NAVY} />
      <FixtureBox position={[0, 0.25, 0]} size={[0.46, 0.48, 0.46]} color={WOOD_DARK} />
    </group>
  );
}

export interface Mesa3PonenciaRoom3DProps {
  readonly caseEntry: UGCaseBankEntry;
  readonly factsMode: UGCaseFactsMode;
  readonly handoff: Mesa2ToMesa3Handoff;
  readonly grievanceAnalysis: LongitudinalGrievanceAnalysis;
  readonly admissibilityValidated: boolean;
  readonly filteredLitisSummary?: string;
  readonly admissibilityInput: AdmissibilityInput;
  readonly admissibilityResult: AdmissibilityEvaluationResult;
  readonly resolutionMotivation: string;
  readonly publicInterestInput: PublicInterestTestInput | null;
  readonly sealedResolution: Mesa3ResolutionEvaluation | null;
  readonly complianceInput: ComplianceEvaluationInput | null;
  readonly sealedCompliance: ComplianceEvaluationResult | null;
  readonly meritScorePercent: number;
  readonly initialMode?: RoomPracticeMode;
  readonly accumulatedAntecedents?: string | null;
  readonly onAdmissibilityInputChange: (next: AdmissibilityInput) => void;
  readonly onAdmissibilityValidated: (summary?: string) => void;
  readonly onSealResolution: (input: {
    readonly motivation: string;
    readonly publicInterestInput: PublicInterestTestInput | null;
    readonly publicInterestResult: PublicInterestTestResult | null;
    readonly resolutionResult: Mesa3ResolutionEvaluation;
  }) => void;
  readonly onRecordCompliance: (nextInput: ComplianceEvaluationInput, result: ComplianceEvaluationResult) => void;
  readonly onOpenFinalConstancia?: () => void;
  readonly onOpenDeskMode: () => void;
  readonly onReset: () => void;
  readonly onBack: () => void;
}

export function getMesa3RoomStationStates(input: {
  readonly isEvaluation: boolean;
  readonly isFixedFacts: boolean;
  readonly admissibilityValidated: boolean;
  readonly admDone: boolean;
  readonly resolutionDone: boolean;
  readonly complianceDone: boolean;
  readonly libraryOpen: boolean;
}): Readonly<Record<Mesa3StationId, RoomStationState>> {
  const {
    isEvaluation,
    isFixedFacts,
    admissibilityValidated,
    admDone,
    resolutionDone,
    complianceDone,
    libraryOpen,
  } = input;
  return {
    ADMISIBILIDAD: {
      completed: isFixedFacts ? admissibilityValidated : resolutionDone,
      unavailableReason: null,
    },
    FONDO: {
      completed: resolutionDone,
      unavailableReason:
        !isEvaluation && isFixedFacts && !admDone
          ? 'Valida primero la admisibilidad y el cómputo de plazos procesales.'
          : null,
    },
    PRECEDENTES: {
      completed: libraryOpen,
      unavailableReason: null,
    },
    RESOLUCION: {
      completed: resolutionDone,
      unavailableReason:
        !isEvaluation && isFixedFacts && !admDone
          ? 'Valida primero la admisibilidad en la Mesa de Admisibilidad.'
          : null,
    },
    CUMPLIMIENTO: {
      completed: complianceDone,
      unavailableReason:
        !isEvaluation && !resolutionDone
          ? 'Emite primero la resolución definitiva vinculante de la Autoridad Garante.'
          : null,
    },
  };
}

export function Mesa3PonenciaRoom3D({
  caseEntry,
  factsMode,
  handoff,
  grievanceAnalysis,
  admissibilityValidated,
  filteredLitisSummary,
  admissibilityInput,
  admissibilityResult,
  resolutionMotivation,
  publicInterestInput,
  sealedResolution,
  complianceInput,
  sealedCompliance,
  meritScorePercent,
  initialMode = 'PRACTICE',
  accumulatedAntecedents = null,
  onAdmissibilityInputChange,
  onAdmissibilityValidated,
  onSealResolution,
  onRecordCompliance,
  onOpenFinalConstancia,
  onOpenDeskMode,
  onReset,
  onBack,
}: Mesa3PonenciaRoom3DProps): React.JSX.Element {
  const mesa3Config = caseEntry.mesa3!;
  const isFixedFacts = factsMode === 'FIXED_FACTS';
  const [mode, setMode] = useState<RoomPracticeMode>(initialMode);
  const [activePoint, setActivePoint] = useState<Mesa3StationId | null>('ADMISIBILIDAD');
  const [openStation, setOpenStation] = useState<Mesa3StationId | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [evalNotice, setEvalNotice] = useState('');

  const isEvaluation = mode === 'EVALUATION';
  const admDone = !isFixedFacts || admissibilityValidated || Boolean(sealedResolution?.valid);
  const resolutionDone = Boolean(sealedResolution?.valid);
  const complianceDone = Boolean(sealedCompliance);

  const handleModeChange = (nextMode: RoomPracticeMode): void => {
    setMode(nextMode);
    setEvalNotice('');
    setOpenStation(null);
    setActivePoint(
      nextMode === 'EVALUATION'
        ? null
        : !admDone
          ? 'ADMISIBILIDAD'
          : !resolutionDone
            ? 'FONDO'
            : 'CUMPLIMIENTO',
    );
  };

  const stationStates = getMesa3RoomStationStates({
    isEvaluation,
    isFixedFacts,
    admissibilityValidated,
    admDone,
    resolutionDone,
    complianceDone,
    libraryOpen,
  });

  const stations: readonly RoomStationDefinition<Mesa3StationId>[] = [
    {
      id: 'ADMISIBILIDAD',
      label: 'Mesa de Admisibilidad y Plazos',
      shortLabel: 'Admisibilidad',
      stageLabel: 'Admisibilidad',
      purpose: 'Verificar oportunidad (15 días hábiles), prevención (5 días) y criterios de improcedencia 4/22 y 5/22.',
      iconPath: 'M4 5h16v14H4z M12 8v4l3 2',
      placement: MESA3_CHAMBER_LAYOUT.points.ADMISIBILIDAD,
      renderVisual: () => <MesaAdmisibilidad />,
    },
    {
      id: 'FONDO',
      label: 'Estación de Fondo y Agravios',
      shortLabel: 'Fondo',
      stageLabel: 'Fondo',
      purpose: 'Analizar agravios heredados, Prueba de Interés Público y selección de bloques de motivación.',
      iconPath: 'M3 9h18v10H3z M7 9V5h10v4',
      placement: MESA3_CHAMBER_LAYOUT.points.FONDO,
      renderVisual: () => <EstacionEstudioFondo />,
    },
    {
      id: 'PRECEDENTES',
      label: 'Biblioteca de Criterios y Precedentes',
      shortLabel: 'Precedentes',
      stageLabel: 'Precedentes',
      purpose: 'Consultar criterios IACIP 4/22, 5/22, plazos LTAIPEG y precedentes universitarios.',
      iconPath: 'M4 5h7v14H4z M13 5h7v14h-7z',
      placement: MESA3_CHAMBER_LAYOUT.points.PRECEDENTES,
      renderVisual: () => <BibliotecaPrecedentes />,
    },
    {
      id: 'RESOLUCION',
      label: 'Módulo de Resolución Definitiva',
      shortLabel: 'Resolución',
      stageLabel: 'Resolución',
      purpose: 'Emitir y sellar el sentido definitivo vinculante (Confirmar, Modificar o Revocar).',
      iconPath: 'M5 5h14v14H5z M8 11l3 3 5-5',
      placement: MESA3_CHAMBER_LAYOUT.points.RESOLUCION,
      renderVisual: () => <PodioResolucion />,
    },
    {
      id: 'CUMPLIMIENTO',
      label: 'Seguimiento de Cumplimiento',
      shortLabel: 'Cumplimiento',
      stageLabel: 'Cumplimiento',
      purpose: 'Supervisar plazos de cumplimiento (10 / 3 / 5 / 7 días hábiles), requerimientos y vista a OIC.',
      iconPath: 'M4 5h16v14H4z M8 12h8 M13 9l3 3-3 3',
      placement: MESA3_CHAMBER_LAYOUT.points.CUMPLIMIENTO,
      renderVisual: () => <ModuloCumplimiento />,
    },
  ];

  const renderEnvironment = useCallback(
    ({ animated, mugHeld }: { readonly animated: boolean; readonly mugHeld: boolean }) => (
      <ChamberEnvironmentShell
        animated={animated}
        plaqueTitle="AUTORIDAD GARANTE · UG"
        rugColor="#1a3146"
      >
        <PonenciaChair />
        {!mugHeld && (
          <group name="ponencia-desk-mug" position={[-0.28, 0.86, 0.72]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.055, 0.048, 0.11, 14]} />
              <meshStandardMaterial color="#f5f1e6" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.044, 14]} />
              <meshStandardMaterial color="#4a2c18" roughness={0.28} />
            </mesh>
          </group>
        )}
      </ChamberEnvironmentShell>
    ),
    [],
  );

  const completedCount =
    ((isFixedFacts ? admissibilityValidated : true) ? 1 : 0) +
    (resolutionDone ? 1 : 0) +
    (complianceDone ? 1 : 0);

  const nextStageId: Mesa3StationId | null = !isEvaluation
    ? !admDone
      ? 'ADMISIBILIDAD'
      : !resolutionDone
        ? 'FONDO'
        : !complianceDone
          ? 'CUMPLIMIENTO'
          : null
    : null;
  const nextStageLabel =
    nextStageId === 'ADMISIBILIDAD'
      ? 'Mesa de Admisibilidad'
      : nextStageId === 'FONDO'
        ? 'Estudio de Fondo'
        : nextStageId === 'CUMPLIMIENTO'
          ? 'Cumplimiento'
          : null;

  const instructionText = isEvaluation
    ? 'Evaluación en curso: explora la Sala de Ponencia y consulta Criterios/Precedentes sin pistas ni orden guiado.'
    : !admDone
      ? 'Paso recomendado: valida oportunidad procesal y criterios 4/22 y 5/22 en Admisibilidad.'
      : !resolutionDone
        ? 'Admisibilidad lista. Continúa en Estudio de Fondo o Resolución Definitiva.'
        : !complianceDone
          ? 'Resolución vinculante sellada. Supervisa plazos en Cumplimiento y Apremio.'
          : 'Recurso de revisión concluido y seguimiento de cumplimiento registrado.';

  const returnToRoom = (): void => {
    setOpenStation(null);
    setEvalNotice('');
    if (isEvaluation) setActivePoint(null);
  };

  let overlayContent: React.JSX.Element | null = null;
  if (openStation === 'ADMISIBILIDAD') {
    overlayContent = (
      <div className="mesa1-desk-overlay" data-scene-id="MESA3_ADMISIBILIDAD">
        <main className="mesa1-experience mesa1-experience--overlay">
          <div className="mesa3-shell">
            <div className="mesa3-tabs">
              <button type="button" className="mesa3-tab" onClick={returnToRoom}>
                ← Volver a la sala 3D
              </button>
              <span className="mesa1-experience__case-meta">
                {grievanceAnalysis.resourceFolio} · {isEvaluation ? 'Evaluación' : 'Práctica'}
              </span>
            </div>
            <Mesa3AdmissibilityDesk
              caseFolio={caseEntry.folio}
              resourceFolio={grievanceAnalysis.resourceFolio}
              factsMode={factsMode}
              fixedFacts={mesa3Config.admissibilityFixedFacts}
              admissibilityValidated={admissibilityValidated}
              onAdmissibilityValidated={onAdmissibilityValidated}
              input={admissibilityInput}
              result={admissibilityResult}
              locked={resolutionDone}
              onInputChange={onAdmissibilityInputChange}
              onContinueToResolution={() => {
                if (isEvaluation) returnToRoom();
                else setOpenStation('FONDO');
              }}
              accumulatedAntecedents={accumulatedAntecedents}
              onReturnHome={returnToRoom}
            />
          </div>
        </main>
      </div>
    );
  } else if (openStation === 'FONDO' || openStation === 'RESOLUCION') {
    if (isFixedFacts && !admDone) {
      overlayContent = (
        <div className="mesa1-desk-overlay" data-scene-id={`MESA3_${openStation}`}>
          <main className="mesa1-experience mesa1-experience--overlay">
            <section className="mesa1-task mesa1-feedback-card" aria-label="Estudio de Fondo y Resolución">
              <header className="mesa1-task__header mesa1-feedback-card__seal-head">
                <div className="mesa1-feedback-card__seal-title">
                  <span className="mesa1-feedback-card__medal" aria-hidden="true">AG</span>
                  <div>
                    <p className="mesa1-feedback-card__seal-tag">AUTORIDAD GARANTE · {caseEntry.folio}</p>
                    <h1>{openStation === 'FONDO' ? 'Estudio de Fondo y Agravios' : 'Módulo de Resolución Definitiva'}</h1>
                  </div>
                </div>
                <button type="button" className="mesa1-button mesa1-button--quiet" onClick={returnToRoom}>
                  Volver a la sala 3D
                </button>
              </header>
              <div className="mesa1-feedback-card__body">
                <div className="mesa1-task__case">
                  <p>
                    {isEvaluation
                      ? `No hay etapa de admisibilidad validada registrada todavía para el expediente ${caseEntry.folio}.`
                      : `Para emitir estudio de fondo y resolución vinculante en el expediente ${caseEntry.folio}, valida primero la etapa procesal en Admisibilidad.`}
                  </p>
                </div>
                <div className="mesa1-task__actions">
                  {!isEvaluation && (
                    <button
                      type="button"
                      className="mesa1-button mesa1-button--primary"
                      onClick={() => setOpenStation('ADMISIBILIDAD')}
                    >
                      Ir a Mesa de Admisibilidad
                    </button>
                  )}
                  <button type="button" className="mesa1-button mesa1-button--quiet" onClick={returnToRoom}>
                    Volver a la sala 3D
                  </button>
                </div>
              </div>
            </section>
          </main>
        </div>
      );
    } else {
      overlayContent = (
        <div className="mesa1-desk-overlay" data-scene-id={`MESA3_${openStation}`}>
          <main className="mesa1-experience mesa1-experience--overlay">
            <div className="mesa3-shell">
              <div className="mesa3-tabs">
                <button type="button" className="mesa3-tab" onClick={returnToRoom}>
                  ← Volver a la sala 3D
                </button>
                {(sealedResolution || sealedCompliance) && (
                  <button type="button" className="mesa3-tab" onClick={onReset}>
                    Reiniciar recurso {grievanceAnalysis.resourceFolio}
                  </button>
                )}
              </div>
              <Mesa3ResolutionDesk
                caseFolio={caseEntry.folio}
                factsMode={factsMode}
                filteredLitisNote={filteredLitisSummary}
                defaultMotivationDraft={mesa3Config.resolutionRule?.defaultMotivationDraft}
                handoff={handoff}
                admissibility={admissibilityResult}
                grievanceAnalysis={grievanceAnalysis}
                initialSense={sealedResolution?.sense}
                initialMotivation={resolutionMotivation || undefined}
                initialPublicInterest={publicInterestInput}
                sealedResolution={sealedResolution}
                onSealResolution={onSealResolution}
                onBackToAdmissibility={() => setOpenStation('ADMISIBILIDAD')}
                onContinueToCompliance={() => {
                  if (isEvaluation) returnToRoom();
                  else setOpenStation('CUMPLIMIENTO');
                }}
                onReturnHome={returnToRoom}
              />
            </div>
          </main>
        </div>
      );
    }
  } else if (openStation === 'CUMPLIMIENTO') {
    if (!sealedResolution?.valid) {
      overlayContent = (
        <div className="mesa1-desk-overlay" data-scene-id="MESA3_CUMPLIMIENTO">
          <main className="mesa1-experience mesa1-experience--overlay">
            <section className="mesa1-task mesa1-feedback-card" aria-label="Seguimiento de Cumplimiento">
              <header className="mesa1-task__header mesa1-feedback-card__seal-head">
                <div className="mesa1-feedback-card__seal-title">
                  <span className="mesa1-feedback-card__medal" aria-hidden="true">AG</span>
                  <div>
                    <p className="mesa1-feedback-card__seal-tag">EJECUCIÓN Y APREMIO · {caseEntry.folio}</p>
                    <h1>Seguimiento de Cumplimiento</h1>
                  </div>
                </div>
                <button type="button" className="mesa1-button mesa1-button--quiet" onClick={returnToRoom}>
                  Volver a la sala 3D
                </button>
              </header>
              <div className="mesa1-feedback-card__body">
                <div className="mesa1-task__case">
                  <p>
                    El control de plazos (10 / 3 / 5 / 7 días hábiles) se habilita tras sellar la resolución definitiva en Estudio de Fondo / Resolución.
                  </p>
                </div>
                <div className="mesa1-task__actions">
                  <button
                    type="button"
                    className="mesa1-button mesa1-button--primary"
                    onClick={() => setOpenStation(admDone ? 'RESOLUCION' : 'ADMISIBILIDAD')}
                  >
                    {admDone ? 'Ir a Resolución Definitiva' : 'Ir a Admisibilidad'}
                  </button>
                  <button type="button" className="mesa1-button mesa1-button--quiet" onClick={returnToRoom}>
                    Volver a la sala 3D
                  </button>
                </div>
              </div>
            </section>
          </main>
        </div>
      );
    } else {
      overlayContent = (
        <div className="mesa1-desk-overlay" data-scene-id="MESA3_CUMPLIMIENTO">
          <main className="mesa1-experience mesa1-experience--overlay">
            <div className="mesa3-shell">
              <div className="mesa3-tabs">
                <button type="button" className="mesa3-tab" onClick={returnToRoom}>
                  ← Volver a la sala 3D
                </button>
                {(sealedResolution || sealedCompliance) && (
                  <button type="button" className="mesa3-tab" onClick={onReset}>
                    Reiniciar recurso {grievanceAnalysis.resourceFolio}
                  </button>
                )}
              </div>
              <Mesa3ComplianceDesk
                caseFolio={caseEntry.folio}
                meritScorePercent={meritScorePercent}
                resourceFolio={grievanceAnalysis.resourceFolio}
                resolutionSense={sealedResolution.sense}
                factsMode={factsMode}
                fixedFacts={mesa3Config.complianceFixedFacts}
                initialComplianceInput={complianceInput}
                sealedCompliance={sealedCompliance}
                onRecordCompliance={onRecordCompliance}
                onBackToResolution={() => setOpenStation('RESOLUCION')}
                onOpenFinalConstancia={onOpenFinalConstancia}
                onReturnHome={returnToRoom}
              />
            </div>
          </main>
        </div>
      );
    }
  }

  return (
    <>
      <RoomSceneShell
        roomTestId="mesa3-3d-room"
        roomAriaLabel="Sala de Ponencia y Recurso de Revisión · Autoridad Garante UG"
        roomCaption="Sala de Ponencia · Autoridad Garante UG"
        roomEyebrow="Defensor Garante · Mesa 3"
        roomTitle="Recurso de Revisión · Autoridad Garante"
        caseFolio={`${caseEntry.folio} · ${grievanceAnalysis.resourceFolio}`}
        mode={mode}
        onModeChange={handleModeChange}
        stations={stations}
        layout={MESA3_CHAMBER_LAYOUT}
        stationStates={stationStates}
        activePoint={activePoint}
        onSelectPoint={(id) => {
          setActivePoint(id);
          setEvalNotice('');
        }}
        onOpenPoint={(id) => {
          if (id === 'PRECEDENTES') {
            setLibraryOpen(true);
            return;
          }
          setOpenStation(id);
        }}
        onBack={onBack}
        backLabel="Volver al tablero"
        instructionText={instructionText}
        missionTitle="Ponencia de Recurso AG"
        missionObjective="Califica admisibilidad, analiza fondo y prueba de interés público, emite resolución y supervisa cumplimiento."
        completedCount={completedCount}
        totalStages={3}
        celebrateTargetCount={3}
        nextStageId={nextStageId}
        nextStageLabel={nextStageLabel}
        onOpenDeskMode={onOpenDeskMode}
        deskModeLabel="Vista documental 2D"
        extraTopActions={
          <button
            type="button"
            className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn"
            data-testid="mesa3-3d-library-btn"
            onClick={() => setLibraryOpen(true)}
          >
            Biblioteca normativa
          </button>
        }
        evaluationSummaryCta={
          isEvaluation
            ? { label: 'Consultar Criterios y Normativa', onClick: () => setLibraryOpen(true) }
            : null
        }
        renderEnvironment={renderEnvironment}
        overlayContent={overlayContent}
        modalNotice={evalNotice}
        onDismissNotice={() => setEvalNotice('')}
      />
      {libraryOpen && (
        <Suspense fallback={null}>
          <LazyNormativeLibraryModal onClose={() => setLibraryOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
