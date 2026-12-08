import { lazy, Suspense, useCallback, useState } from 'react';
import type { UGCaseBankEntry, UGCaseFactsMode } from '../../casebank/domain/ugCaseBankTypes';
import { NormativeLibraryModal } from '../../mesa1/ui/NormativeLibraryModal';
import { ChamberEnvironmentShell } from '../../office3d/ChamberEnvironment';
import {
  RoomSceneShell,
  type RoomPracticeMode,
  type RoomStationDefinition,
  type RoomStationState,
} from '../../office3d/RoomSceneShell';
import type { ComiteResolutionEvaluation, ComiteSessionProposal } from '../domain/comiteResolutionContract';
import type { Mesa1ToMesa2Handoff, Mesa2ToMesa3Handoff } from '../domain/longitudinalCase';
import type { PruebaDeDanoInput, PruebaDeDanoValidationResult } from '../domain/pruebaDeDanoValidator';
import type { PlayerRedactionMark, RedactionEvaluationResult } from '../domain/redactionEngine';
import { Mesa2ComiteDesk } from './Mesa2ComiteDesk';
import { Mesa2TestadoDesk } from './Mesa2TestadoDesk';
import { MESA2_CHAMBER_LAYOUT, type Mesa2StationId } from './mesa2RoomConfig';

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

function EstradoConvocatoria(): React.JSX.Element {
  return (
    <group name="mesa2-estrado-convocatoria">
      <FixtureBox position={[0, 0.52, 0]} size={[0.78, 1.04, 0.62]} color={WOOD} />
      <FixtureBox position={[0, 1.06, 0]} size={[0.88, 0.08, 0.72]} color={WOOD_DARK} />
      <FixtureBox position={[0, 1.13, 0.02]} size={[0.56, 0.04, 0.42]} color={PAPER} roughness={0.55} />
      <FixtureBox position={[0.24, 1.15, -0.14]} size={[0.22, 0.05, 0.06]} color={GOLD} roughness={0.35} />
      <FixtureBox position={[0, 0.68, 0.32]} size={[0.42, 0.24, 0.03]} color={NAVY} />
      <FixtureBox position={[0, 0.68, 0.34]} size={[0.34, 0.04, 0.02]} color={GOLD} />
    </group>
  );
}

function MesaPresidencialComite(): React.JSX.Element {
  return (
    <group name="mesa2-presidencial-table">
      <FixtureBox position={[0, 0.76, 0]} size={[2.55, 0.09, 1.45]} color={WOOD} roughness={0.58} />
      <FixtureBox position={[0, 0.81, 0]} size={[1.85, 0.015, 0.56]} color={NAVY} roughness={0.78} />
      {[-0.95, 0.95].flatMap((x) =>
        [-0.52, 0.52].map((z) => (
          <FixtureBox key={`${x}:${z}`} position={[x, 0.37, z]} size={[0.1, 0.72, 0.1]} color={WOOD_DARK} />
        )),
      )}
      {[-0.65, 0, 0.65].map((x) => (
        <group key={x} position={[x, 0.84, -0.44]}>
          <FixtureBox position={[0, 0, 0]} size={[0.38, 0.06, 0.12]} color={GOLD} roughness={0.35} />
          <FixtureBox position={[0, 0.01, 0.22]} size={[0.32, 0.02, 0.24]} color={PAPER} />
        </group>
      ))}
      <FixtureBox position={[-0.95, 0.86, 0.35]} size={[0.22, 0.12, 0.22]} color={NAVY} />
      <mesh position={[-0.95, 1.02, 0.35]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 0.18, 16]} />
        <meshStandardMaterial color="#f5da88" emissive="#ffc46b" emissiveIntensity={0.45} roughness={0.4} />
      </mesh>
    </group>
  );
}

function ModuloAnalisisDocumental(): React.JSX.Element {
  return (
    <group name="mesa2-modulo-analisis">
      <FixtureBox position={[0, 0.44, 0]} size={[1.18, 0.88, 0.82]} color={WOOD} />
      <FixtureBox position={[0, 0.91, 0]} size={[1.26, 0.07, 0.88]} color={WOOD_DARK} />
      <FixtureBox position={[-0.18, 0.96, 0.04]} size={[0.48, 0.02, 0.56]} color={PAPER} roughness={0.5} />
      <FixtureBox position={[0.32, 0.96, -0.14]} size={[0.18, 0.05, 0.06]} color={NAVY} />
      <FixtureBox position={[0.32, 0.96, 0.02]} size={[0.18, 0.05, 0.06]} color={GOLD} />
      <FixtureBox position={[0.38, 1.15, 0.24]} size={[0.06, 0.42, 0.06]} color={GOLD} roughness={0.35} />
    </group>
  );
}

function TableroVotacionColegiada(): React.JSX.Element {
  return (
    <group name="mesa2-tablero-votacion">
      <FixtureBox position={[0, 0.92, 0]} size={[1.82, 1.84, 0.24]} color={WOOD_DARK} />
      <FixtureBox position={[0, 1.18, 0.14]} size={[1.64, 1.18, 0.05]} color={NAVY} />
      {[-0.52, -0.17, 0.18, 0.52].map((x, idx) => (
        <group key={x} position={[x, 1.24, 0.18]}>
          <FixtureBox position={[0, 0, 0]} size={[0.26, 0.68, 0.03]} color="#173854" />
          <FixtureBox position={[0, 0.18, 0.02]} size={[0.16, 0.16, 0.02]} color={idx === 3 ? '#7ea0b7' : GOLD} />
        </group>
      ))}
      <FixtureBox position={[0, 0.44, 0.26]} size={[1.2, 0.12, 0.36]} color={WOOD} />
    </group>
  );
}

function EstacionEmisionActa(): React.JSX.Element {
  return (
    <group name="mesa2-estacion-acta">
      <FixtureBox position={[0, 0.48, 0]} size={[1.05, 0.96, 0.74]} color={WOOD} />
      <FixtureBox position={[0, 0.98, 0]} size={[1.14, 0.07, 0.82]} color={WOOD_DARK} />
      <FixtureBox position={[-0.22, 1.05, 0]} size={[0.42, 0.08, 0.48]} color={NAVY} />
      <FixtureBox position={[0.26, 1.04, 0.1]} size={[0.26, 0.03, 0.34]} color={PAPER} />
      <mesh position={[0.28, 1.1, -0.14]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.14, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.32} />
      </mesh>
    </group>
  );
}

function Mesa2ChamberChairs(): React.JSX.Element {
  return (
    <group name="mesa2-chamber-chairs">
      {[
        [-0.65, 0, -0.95],
        [-0.1, 0, -0.98],
        [0.55, 0, -0.95],
      ].map(([x, y, z], index) => (
        <group key={index} position={[x, y, z]}>
          <FixtureBox position={[0, 0.5, 0]} size={[0.48, 0.12, 0.46]} color={NAVY} />
          <FixtureBox position={[0, 0.88, -0.2]} size={[0.5, 0.7, 0.09]} color={NAVY} />
          <FixtureBox position={[0, 0.24, 0]} size={[0.38, 0.44, 0.38]} color={WOOD_DARK} />
        </group>
      ))}
    </group>
  );
}

export interface Mesa2ComiteRoom3DProps {
  readonly caseEntry: UGCaseBankEntry;
  readonly factsMode: UGCaseFactsMode;
  readonly mesa1Handoff: Mesa1ToMesa2Handoff;
  readonly marks: readonly PlayerRedactionMark[];
  readonly redactionResult: RedactionEvaluationResult | null;
  readonly sealedHandoff: Mesa2ToMesa3Handoff | null;
  readonly initialComiteProposal?: ComiteSessionProposal | null;
  readonly initialPruebaDeDanoInput?: PruebaDeDanoInput | null;
  readonly initialMode?: RoomPracticeMode;
  readonly onMarksChange: (marks: readonly PlayerRedactionMark[]) => void;
  readonly onConfirmRedactions: () => void;
  readonly onSealAgreement: (input: {
    readonly proposal: ComiteSessionProposal;
    readonly comiteResult: ComiteResolutionEvaluation;
    readonly pruebaDeDanoInput: PruebaDeDanoInput | null;
    readonly pruebaDeDanoResult: PruebaDeDanoValidationResult | null;
  }) => void;
  readonly onContinueToMesa3?: (handoff: Mesa2ToMesa3Handoff, currentMode?: RoomPracticeMode) => void;
  readonly onOpenFinalConstancia?: () => void;
  readonly onOpenDeskMode: () => void;
  readonly onReset: () => void;
  readonly onBack: () => void;
}

export function getMesa2RoomStationStates(input: {
  readonly isEvaluation: boolean;
  readonly convocatoriaReviewed: boolean;
  readonly testadoCompleted: boolean;
  readonly comiteCompleted: boolean;
}): Readonly<Record<Mesa2StationId, RoomStationState>> {
  const { isEvaluation, convocatoriaReviewed, testadoCompleted, comiteCompleted } = input;
  return {
    CONVOCATORIA: {
      completed: convocatoriaReviewed || testadoCompleted,
      unavailableReason: null,
    },
    MESA_PRESIDENCIAL: {
      completed: comiteCompleted,
      unavailableReason: null,
    },
    ANALISIS: {
      completed: testadoCompleted,
      unavailableReason: null,
    },
    VOTACION: {
      completed: comiteCompleted,
      unavailableReason:
        !isEvaluation && !testadoCompleted
          ? 'Confirma primero el análisis y la versión pública en el Módulo de Análisis.'
          : null,
    },
    ACTA: {
      completed: comiteCompleted,
      unavailableReason:
        !isEvaluation && !testadoCompleted
          ? 'Confirma primero la versión pública y delibera en el Tablero de Votación.'
          : null,
    },
  };
}

export function Mesa2ComiteRoom3D({
  caseEntry,
  factsMode,
  mesa1Handoff,
  marks,
  redactionResult,
  sealedHandoff,
  initialComiteProposal = null,
  initialPruebaDeDanoInput = null,
  initialMode = 'PRACTICE',
  onMarksChange,
  onConfirmRedactions,
  onSealAgreement,
  onContinueToMesa3,
  onOpenFinalConstancia,
  onOpenDeskMode,
  onReset,
  onBack,
}: Mesa2ComiteRoom3DProps): React.JSX.Element {
  const mesa2Config = caseEntry.mesa2!;
  const [mode, setMode] = useState<RoomPracticeMode>(initialMode);
  const [activePoint, setActivePoint] = useState<Mesa2StationId | null>('ANALISIS');
  const [openStation, setOpenStation] = useState<Mesa2StationId | null>(null);
  const [convocatoriaReviewed, setConvocatoriaReviewed] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [evalNotice, setEvalNotice] = useState('');

  const isEvaluation = mode === 'EVALUATION';
  const testadoCompleted = redactionResult !== null;
  const comiteCompleted = Boolean(sealedHandoff?.comiteResult?.valid);

  const handleModeChange = (nextMode: RoomPracticeMode): void => {
    setMode(nextMode);
    setEvalNotice('');
    setOpenStation(null);
    setActivePoint(nextMode === 'EVALUATION' ? null : testadoCompleted ? 'VOTACION' : 'ANALISIS');
  };

  const stationStates = getMesa2RoomStationStates({
    isEvaluation,
    convocatoriaReviewed,
    testadoCompleted,
    comiteCompleted,
  });

  const stations: readonly RoomStationDefinition<Mesa2StationId>[] = [
    {
      id: 'CONVOCATORIA',
      label: 'Estrado de Convocatoria',
      shortLabel: 'Convocatoria',
      stageLabel: 'Convocatoria',
      purpose: 'Consultar remisión institucional, antecedentes del caso y orden del día del Comité UG.',
      iconPath: 'M4 5h16v14H4z M8 9h8 M8 13h5',
      placement: MESA2_CHAMBER_LAYOUT.points.CONVOCATORIA,
      renderVisual: () => <EstradoConvocatoria />,
    },
    {
      id: 'MESA_PRESIDENCIAL',
      label: 'Mesa de Sesión Presidencial',
      shortLabel: 'Presidencial',
      stageLabel: 'Sesión',
      purpose: 'Presidir el quórum del Comité de Transparencia (Presidencia, Abogado General, Defensoría DDHH y UT).',
      iconPath: 'M3 9h18v10H3z M7 9V5h10v4',
      placement: MESA2_CHAMBER_LAYOUT.points.MESA_PRESIDENCIAL,
      renderVisual: () => <MesaPresidencialComite />,
    },
    {
      id: 'ANALISIS',
      label: 'Módulo de Análisis y Testado',
      shortLabel: 'Análisis',
      stageLabel: 'Análisis',
      purpose: 'Clasificar reserva, prueba de daño, inexistencia o emitir versión pública con plumones.',
      iconPath: 'M4 4h16v16H4z M8 8h8 M8 12h4',
      placement: MESA2_CHAMBER_LAYOUT.points.ANALISIS,
      renderVisual: () => <ModuloAnalisisDocumental />,
    },
    {
      id: 'VOTACION',
      label: 'Tablero de Votación Colegiada',
      shortLabel: 'Votación',
      stageLabel: 'Votación',
      purpose: 'Registrar votos colegiados (Confirmar, Modificar o Revocar) y motivación jurídica.',
      iconPath: 'M5 5h14v14H5z M8 11l3 3 5-5',
      placement: MESA2_CHAMBER_LAYOUT.points.VOTACION,
      renderVisual: () => <TableroVotacionColegiada />,
    },
    {
      id: 'ACTA',
      label: 'Estación de Acta y Resolución',
      shortLabel: 'Acta',
      stageLabel: 'Acta',
      purpose: 'Emitir el acuerdo sellado del Comité UG y habilitar la remisión o cierre.',
      iconPath: 'M4 5h16v14H4z M8 12h8 M13 9l3 3-3 3',
      placement: MESA2_CHAMBER_LAYOUT.points.ACTA,
      renderVisual: () => <EstacionEmisionActa />,
    },
  ];

  const renderEnvironment = useCallback(
    ({ animated, mugHeld }: { readonly animated: boolean; readonly mugHeld: boolean }) => (
      <ChamberEnvironmentShell
        animated={animated}
        plaqueTitle="COMITÉ DE TRANSPARENCIA · UG"
        rugColor="#123149"
      >
        <Mesa2ChamberChairs />
        {!mugHeld && (
          <group name="committee-desk-mug" position={[-0.28, 0.87, 0.82]}>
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
    (convocatoriaReviewed || testadoCompleted ? 1 : 0) +
    (testadoCompleted ? 1 : 0) +
    (comiteCompleted ? 2 : 0);

  const nextStageId: Mesa2StationId | null = !isEvaluation
    ? !testadoCompleted
      ? 'ANALISIS'
      : !comiteCompleted
        ? 'VOTACION'
        : null
    : null;
  const nextStageLabel =
    nextStageId === 'ANALISIS'
      ? 'Módulo de Análisis'
      : nextStageId === 'VOTACION'
        ? 'Tablero de Votación'
        : null;

  const instructionText = isEvaluation
    ? 'Evaluación en curso: explora la Sala del Comité y consulta la normativa sin pistas ni orden guiado.'
    : !testadoCompleted
      ? 'Paso recomendado: acércate al Módulo de Análisis para revisar el expediente y confirmar la versión pública.'
      : !comiteCompleted
        ? 'Versión pública confirmada. Continúa en el Tablero de Votación Colegiada para emitir el acuerdo del Comité.'
        : 'Acuerdo del Comité de Transparencia emitido y sellado.';

  const returnToRoom = (): void => {
    setOpenStation(null);
    setEvalNotice('');
    if (isEvaluation) setActivePoint(null);
  };

  let overlayContent: React.JSX.Element | null = null;
  if (openStation === 'CONVOCATORIA') {
    overlayContent = (
      <div className="mesa1-desk-overlay" data-scene-id="MESA2_CONVOCATORIA">
        <main className="mesa1-experience mesa1-experience--overlay">
          <section className="mesa1-task mesa1-feedback-card" aria-label="Estrado de Convocatoria y Orden del Día">
            <header className="mesa1-task__header mesa1-feedback-card__seal-head">
              <div className="mesa1-feedback-card__seal-title">
                <span className="mesa1-feedback-card__medal" aria-hidden="true">CT</span>
                <div>
                  <p className="mesa1-feedback-card__seal-tag">COMITÉ DE TRANSPARENCIA UG · {caseEntry.folio}</p>
                  <h1>Convocatoria y Orden del Día</h1>
                </div>
              </div>
              <button type="button" className="mesa1-button mesa1-button--quiet" onClick={returnToRoom}>
                Volver a la sala 3D
              </button>
            </header>
            <div className="mesa1-feedback-card__body">
              <div className="mesa1-task__case">
                <h2>{caseEntry.shortTitle}</h2>
                <p><strong>Tema:</strong> {caseEntry.topic}</p>
                <p><strong>Resumen del asunto:</strong> {caseEntry.summary}</p>
                <p>
                  <strong>Antecedentes de Mesa 1:</strong> {mesa1Handoff.receptionFolio ?? mesa1Handoff.sourceCaseId} ·{' '}
                  Unidades: {mesa1Handoff.routingAreaIds.join(', ') || 'UG'} · Búsqueda: {mesa1Handoff.searchOutcome}
                  {mesa1Handoff.outputLabel ? ` · Salida: ${mesa1Handoff.outputLabel}` : ''}
                </p>
                <p>
                  <strong>Oficio / remisión SISAI:</strong> Folio {caseEntry.remisionEmail.folioSisai} ·{' '}
                  {caseEntry.remisionEmail.asuntoEnPrimeraPersona}
                </p>
              </div>
              <div className="mesa1-task__actions">
                <button
                  type="button"
                  className="mesa1-button mesa1-button--primary"
                  onClick={() => {
                    setConvocatoriaReviewed(true);
                    setOpenStation('ANALISIS');
                  }}
                >
                  Registrar lectura y pasar al Módulo de Análisis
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
  } else if (openStation === 'ANALISIS') {
    overlayContent = (
      <div className="mesa1-desk-overlay" data-scene-id="MESA2_ANALISIS">
        <main className="mesa1-experience mesa1-experience--overlay">
          <div className="mesa2-shell">
            <div className="mesa2-tabs">
              <button type="button" className="mesa2-tab" onClick={returnToRoom}>
                ← Volver a la sala 3D
              </button>
              <span className="mesa1-experience__case-meta">
                {caseEntry.folio} · {isEvaluation ? 'Evaluación' : 'Práctica'}
              </span>
            </div>
            <Mesa2TestadoDesk
              expedienteFolio={caseEntry.folio}
              requestNarrative={mesa2Config.requestNarrative}
              cleanDocument={mesa2Config.cleanDocument}
              sectionHeadings={mesa2Config.sectionHeadings}
              mesa1Handoff={mesa1Handoff}
              marks={marks}
              evaluationResult={redactionResult}
              locked={testadoCompleted}
              onMarksChange={onMarksChange}
              onConfirmRedactions={onConfirmRedactions}
              onContinueToComite={() => {
                if (isEvaluation) {
                  returnToRoom();
                } else {
                  setOpenStation('VOTACION');
                }
              }}
              onReturnHome={returnToRoom}
            />
          </div>
        </main>
      </div>
    );
  } else if (openStation === 'MESA_PRESIDENCIAL' || openStation === 'VOTACION' || openStation === 'ACTA') {
    if (!redactionResult) {
      overlayContent = (
        <div className="mesa1-desk-overlay" data-scene-id={`MESA2_${openStation}`}>
          <main className="mesa1-experience mesa1-experience--overlay">
            <section className="mesa1-task mesa1-feedback-card" aria-label="Sesión del Comité UG">
              <header className="mesa1-task__header mesa1-feedback-card__seal-head">
                <div className="mesa1-feedback-card__seal-title">
                  <span className="mesa1-feedback-card__medal" aria-hidden="true">UG</span>
                  <div>
                    <p className="mesa1-feedback-card__seal-tag">SALA DE SESIÓN · {caseEntry.folio}</p>
                    <h1>{openStation === 'ACTA' ? 'Emisión de Acta y Resolución' : openStation === 'VOTACION' ? 'Tablero de Votación Colegiada' : 'Mesa de Sesión Presidencial'}</h1>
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
                      ? `No hay versión pública registrada todavía para el expediente ${caseEntry.folio}.`
                      : `El expediente ${caseEntry.folio} aún requiere confirmar la revisión documental en el Módulo de Análisis antes de emitir acuerdo colegiado.`}
                  </p>
                  <p>
                    Integrantes convocados: Secretaría General, Oficina del Abogado General, Defensoría de los Derechos Humanos y Unidad de Transparencia (voz sin voto).
                  </p>
                </div>
                <div className="mesa1-task__actions">
                  {!isEvaluation && (
                    <button
                      type="button"
                      className="mesa1-button mesa1-button--primary"
                      onClick={() => setOpenStation('ANALISIS')}
                    >
                      Ir al Módulo de Análisis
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
        <div className="mesa1-desk-overlay" data-scene-id={`MESA2_${openStation}`}>
          <main className="mesa1-experience mesa1-experience--overlay">
            <div className="mesa2-shell">
              <div className="mesa2-tabs">
                <button type="button" className="mesa2-tab" onClick={returnToRoom}>
                  ← Volver a la sala 3D
                </button>
                {(redactionResult || sealedHandoff) && (
                  <button type="button" className="mesa2-tab" onClick={onReset}>
                    Reiniciar expediente {caseEntry.folio}
                  </button>
                )}
              </div>
              <Mesa2ComiteDesk
                expedienteFolio={caseEntry.folio}
                caseFolio={caseEntry.folio}
                factsMode={factsMode}
                fixedFacts={mesa2Config.fixedFacts}
                continuesToMesa3={mesa2Config.continuesToMesa3}
                pendingComplaintSummary={mesa2Config.pendingComplaintSummary}
                redactionResult={redactionResult}
                initialComiteProposal={initialComiteProposal}
                initialPruebaDeDanoInput={initialPruebaDeDanoInput}
                sealedEvaluation={sealedHandoff?.comiteResult ?? null}
                onSealAgreement={onSealAgreement}
                onBackToTestado={() => setOpenStation('ANALISIS')}
                onContinueToMesa3={
                  mesa2Config.continuesToMesa3 && onContinueToMesa3 && sealedHandoff
                    ? () => onContinueToMesa3(sealedHandoff, mode)
                    : undefined
                }
                onOpenFinalConstancia={!mesa2Config.continuesToMesa3 ? onOpenFinalConstancia : undefined}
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
        roomTestId="mesa2-3d-room"
        roomAriaLabel="Sala de Sesión del Comité de Transparencia UG"
        roomCaption="Sala de Sesión · Comité de Transparencia UG"
        roomEyebrow="Defensor Garante · Mesa 2"
        roomTitle="Comité de Transparencia UG"
        caseFolio={caseEntry.folio}
        mode={mode}
        onModeChange={handleModeChange}
        stations={stations}
        layout={MESA2_CHAMBER_LAYOUT}
        stationStates={stationStates}
        activePoint={activePoint}
        onSelectPoint={(id) => {
          setActivePoint(id);
          setEvalNotice('');
        }}
        onOpenPoint={(id) => {
          setOpenStation(id);
        }}
        onBack={onBack}
        backLabel="Volver al tablero"
        instructionText={instructionText}
        missionTitle="Sesión del Comité UG"
        missionObjective="Analiza la versión pública o reserva, verifica quórum/prueba de daño y emite el acuerdo colegiado."
        completedCount={completedCount}
        totalStages={4}
        celebrateTargetCount={4}
        nextStageId={nextStageId}
        nextStageLabel={nextStageLabel}
        onOpenDeskMode={onOpenDeskMode}
        deskModeLabel="Vista documental 2D"
        extraTopActions={
          <button
            type="button"
            className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn"
            data-testid="mesa2-3d-library-btn"
            onClick={() => setLibraryOpen(true)}
          >
            Biblioteca normativa
          </button>
        }
        evaluationSummaryCta={
          isEvaluation
            ? { label: 'Consultar Biblioteca Normativa', onClick: () => setLibraryOpen(true) }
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
