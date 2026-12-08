import type { EvidenceReaderState } from '../../documents/EvidenceReader';
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { createMesa1CaseSnapshot, createMesa1FoundationBundle } from '../foundationAdapter';
import type { Mesa1Mode } from '../foundationAdapter';
import type { InteractionPointId } from '../domain/interactionGraph';
import { INTERACTION_POINT_IDS, INTERACTION_POINTS } from '../content/interactionPoints';
import { UG_CASE_BANK } from '../../casebank/domain/ugCaseBank';
import type { UGCaseMesa1Deliverable } from '../../casebank/domain/ugCaseBankTypes';
import { createBrowserCaseBankProgressStore } from '../../casebank/persistence/caseBankProgressStore';
import { SolicitudRemisionModal } from '../../casebank/ui/SolicitudRemisionModal';
import { NormativeLibraryModal } from './NormativeLibraryModal';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createMesa1CaseVariants } from '../content/caseVariants';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { createMesa1Attempt, type Mesa1Attempt } from '../application/createMesa1Attempt';
import { createMesa1IntroductoryPracticeAttempt } from '../application/introductoryPractice';
import { createExperimentalNominaFullProcessAttempt } from '../application/experimentalNominaPractice';
import { createNominaFullProcessPracticeVariant, NOMINA_FULL_PROCESS_PRACTICE_ID } from '../content/caseVariants/nominaFullProcessPractice';
import { ExperimentalNominaOutputDesk } from './ExperimentalNominaOutputDesk';
import { getExperimentalNominaOutputState } from './experimentalNominaOutputState';
import { createMesa1Controller, restoreMesa1Controller, serializeMesa1Controller, type Mesa1Controller, type Mesa1ControllerSnapshot } from '../application/Mesa1Controller';
import { getEligibleMesa1EvaluationCases, createMesa1EvaluationAttempt } from '../application/goldenEvaluation';
import { projectMesa1EvaluationProgress } from '../application/mesa1EvaluationProgress';
import { persistActiveMesa1Attempt, restoreActiveMesa1Attempt } from '../application/Mesa1AttemptPersistence';
import { createBrowserMesa1AttemptStore, type ActiveMesa1AttemptStore } from '../../../persistence/mesa1-attempt-store';
import type { RequestTriageDraft } from './RequestTriageTask';
import { type ReceptionEvidenceItem, type ReceptionWorkbenchLevel } from './ReceptionEvidenceWorkbench';
import type { DocumentAnnotation } from '../../documents/DocumentAnnotations';
import { RequestTriageTask } from './RequestTriageTask';
import type { RoutingDraft } from './RoutingTask';
import { RoutingTask } from './RoutingTask';
import type { SearchAssessmentDraft } from './SearchAssessmentTask';
import { SearchAssessmentTask } from './SearchAssessmentTask';
import type { ResponseDecisionDraft } from './ResponseDecisionTask';
import { ResponseDecisionTask } from './ResponseDecisionTask';
import { PracticeFeedback } from './PracticeFeedback';
import { ResultReview } from './ResultReview';
import {
  chooseRoomPresentation,
  detectRoomWebGLAvailability,
  type RoomPresentation,
  type RoomPresentationPreference,
} from '../../office3d/roomNavigation';
import { finalizeMesa1Evaluation, restoreMesa1EvaluationReview, type Mesa1EvaluationReview } from '../application/goldenEvaluationResult';
import { createBrowserSessionStore } from '../../../persistence/browser-session-store';
import type { SessionStore } from '../../../persistence/session-store';
import type { Mesa1ToMesa2Handoff } from '../../mesa2/domain/longitudinalCase';
import { FallbackOffice } from './FallbackOffice';
import { TestadoDesk } from '../../testado/TestadoDesk';
import { OfficeAudioControl, type OfficeNavigationHudProps } from './OfficeNavigationHud';
import type { OfficeCameraMode } from './OfficeScene';
import { SceneShell } from './SceneShell';
import { DiegeticMissionOverlay } from './DiegeticMissionOverlay';
import { getMasterVolume, isOfficeSfxMuted, playComplete, playPaperClick, playStamp, setMasterVolume, toggleOfficeSfxMuted } from '../../shared/audio/officeSfx';
import '../styles/mesa1.css';

const OfficeScene = lazy(() => import('./OfficeScene').then(({ OfficeScene: scene }) => ({ default: scene })));

export type Mesa1PresentationPreference = RoomPresentationPreference;
export type Mesa1Presentation = RoomPresentation;

export function chooseMesa1Presentation(
  preference: Mesa1PresentationPreference,
  reducedMotion: boolean,
  webglAvailable: boolean,
): Mesa1Presentation {
  return chooseRoomPresentation(preference, reducedMotion, webglAvailable);
}

export function canOpenMesa1Response(completedPoints: ReadonlySet<InteractionPointId>): boolean {
  return completedPoints.has('INBOX') && completedPoints.has('AREA_DIRECTORY') && completedPoints.has('ARCHIVE');
}

export function getMesa1NextAction(completedPoints: ReadonlySet<InteractionPointId>, availablePoints?: readonly InteractionPointId[]): string | null {
  const nextPoint = getMesa1NextAvailablePoint(completedPoints, availablePoints);
  return MESA1_PRACTICE_STEPS.find(({ id }) => id === nextPoint)?.label ?? null;
}

export function getMesa1NextAvailablePoint(completedPoints: ReadonlySet<InteractionPointId>, availablePoints?: readonly InteractionPointId[]): InteractionPointId | null {
  const next = MESA1_PRACTICE_STEPS.find(({ id }) => !completedPoints.has(id) && (availablePoints === undefined || availablePoints.includes(id)));
  return next?.id ?? null;
}

export function getMesa1StationUnavailableReason(
  pointId: InteractionPointId,
  mode: Mesa1Mode,
  completedPoints: ReadonlySet<InteractionPointId>,
  _availablePoints: readonly InteractionPointId[] = [],
): string | null {
  if (mode === 'EVALUATION') return null;
  if (pointId === 'OUTPUT' && !canOpenMesa1Response(completedPoints)) return 'Registra primero Recepción, Turnado y Búsqueda.';
  return null;
}

const MESA1_PRACTICE_STEPS: readonly { readonly id: InteractionPointId; readonly label: string }[] = [
  { id: 'INBOX', label: 'Recepción' },
  { id: 'AREA_DIRECTORY', label: 'Turnado' },
  { id: 'ARCHIVE', label: 'Búsqueda' },
  { id: 'OUTPUT', label: 'Salida' },
];

export function selectMesa1PracticeCaseIndex(seed: number, rosterLength: number): number {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffff_ffff || !Number.isSafeInteger(rosterLength) || rosterLength < 1) {
    throw new TypeError('Mesa 1 practice case selection requires a non-negative seed and a non-empty roster');
  }
  return seed % rosterLength;
}

export function normalizeMesa1PracticeSeed(seed: number, fallbackSeed: number): number {
  const seedRange = 0x1_0000_0000;
  if (Number.isSafeInteger(seed) && seed >= 0) return seed % seedRange;
  if (Number.isSafeInteger(fallbackSeed) && fallbackSeed >= 0) return fallbackSeed % seedRange;
  return Date.now() % seedRange;
}

export function detectMesa1WebGLAvailability(): boolean {
  return detectRoomWebGLAvailability();
}

interface CanvasBoundaryProps {
  readonly children: ReactNode;
  readonly activePoint: InteractionPointId | null;
  readonly stationStates: OfficeNavigationHudProps['states'];
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onOpenPoint: (pointId: InteractionPointId) => void;
}

interface CanvasBoundaryState {
  readonly failed: boolean;
}

class CanvasFailureBoundary extends Component<CanvasBoundaryProps, CanvasBoundaryState> {
  state: CanvasBoundaryState = { failed: false };

  static getDerivedStateFromError(): CanvasBoundaryState {
    return { failed: true };
  }

  render(): ReactNode {
    return this.state.failed
      ? <FallbackOffice activePoint={this.props.activePoint} stationStates={this.props.stationStates} onSelectPoint={this.props.onSelectPoint} onOpenPoint={this.props.onOpenPoint} />
      : this.props.children;
  }
}

const emptyTriageDraft: RequestTriageDraft = {
  requestedInformationIds: [], clarificationAssessment: '', competence: '', alreadyPublic: '',
};
const emptyRoutingDraft: RoutingDraft = { selectedAreaIds: [] };
const emptySearchDraft: SearchAssessmentDraft = { assessment: '', searchGapIds: [], requestedAction: '' };
const emptyResponseDraft: ResponseDecisionDraft = { outcome: '' };

type ExperienceScreen = 'WELCOME' | 'OFFICE' | 'TASK' | 'FEEDBACK' | 'LIBRARY' | 'EVALUATION_COMPLETE' | 'TESTADO';

export interface Mesa1ExperienceProps {
  readonly presentation?: Mesa1PresentationPreference;
  readonly webglAvailable?: boolean;
  readonly reducedMotion?: boolean;
  readonly attemptStore?: ActiveMesa1AttemptStore;
  readonly evaluationStore?: SessionStore;
  readonly ugCaseFolio?: string;
  readonly onOpenMesa2Direct?: () => void;
  readonly onContinueToMesa2?: (handoff: Mesa1ToMesa2Handoff) => void;
  readonly onProgressUpdated?: () => void;
}

function readReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

export function Mesa1Experience({ presentation = 'AUTO', webglAvailable, reducedMotion = readReducedMotion(), attemptStore: suppliedAttemptStore, evaluationStore: suppliedEvaluationStore, ugCaseFolio, onOpenMesa2Direct, onContinueToMesa2, onProgressUpdated }: Mesa1ExperienceProps): React.JSX.Element {
  const bundle = useMemo(() => createMesa1FoundationBundle(), []);
  const variants = useMemo(() => createMesa1CaseVariants(bundle), [bundle]);
  const [attemptStore] = useState<ActiveMesa1AttemptStore | null>(() => {
    if (suppliedAttemptStore) return suppliedAttemptStore;
    if (typeof window === 'undefined') return null;
    try { return createBrowserMesa1AttemptStore(window.localStorage); } catch { return null; }
  });
  const [evaluationStore] = useState<SessionStore | null>(() => {
    if (suppliedEvaluationStore) return suppliedEvaluationStore;
    if (typeof window === 'undefined') return null;
    try { return createBrowserSessionStore(window.localStorage); } catch { return null; }
  });
  const [initialRestore] = useState(() => {
    if (!attemptStore) return { controller: null as Mesa1Controller | null, failed: false };
    try {
      const restored = restoreActiveMesa1Attempt(attemptStore);
      return restored.ok ? { controller: restored.controller, failed: false } : { controller: null, failed: true };
    } catch { return { controller: null, failed: true }; }
  });
  const [screen, setScreen] = useState<ExperienceScreen>(initialRestore.controller ? 'OFFICE' : 'WELCOME');
  const [attempt, setAttempt] = useState<Mesa1Attempt | null>(initialRestore.controller?.getSnapshot().attempt ?? null);
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(0);
  const [controller, setController] = useState<Mesa1Controller | null>(initialRestore.controller);
  const [, refreshController] = useReducer((revision: number) => revision + 1, 0);
  const [selectedMode, setSelectedMode] = useState<Mesa1Mode | null>('PRACTICE');
  const [selectedEvaluationCase, setSelectedEvaluationCase] = useState<string | null>(null);
  const [restoreFailed, setRestoreFailed] = useState(initialRestore.failed);
  const [finalizedReview, setFinalizedReview] = useState<Mesa1EvaluationReview | null>(null);
  const [pendingFinalization, setPendingFinalization] = useState<Mesa1EvaluationReview | null>(null);
  const [evaluationSeedValue] = useState(() => {
    const devSeed = import.meta.env.DEV && typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('mesa1Seed') : null;
    const configuredSeed = import.meta.env.VITE_MESA1_E2E_SEED ?? devSeed;
    return normalizeMesa1PracticeSeed(configuredSeed === null || configuredSeed === undefined ? Number.NaN : Number(configuredSeed), Date.now());
  });
  const [practiceHistory, setPracticeHistory] = useState<readonly Mesa1ControllerSnapshot[]>([]);
  const [introductoryPhase, setIntroductoryPhase] = useState<'MISSION' | 'EXPERIMENT' | 'RETURN_TO_OFFICE' | 'EXPERIMENT_RETURN_TO_OFFICE' | 'NEXT_TURNADO' | 'EXPERIMENT_NEXT_TURNADO' | 'EXPERIMENT_TURNADO' | null>(null);
  const [activePoint, setActivePoint] = useState<InteractionPointId | null>(null);
  const [cameraMode, setCameraMode] = useState<OfficeCameraMode>('OVERVIEW');
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => isOfficeSfxMuted());
  const [sfxVolume, setSfxVolume] = useState<number>(() => getMasterVolume());
  const [completedPoints, setCompletedPoints] = useState<ReadonlySet<InteractionPointId>>(() => new Set());
  const [transitioning, setTransitioning] = useState(false);
  const [queuedOpenPoint, setQueuedOpenPoint] = useState<InteractionPointId | null>(null);
  const transitioningRef = useRef(false);
  const queuedOpenPointRef = useRef<InteractionPointId | null>(null);
  const [requestDraft, setRequestDraft] = useState<RequestTriageDraft>(emptyTriageDraft);
  const [searchReaderState, setSearchReaderState] = useState<EvidenceReaderState>();
  const [searchRecordId, setSearchRecordId] = useState<string | null>(null);
  const [searchRecoveryRecordId, setSearchRecoveryRecordId] = useState<string | null>(null);
  const [routingRecordId, setRoutingRecordId] = useState<string | null>(null);
  const [receptionRecordId, setReceptionRecordId] = useState<string | null>(null);
  const [receptionAnnotations, setReceptionAnnotations] = useState<readonly DocumentAnnotation[]>([]);
  const [receptionEvidence, setReceptionEvidence] = useState<readonly ReceptionEvidenceItem[]>([]);
  const [receptionWorkbenchLevel, setReceptionWorkbenchLevel] = useState<ReceptionWorkbenchLevel>('FAMILIARIZATION');
  const [routingDraft, setRoutingDraft] = useState<RoutingDraft>(emptyRoutingDraft);
  const [searchDraft, setSearchDraft] = useState<SearchAssessmentDraft>(emptySearchDraft);
  const [responseDraft, setResponseDraft] = useState<ResponseDecisionDraft>(emptyResponseDraft);
  const [practiceResult, setPracticeResult] = useState<ReturnType<Mesa1Controller['evaluateDecision']> | null>(null);
  const [lastDecisionPointId, setLastDecisionPointId] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const submissionSequence = useRef(0);
  const practiceOfficeReturn = useRef<{ readonly pending: boolean; readonly nextPoint: InteractionPointId | null }>({ pending: false, nextPoint: null });

  useEffect(() => {
    if (screen !== 'OFFICE' || activePoint !== null || !controller) return;
    const snapshot = controller.getSnapshot();
    const decisionPointToStation: Readonly<Record<string, InteractionPointId>> = {
      'mesa1-request-triage': 'INBOX',
      'mesa1-area-routing': 'AREA_DIRECTORY',
      'mesa1-search-assessment': 'ARCHIVE',
      'mesa1-response-outcome': 'OUTPUT',
    };
    const registeredPoints = new Set(snapshot.decisions
      .filter(({ caseId }) => caseId === snapshot.attempt.roster[0]?.caseDefinition.caseId)
      .map(({ decisionPointId }) => decisionPointToStation[decisionPointId])
      .filter((pointId): pointId is InteractionPointId => pointId !== undefined));
    const isEvaluationAttempt = snapshot.attempt.mode === 'EVALUATION';
    if (isEvaluationAttempt) return;
    const nextPoint = getMesa1NextAvailablePoint(registeredPoints);
    const lastRegisteredPoint = [...MESA1_PRACTICE_STEPS].reverse().find(({ id }) => registeredPoints.has(id))?.id ?? null;
    setActivePoint(nextPoint ?? lastRegisteredPoint);
  }, [activePoint, controller, screen]);

  useEffect(() => {
    if (initialRestore.controller || !evaluationStore) return;
    let cancelled = false;
    const restoreFinalizedReview = async (): Promise<void> => {
      try {
        const eligibleCaseIds = new Set(getEligibleMesa1EvaluationCases(0).map(({ caseDefinition }) => caseDefinition.caseId));
        if (eligibleCaseIds.size === 0) return;
        const sessions = (await evaluationStore.list()).filter(({ mode }) => mode === 'EVALUATION');
        const records = await Promise.all(sessions.map(({ sessionId }) => evaluationStore.loadEvaluation(sessionId)));
        const record = records.filter((candidate) => candidate && eligibleCaseIds.has(candidate.snapshot.caseId))
          .sort((left, right) => left!.submittedAt.localeCompare(right!.submittedAt)).at(-1);
        if (!record || cancelled) return;
        setFinalizedReview(restoreMesa1EvaluationReview(record));
      } catch {
        if (!cancelled) setStatus('No fue posible cargar la revisión guardada.');
      }
    };
    void restoreFinalizedReview();
    return () => { cancelled = true; };
  }, [evaluationStore, initialRestore.controller]);

  const selectedPresentation = chooseMesa1Presentation(
    presentation,
    reducedMotion,
    webglAvailable ?? detectMesa1WebGLAvailability(),
  );
  const currentVariant = attempt?.roster[selectedCaseIndex] ?? attempt?.roster[0] ?? null;
  const mode: Mesa1Mode = attempt?.mode ?? 'PRACTICE';
  const evaluationProgress = mode === 'EVALUATION' && controller ? projectMesa1EvaluationProgress(controller) : null;
  const submittedDecision = (decisionPointId: string) => controller?.getSnapshot().decisions.find((decision) => decision.decisionPointId === decisionPointId && decision.caseId === currentVariant?.caseDefinition.caseId);

  const evaluationCases = useMemo(() => {
    if (selectedMode !== 'EVALUATION') return [] as readonly Mesa1CaseVariant[];
    try { return getEligibleMesa1EvaluationCases(evaluationSeedValue); } catch { return [] as readonly Mesa1CaseVariant[]; }
  }, [evaluationSeedValue, selectedMode]);

  const startPractice = (introductory = false, experimentalWorkbench = false): void => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
    setReceptionAnnotations([]);
    setReceptionEvidence([]);
    setReceptionRecordId(null);
    setRoutingRecordId(null);
    setSearchReaderState(undefined);
    setSearchRecordId(null);
    setSearchRecoveryRecordId(null);
    setRequestDraft(emptyTriageDraft);
    setRoutingDraft(emptyRoutingDraft);
    setSearchDraft(emptySearchDraft);
    setResponseDraft(emptyResponseDraft);
    setPracticeResult(null);
    const startedAt = new Date().toISOString();
    const devSeed = import.meta.env.DEV && typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('mesa1Seed')
      : null;
    const configuredSeed = import.meta.env.VITE_MESA1_E2E_SEED ?? devSeed;
    const parsedSeed = configuredSeed === null || configuredSeed === undefined ? Number.NaN : Number(configuredSeed);
    const seed = normalizeMesa1PracticeSeed(parsedSeed, Date.now());
    const nextAttempt = introductory
      ? createMesa1IntroductoryPracticeAttempt(bundle, MESA1_EVALUATION_PROFILE, seed, startedAt, variants)
      : createMesa1Attempt({ mode: 'PRACTICE', levelId: 'UT_FOUNDATIONS', seed, bundle, profile: MESA1_EVALUATION_PROFILE, caseVariants: variants, startedAt });
    setAttempt(nextAttempt);
    setController(createMesa1Controller(nextAttempt));
    setSelectedCaseIndex(introductory ? 0 : selectMesa1PracticeCaseIndex(nextAttempt.seed, nextAttempt.roster.length));
    setCompletedPoints(new Set());
    setLastDecisionPointId(null);
    setIntroductoryPhase(introductory ? experimentalWorkbench ? 'EXPERIMENT' : 'MISSION' : null);
    setActivePoint('INBOX');
    setScreen('OFFICE');
    setStatus('');
  };

  const startNominaFullProcessPractice = (): void => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
    setReceptionAnnotations([]);
    setReceptionEvidence([]);
    setReceptionWorkbenchLevel('PRACTICE');
    setReceptionRecordId(null);
    setRoutingRecordId(null);
    setSearchReaderState(undefined);
    setSearchRecordId(null);
    setSearchRecoveryRecordId(null);
    setRequestDraft(emptyTriageDraft);
    setRoutingDraft(emptyRoutingDraft);
    setSearchDraft(emptySearchDraft);
    setResponseDraft(emptyResponseDraft);
    setPracticeResult(null);
    const experimentalVariant = createNominaFullProcessPracticeVariant(bundle);
    const nextAttempt = createExperimentalNominaFullProcessAttempt(bundle, MESA1_EVALUATION_PROFILE, 20251112, new Date().toISOString(), experimentalVariant);
    setAttempt(nextAttempt);
    setController(createMesa1Controller(nextAttempt));
    setSelectedCaseIndex(0);
    setCompletedPoints(new Set());
    setLastDecisionPointId(null);
    setIntroductoryPhase('EXPERIMENT');
    setActivePoint('INBOX');
    setScreen('OFFICE');
    setStatus('Expediente de nómina iniciado. Recorre Recepción, Turnado, Búsqueda y Salida desde la oficina.');
  };

  const startEvaluation = (): void => {
    if (!selectedEvaluationCase || !attemptStore) {
      setStatus('No fue posible iniciar la evaluación en este navegador.');
      return;
    }
    try {
      const started = createMesa1EvaluationAttempt(selectedEvaluationCase, evaluationSeedValue, new Date().toISOString());
      persistActiveMesa1Attempt(started.controller, attemptStore);
      setIntroductoryPhase(null);
      setSearchReaderState(undefined);
      setSearchDraft(emptySearchDraft);
      setAttempt(started.attempt);
      setController(started.controller);
      setSelectedCaseIndex(0);
      setActivePoint(null);
      setStatus('Evaluación iniciada.');
      setRestoreFailed(false);
      setScreen('OFFICE');
    } catch {
      setStatus('No fue posible iniciar esta evaluación.');
    }
  };

  const resumeEvaluation = (): void => {
    if (controller?.getSnapshot().attempt.mode === 'EVALUATION') setScreen('OFFICE');
  };

  const clearInvalidRestore = (): void => {
    try { attemptStore?.clearActive(); } catch { /* Safe start remains available. */ }
    setRestoreFailed(false);
    setStatus('El intento guardado no se pudo restaurar. Puedes iniciar una evaluación nueva.');
  };

  const handlePointSelected = useCallback((pointId: InteractionPointId): void => {
    setActivePoint(pointId);
  }, []);
  const openStationNow = useCallback((pointId: InteractionPointId): void => {
    const completedForAvailability = mode === 'EVALUATION' ? new Set(evaluationProgress?.submittedPoints ?? []) : completedPoints;
    const unavailable = getMesa1StationUnavailableReason(pointId, mode, completedForAvailability, evaluationProgress?.availablePoints ?? []);
    if (unavailable) { setStatus(unavailable); return; }
    setStatus('');
    setActivePoint(pointId);
    if (introductoryPhase === 'NEXT_TURNADO' && pointId === 'AREA_DIRECTORY') setIntroductoryPhase(null);
    if (introductoryPhase === 'EXPERIMENT_NEXT_TURNADO' && pointId === 'AREA_DIRECTORY') setIntroductoryPhase('EXPERIMENT_TURNADO');
    setScreen(pointId === 'LEGAL_LIBRARY' ? 'LIBRARY' : 'TASK');
  }, [completedPoints, evaluationProgress, introductoryPhase, mode]);
  const handleOpenPoint = useCallback((pointId: InteractionPointId): void => {
    const completedForAvailability = mode === 'EVALUATION' ? new Set(evaluationProgress?.submittedPoints ?? []) : completedPoints;
    const unavailable = getMesa1StationUnavailableReason(pointId, mode, completedForAvailability, evaluationProgress?.availablePoints ?? []);
    if (unavailable) {
      queuedOpenPointRef.current = null;
      setQueuedOpenPoint(null);
      setStatus(unavailable);
      return;
    }
    if (transitioningRef.current) {
      queuedOpenPointRef.current = pointId;
      setQueuedOpenPoint(pointId);
      return;
    }
    queuedOpenPointRef.current = null;
    setQueuedOpenPoint(null);
    openStationNow(pointId);
  }, [completedPoints, evaluationProgress, mode, openStationNow]);
  const handleTransitionChange = useCallback((active: boolean, targetPoint: InteractionPointId): void => {
    transitioningRef.current = active;
    setTransitioning(active);
    if (active) {
      setActivePoint(targetPoint);
      if (queuedOpenPointRef.current && queuedOpenPointRef.current !== targetPoint) {
        queuedOpenPointRef.current = null;
        setQueuedOpenPoint(null);
      }
      return;
    }
    if (queuedOpenPointRef.current === targetPoint) {
      queuedOpenPointRef.current = null;
      setQueuedOpenPoint(null);
      openStationNow(targetPoint);
    }
  }, [openStationNow]);
  const returnToOffice = useCallback((): void => {
    if (practiceOfficeReturn.current.pending) {
      setActivePoint(practiceOfficeReturn.current.nextPoint);
      practiceOfficeReturn.current = { pending: false, nextPoint: null };
    }
    setStatus('');
    setScreen('OFFICE');
  }, []);
  const returnFromIntroReception = useCallback((): void => {
    setIntroductoryPhase(current => current === 'EXPERIMENT_RETURN_TO_OFFICE' ? 'EXPERIMENT_NEXT_TURNADO' : 'NEXT_TURNADO');
    setActivePoint('AREA_DIRECTORY');
    setStatus('');
    setScreen('OFFICE');
  }, []);
  const prepareAnotherSearch = (): void => { setSearchRecordId(null); setSearchRecoveryRecordId(null); setSearchDraft(emptySearchDraft); setScreen('TASK'); };

  const submitPracticeDecision = useCallback((decision: Parameters<NonNullable<Mesa1Controller['submitDecision']>>[0]): void => {
    if (!controller || !attempt || !currentVariant) return;
    if (mode === 'EVALUATION') {
      let previousCheckpoint: string | null = null;
      try {
        previousCheckpoint = serializeMesa1Controller(controller);
        controller.submitDecision(decision, new Date().toISOString());
        if (!attemptStore) throw new Error('Active attempt storage is unavailable');
        persistActiveMesa1Attempt(controller, attemptStore);
        const updatedProgress = projectMesa1EvaluationProgress(controller);
        const registeredPoints = new Set(updatedProgress.submittedPoints);
        if (updatedProgress.searchState === 'RECOVERY_REQUIRED') registeredPoints.delete('ARCHIVE');
        if (updatedProgress.canFinalize) playComplete();
        else playStamp();
        setActivePoint(null);
        setStatus('Respuesta registrada.');
        setScreen('OFFICE');
        refreshController();
      } catch (error) {
        if (previousCheckpoint) {
          const restored = restoreMesa1Controller(previousCheckpoint);
          if (restored.ok) setController(restored.controller);
        }
        const message = error instanceof Error ? error.message : '';
        setStatus(/submitted once in order/i.test(message)
          ? 'Para asentar esta actuación en evaluación, registra primero las actuaciones previas del expediente.'
          : 'No fue posible guardar la respuesta. Inténtalo de nuevo.');
      }
      return;
    }
    try {
      const submittedAt = new Date().toISOString();
      const submitted = controller.submitDecision(decision, submittedAt);
      if (activePoint === 'OUTPUT' && currentVariant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID) {
        playComplete();
        setCompletedPoints((points) => new Set([...points, 'OUTPUT']));
        setLastDecisionPointId(submitted.decisionPointId);
        setStatus('Actuación de salida registrada en el expediente experimental.');
        refreshController();
        return;
      }
      if (activePoint === 'INBOX' && decision.decisionPointId === 'mesa1-request-triage') {
        if (introductoryPhase === 'MISSION') setIntroductoryPhase('RETURN_TO_OFFICE');
        if (introductoryPhase === 'EXPERIMENT') setIntroductoryPhase('EXPERIMENT_RETURN_TO_OFFICE');
      }
      const decisionPointToStation: Readonly<Record<string, InteractionPointId>> = {
        'mesa1-request-triage': 'INBOX',
        'mesa1-area-routing': 'AREA_DIRECTORY',
        'mesa1-search-assessment': 'ARCHIVE',
        'mesa1-response-outcome': 'OUTPUT',
      };
      const registeredPoints = new Set(controller.getSnapshot().decisions
        .filter(({ caseId }) => caseId === currentVariant.caseDefinition.caseId)
        .map(({ decisionPointId }) => decisionPointToStation[decisionPointId])
        .filter((pointId): pointId is InteractionPointId => pointId !== undefined));
      if (registeredPoints.size >= 4) playComplete();
      else playStamp();
      if (introductoryPhase === null && activePoint) {
        practiceOfficeReturn.current = { pending: true, nextPoint: getMesa1NextAvailablePoint(registeredPoints) ?? activePoint };
      }
      if (activePoint === 'INBOX') setReceptionRecordId(submitted.decisionId);
      if (activePoint === 'AREA_DIRECTORY') setRoutingRecordId(submitted.decisionId);
      if (activePoint === 'ARCHIVE' && submitted.decisionPointId === 'mesa1-search-assessment') setSearchRecordId(submitted.decisionId);
      if (activePoint === 'ARCHIVE' && submitted.decisionPointId === 'mesa1-search-recovery') setSearchRecoveryRecordId(submitted.decisionId);
      if (activePoint) setCompletedPoints((points) => new Set([...points, activePoint]));
      setLastDecisionPointId(submitted.decisionPointId);
      setStatus('Decisión registrada en el expediente de práctica.');
      const decisionsSubmitted = controller.getSnapshot().decisions
        .filter(({ caseId }) => caseId === currentVariant.caseDefinition.caseId)
        .map(({ decisionId, selectedValue }) => ({ decisionId, value: selectedValue }));
      const snapshot = createMesa1CaseSnapshot({
        caseDefinition: currentVariant.caseDefinition,
        knowledgeBundle: attempt.bundle,
        seed: attempt.seed,
        startedAt: attempt.startedAt,
        syntheticValues: {},
        decisionsSubmitted,
      });
      const evaluated = controller.evaluateDecision(snapshot, submitted);
      setPracticeResult(evaluated);
      const matchedUgCase = ugCaseFolio ? UG_CASE_BANK.find((entry) => entry.folio === ugCaseFolio) : undefined;
      if (matchedUgCase && submitted.decisionPointId === 'mesa1-response-outcome') {
        const allDecisions = controller.getSnapshot().decisions.filter(({ caseId }) => caseId === currentVariant.caseDefinition.caseId);
        const routingSel = allDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-area-routing').at(-1)?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
        const searchSel = allDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment').at(-1)?.selectedValue as { readonly assessment?: string } | undefined;
        const outcomeSel = submitted.selectedValue as { readonly outcome?: string } | undefined;
        const outcomeLabel =
          currentVariant.options.responseOutcomes.find(({ id }) => id === outcomeSel?.outcome)?.label ??
          outcomeSel?.outcome ??
          'Salida institucional';
        const deliverable: UGCaseMesa1Deliverable = {
          folioRecepcion: matchedUgCase.remisionEmail.folioInterno,
          unidadesTurnadas: routingSel?.selectedAreaIds ?? [],
          resultadoBusqueda: searchSel?.assessment ?? 'REGISTERED',
          sentidoSalida: outcomeLabel,
          dictamen:
            evaluated.findings.length === 0
              ? 'Conforme a criterios normativos UG · Práctica Mesa 1'
              : 'Con observaciones · Práctica Mesa 1',
          completedAt: new Date().toISOString(),
        };
        try {
          createBrowserCaseBankProgressStore().markMesa1Completed(
            matchedUgCase.folio,
            deliverable,
            `Mesa 1 cerrada · ${outcomeLabel}`,
          );
          onProgressUpdated?.();
        } catch {
          // Ignore storage unavailability
        }
      }
      setScreen('FEEDBACK');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No fue posible registrar la decisión.');
    }
  }, [activePoint, attempt, attemptStore, controller, currentVariant, introductoryPhase, mode]);

  const saveFinalizedReview = async (review: Mesa1EvaluationReview): Promise<void> => {
    if (!evaluationStore) {
      setPendingFinalization(review);
      setStatus('No fue posible guardar el resultado en este navegador.');
      return;
    }
    try {
      await evaluationStore.saveEvaluation(review.record);
      attemptStore?.clearActive();
      setFinalizedReview(review);
      setPendingFinalization(null);
      setStatus('Evaluación finalizada.');
      const matchedUgCase = ugCaseFolio ? UG_CASE_BANK.find((entry) => entry.folio === ugCaseFolio) : undefined;
      if (matchedUgCase) {
        const routingSel = review.record.decisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-area-routing').at(-1)?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
        const searchSel = review.record.decisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment').at(-1)?.selectedValue as { readonly assessment?: string } | undefined;
        const outcomeSel = review.record.decisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-response-outcome').at(-1)?.selectedValue as { readonly outcome?: string } | undefined;
        const deliverable: UGCaseMesa1Deliverable = {
          folioRecepcion: matchedUgCase.remisionEmail.folioInterno,
          unidadesTurnadas: routingSel?.selectedAreaIds ?? [],
          resultadoBusqueda: searchSel?.assessment ?? 'EVALUATION_SUBMITTED',
          sentidoSalida: outcomeSel?.outcome ?? 'EVALUATION_SUBMITTED',
          dictamen: `Dictamen Evaluación Mesa 1 · ${review.evaluation.globalScore}/100 (${
            review.accreditation.accredited ? 'Acreditado' : 'No acreditado'
          })`,
          completedAt: review.record.submittedAt,
        };
        try {
          createBrowserCaseBankProgressStore().markMesa1Completed(
            matchedUgCase.folio,
            deliverable,
            `Mesa 1 evaluada (${review.evaluation.globalScore}/100)`,
          );
          onProgressUpdated?.();
        } catch {
          // Ignore storage unavailability
        }
      }
      refreshController();
      setScreen('EVALUATION_COMPLETE');
    } catch {
      setPendingFinalization(review);
      setStatus('No fue posible guardar el resultado. Puedes reintentar.');
    }
  };

  const finalizeEvaluation = (): void => {
    if (!controller || mode !== 'EVALUATION' || !controller.canFinalizeEvaluation()) return;
    try {
      if (!evaluationStore) throw new Error('Evaluation result storage is unavailable');
      const review = finalizeMesa1Evaluation(controller, new Date().toISOString());
      setAttempt(review.controller.getSnapshot().attempt);
      void saveFinalizedReview(review);
    } catch {
      setStatus('No fue posible finalizar la evaluación.');
    }
  };

  const openFinalizedReview = (): void => {
    if (!finalizedReview) return;
    setAttempt(finalizedReview.controller.getSnapshot().attempt);
    setController(finalizedReview.controller);
    setSelectedCaseIndex(0);
    setScreen('EVALUATION_COMPLETE');
  };

  const openReviewStage = (pointId: InteractionPointId): void => {
    setActivePoint(pointId);
    setScreen('TASK');
  };

  const retryEquivalent = (seed: number): void => {
    if (!controller || !attempt) return;
    const prior = controller.getSnapshot();
    const nextSeed = normalizeMesa1PracticeSeed(seed, Date.now());
    const nextAttempt = controller.requestEquivalentPracticeAttempt(nextSeed, new Date().toISOString());
    setPracticeHistory((history) => [...history, prior]);
    setAttempt(nextAttempt);
    setSelectedCaseIndex(selectMesa1PracticeCaseIndex(nextAttempt.seed, nextAttempt.roster.length));
    setCompletedPoints(new Set());
    setLastDecisionPointId(null);
    setController(createMesa1Controller(nextAttempt));
    setRequestDraft(emptyTriageDraft);
    setReceptionAnnotations([]);
    setReceptionEvidence([]);
    setReceptionRecordId(null);
    setRoutingRecordId(null);
    setSearchReaderState(undefined);
    setSearchRecordId(null);
    setSearchRecoveryRecordId(null);
    setRoutingDraft(emptyRoutingDraft);
    setSearchDraft(emptySearchDraft);
    setResponseDraft(emptyResponseDraft);
    setPracticeResult(null);
    setIntroductoryPhase(null);
    setScreen('OFFICE');
    setStatus(`Nuevo caso del mismo banco de práctica listo. Historial conservado: ${practiceHistory.length + 1}.`);
  };

  if (screen === 'TESTADO') {
    return <TestadoDesk onBack={() => setScreen('OFFICE')} />;
  }

  const activeScreen: ExperienceScreen = (screen === 'WELCOME' || !attempt || !controller) ? 'WELCOME' : screen;
  const isOfficeScreen = activeScreen === 'OFFICE';
  const decisionPointToStation: Readonly<Record<string, InteractionPointId>> = {
    'mesa1-request-triage': 'INBOX',
    'mesa1-area-routing': 'AREA_DIRECTORY',
    'mesa1-search-assessment': 'ARCHIVE',
    'mesa1-response-outcome': 'OUTPUT',
  };
  const practiceControllerPoints = new Set(controller
    ? controller.getSnapshot().decisions
      .filter(({ caseId }) => caseId === currentVariant?.caseDefinition.caseId)
      .map(({ decisionPointId }) => decisionPointToStation[decisionPointId])
      .filter((pointId): pointId is InteractionPointId => pointId !== undefined)
    : []);
  const officeCompletedPoints = mode === 'EVALUATION' ? new Set(evaluationProgress?.submittedPoints ?? []) : practiceControllerPoints;
  if (evaluationProgress?.searchState === 'RECOVERY_REQUIRED') officeCompletedPoints.delete('ARCHIVE');
  const officeAvailablePoints = activeScreen === 'WELCOME' || mode === 'EVALUATION'
    ? INTERACTION_POINT_IDS
    : undefined;
  const officeStationStates = Object.fromEntries(INTERACTION_POINT_IDS.map((pointId) => [pointId, {
    completed: activeScreen !== 'WELCOME' && officeCompletedPoints.has(pointId),
    unavailableReason: activeScreen === 'WELCOME'
      ? null
      : getMesa1StationUnavailableReason(pointId, mode, officeCompletedPoints, officeAvailablePoints ?? []),
  }])) as OfficeNavigationHudProps['states'];

  const renderOfficeBackdrop = (): React.JSX.Element => (
    <div
      className={`mesa1-game-office-layer${isOfficeScreen ? ' mesa1-experience__office' : ''}`}
      aria-hidden={!isOfficeScreen}
      inert={!isOfficeScreen}
    >
      {selectedPresentation === '3D' ? (
        <CanvasFailureBoundary activePoint={isOfficeScreen ? activePoint : null} stationStates={officeStationStates} onSelectPoint={handlePointSelected} onOpenPoint={handleOpenPoint}>
          <Suspense fallback={<FallbackOffice activePoint={isOfficeScreen ? activePoint : null} stationStates={officeStationStates} transition={transitioning} queuedOpenPoint={queuedOpenPoint} hideHud={!isOfficeScreen} neutralStatus={mode === 'EVALUATION'} onSelectPoint={handlePointSelected} onOpenPoint={handleOpenPoint} />}>
            <OfficeScene
              activePoint={isOfficeScreen ? activePoint : null}
              availablePoints={officeAvailablePoints}
              stationStates={officeStationStates}
              transition={transitioning}
              queuedOpenPoint={queuedOpenPoint}
              hideHud={!isOfficeScreen}
              neutralStatus={mode === 'EVALUATION'}
              cameraMode={cameraMode}
              onSelectPoint={handlePointSelected}
              onOpenPoint={handleOpenPoint}
              onTransitionChange={handleTransitionChange}
              avatarAppearance={{ presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy' }}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </CanvasFailureBoundary>
      ) : (
        <FallbackOffice
          activePoint={isOfficeScreen ? activePoint : null}
          stationStates={officeStationStates}
          transition={transitioning}
          queuedOpenPoint={queuedOpenPoint}
          hideHud={!isOfficeScreen}
          neutralStatus={mode === 'EVALUATION'}
          onSelectPoint={handlePointSelected}
          onOpenPoint={handleOpenPoint}
        />
      )}
    </div>
  );

  let overlayContent: React.JSX.Element | null = null;

  if (activeScreen === 'WELCOME' || !attempt || !controller) {
    const activeEvaluation = controller?.getSnapshot().attempt.mode === 'EVALUATION';
    overlayContent = (
      <DiegeticMissionOverlay
        selectedMode={selectedMode}
        onSelectMode={(nextMode) => { setSelectedMode(nextMode); setSelectedEvaluationCase(null); }}
        evaluationCases={evaluationCases}
        selectedEvaluationCase={selectedEvaluationCase}
        onSelectEvaluationCase={setSelectedEvaluationCase}
        activeEvaluationTitle={activeEvaluation ? controller?.getSnapshot().attempt.roster[0]?.caseDefinition.title ?? 'Evaluación activa' : null}
        restoreFailed={restoreFailed}
        finalizedReview={finalizedReview}
        attemptStoreAvailable={Boolean(attemptStore)}
        status={status}
        onClearInvalidRestore={clearInvalidRestore}
        onOpenFinalizedReview={openFinalizedReview}
        onResumeEvaluation={resumeEvaluation}
        onStartGuidedReception={() => startPractice(true)}
        onStartEvidenceWorkbench={() => startPractice(true, true)}
        onStartNominaCase={startNominaFullProcessPractice}
        onStartFreePractice={() => startPractice()}
        onStartEvaluation={startEvaluation}
      />
    );
  } else if (activeScreen === 'OFFICE' || activeScreen === 'LIBRARY') {
    const isEvaluation = mode === 'EVALUATION';
    const nextPoint = isEvaluation ? null : getMesa1NextAvailablePoint(officeCompletedPoints, officeAvailablePoints);
    const nextAction = nextPoint ? MESA1_PRACTICE_STEPS.find(({ id }) => id === nextPoint)?.label ?? null : null;
    const selectedAction = activePoint ? MESA1_PRACTICE_STEPS.find(({ id }) => id === activePoint)?.label : undefined;
    const reviewingEarlierStation = Boolean(!isEvaluation && activePoint && activePoint !== nextPoint && officeCompletedPoints.has(activePoint));
    const receptionHandoff = !isEvaluation && !reviewingEarlierStation && nextPoint === 'AREA_DIRECTORY' && officeCompletedPoints.has('INBOX');
    const officeInstruction = isEvaluation
      ? 'Evaluación en curso: explora las estaciones y consulta la Biblioteca Normativa sin pistas ni orden guiado.'
      : reviewingEarlierStation && selectedAction && nextAction
        ? `Consultando ${selectedAction}. La siguiente actividad es ${nextAction}.`
        : receptionHandoff ? 'Recepción quedó registrada. Siguiente acción: continúa en Turnado.'
          : nextAction ? `Siguiente acción: abre la estación ${nextAction}.` : 'La misión está completa. Puedes revisar el resultado.';
    const ugCaseEntry = ugCaseFolio ? UG_CASE_BANK.find((entry) => entry.folio === ugCaseFolio) : undefined;
    const currentStationMeta = activePoint
      ? INTERACTION_POINTS[activePoint]
      : nextPoint
        ? INTERACTION_POINTS[nextPoint]
        : null;
    const continueCandidate: InteractionPointId | null = isEvaluation
      ? (activePoint ?? 'LEGAL_LIBRARY')
      : nextPoint ?? (activePoint && !officeStationStates[activePoint]?.unavailableReason ? activePoint : 'INBOX');
    const canContinueExpediente = Boolean(continueCandidate && !officeStationStates[continueCandidate]?.unavailableReason);

    overlayContent = (
      <>
        <div className="mesa1-game-hud-top">
          <header className="mesa1-experience__topbar mesa1-game-topbar">
            <div className="mesa1-game-topbar__badge" aria-label={mode === 'EVALUATION' ? 'Evaluación institucional' : 'Práctica institucional'}>
              <span className="mesa1-game-topbar__shield" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l7 3v5c0 4.6-2.9 8.4-7 10-4.1-1.6-7-5.4-7-10V6l7-3z" />
                  <path d="M9.5 11.8l1.8 1.8 3.5-3.6" />
                </svg>
              </span>
              <span className="mesa1-game-topbar__badge-text">
                {mode === 'EVALUATION' ? 'EVALUACIÓN INSTITUCIONAL' : 'PRÁCTICA INSTITUCIONAL'}
              </span>
            </div>

            <div className="mesa1-game-topbar__center">
              <span className="mesa1-game-topbar__title">Unidad de Transparencia</span>
              <span className="mesa1-game-topbar__subtitle">
                {mode === 'EVALUATION'
                  ? 'Evaluación formativa · Gestión de solicitudes de información'
                  : 'Experiencia de práctica · Gestión de solicitudes de información'}
              </span>
            </div>

            <div className="mesa1-experience__office-actions">
              <span className="mesa1-mode-pill">
                <small>Modo de Mesa 1</small>
                <strong>{mode === 'EVALUATION' ? 'Evaluación' : 'Práctica'}</strong>
              </span>
              {selectedPresentation === '3D' && (
                <button
                  type="button"
                  className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn mesa1-office-toggle-btn--camera"
                  data-testid="office-camera-toggle"
                  aria-pressed={cameraMode === 'FOCUS'}
                  onClick={() => {
                    playPaperClick();
                    setCameraMode((prev) => (prev === 'OVERVIEW' ? 'FOCUS' : 'OVERVIEW'));
                  }}
                >
                  {cameraMode === 'OVERVIEW' ? 'Enfocar estación' : 'Vista general'}
                </button>
              )}
              <OfficeAudioControl
                muted={sfxMuted}
                volume={sfxVolume}
                onToggleMute={() => {
                  const nextMuted = toggleOfficeSfxMuted();
                  setSfxMuted(nextMuted);
                  if (!nextMuted) playPaperClick();
                }}
                onVolumeChange={(nextVolume) => {
                  const updated = setMasterVolume(nextVolume);
                  setSfxVolume(updated);
                }}
              />
              {mode === 'PRACTICE' && introductoryPhase === null && (
                <button type="button" className="mesa1-button mesa1-button--primary" onClick={() => { playPaperClick(); setScreen('TESTADO'); }}>
                  Práctica de Testado
                </button>
              )}
              {mode === 'EVALUATION' && (
                <button type="button" className="mesa1-button mesa1-button--primary" data-testid="finalize-evaluation" disabled={!evaluationProgress?.canFinalize} onClick={finalizeEvaluation}>
                  Finalizar evaluación
                </button>
              )}
              {mode === 'EVALUATION' && controller.getSnapshot().attempt.session.attempts.at(-1)?.state !== 'ACTIVE' && (
                <button type="button" className="mesa1-button mesa1-button--quiet" onClick={() => setScreen('EVALUATION_COMPLETE')}>Ver resultado</button>
              )}
              {pendingFinalization && (
                <button type="button" className="mesa1-button mesa1-button--primary" onClick={() => { void saveFinalizedReview(pendingFinalization); }}>
                  Reintentar guardar resultado
                </button>
              )}
              <button
                type="button"
                className="mesa1-button mesa1-button--quiet"
                onClick={() => {
                  queuedOpenPointRef.current = null;
                  setQueuedOpenPoint(null);
                  setScreen('WELCOME');
                }}
              >
                Salir de Mesa 1
              </button>
            </div>
          </header>

          <div className="mesa1-mission-ribbon">
            <div className="mesa1-experience__case-heading scene-shell__heading">
              <div className="mesa1-game-topbar__title-row">
                <span className="mesa1-mission-ribbon__kicker">Tu misión:</span>
                <h1>{currentVariant?.caseDefinition.title ?? 'Oficina virtual'}</h1>
                <p className="mesa1-experience__case-meta" data-case-variant-id={currentVariant?.variantId} data-case-id={currentVariant?.caseDefinition.caseId}>
                  {mode === 'EVALUATION' ? 'Evaluación' : `Caso ${selectedCaseIndex + 1} de ${attempt.roster.length}`}
                </p>
                {ugCaseEntry && (
                  <span className="mesa1-mission-ribbon__ug-folio">{ugCaseEntry.folio}</span>
                )}
              </div>
              <p className="scene-shell__instruction" aria-live="polite"><span aria-hidden="true">→</span>{officeInstruction}</p>
            </div>

            <nav className="mesa1-progress" aria-label="Etapas del expediente">
              {MESA1_PRACTICE_STEPS.map((step, index) => {
                const completed = officeCompletedPoints.has(step.id);
                const current = !isEvaluation && !completed && step.label === nextAction;
                const available = isEvaluation || officeAvailablePoints === undefined ? step.id !== 'OUTPUT' || isEvaluation || canOpenMesa1Response(officeCompletedPoints) : officeAvailablePoints.includes(step.id);
                const stateLabel = isEvaluation
                  ? (completed ? 'Registrada' : 'Pendiente')
                  : (completed ? 'Respondida' : current ? 'En curso' : available ? 'Disponible' : 'Pendiente');
                const ariaState = isEvaluation
                  ? (completed ? 'registrada' : 'pendiente')
                  : (completed ? 'respondida' : available ? 'disponible' : 'pendiente');
                return (
                  <div className={`mesa1-progress__step${completed ? ' is-complete' : ''}${current ? ' is-current' : ''}${!available ? ' is-pending' : ''}`} key={step.id} aria-current={current ? 'step' : undefined} aria-label={`${step.label}: ${ariaState}`}>
                    <span className="mesa1-progress__marker" aria-hidden="true">{completed ? '✓' : String(index + 1).padStart(2, '0')}</span>
                    <span className="mesa1-progress__copy">
                      <span className="mesa1-progress__label">{step.label}</span>
                      <span className="mesa1-progress__state">{stateLabel}</span>
                    </span>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="mesa1-game-notices">
            {mode === 'EVALUATION' && !evaluationProgress?.canFinalize && (
              <p className="mesa1-game-status" role="note">El cierre se habilita al registrar las cuatro etapas del expediente.</p>
            )}
            {reviewingEarlierStation && <p className="mesa1-experience__attempt-note" role="status">Estás consultando {selectedAction}. La siguiente estación sigue siendo {nextAction}.</p>}
            {introductoryPhase === 'MISSION' && <p className="mesa1-intro-route" role="status" data-testid="intro-route-status">Primera misión: abre Bandeja de solicitudes y examina la petición.</p>}
            {(introductoryPhase === 'NEXT_TURNADO' || introductoryPhase === 'EXPERIMENT_NEXT_TURNADO') && <section className="mesa1-intro-route mesa1-intro-route--handoff" role="status" data-testid="intro-route-status"><span>ACTUACIÓN INCORPORADA AL EXPEDIENTE</span><strong>Recepción registrada</strong><p>Turnado es la siguiente actividad disponible. El expediente conserva sus citas y procedencia.</p></section>}
            {introductoryPhase === 'EXPERIMENT_TURNADO' && officeCompletedPoints.has('AREA_DIRECTORY') && officeStationStates.ARCHIVE.unavailableReason === null && <p className="mesa1-intro-route" role="status" data-testid="experimental-turnado-route-status">Turnado registrado en el expediente. Búsqueda en Archivo es la siguiente actividad disponible.</p>}
            {status && <p className="mesa1-game-status" role="status">{status}</p>}
          </div>
          <p className="mesa1-task__note" hidden>{practiceHistory.length} intentos previos conservados.</p>
        </div>

        <aside className="mesa1-mission-card" data-testid="mesa1-office-mission-card" aria-label={mode === 'EVALUATION' ? 'Tu misión de evaluación' : 'Tu misión de práctica'}>
          <header className="mesa1-mission-card__header">
            <span>{mode === 'EVALUATION' ? 'Tu misión de evaluación' : 'Tu misión de práctica'}</span>
          </header>
          <div className="mesa1-mission-card__body">
            <div className="mesa1-mission-card__block">
              <span className="mesa1-mission-card__label">{isEvaluation ? 'Estación seleccionada' : 'Qué estás haciendo ahora'}</span>
              <strong>{currentStationMeta ? currentStationMeta.label : 'Explora la oficina 3D'}</strong>
              <p>{currentStationMeta ? currentStationMeta.purpose : 'Acércate o haz clic en cualquier estación para revisarla o consultar la Biblioteca Normativa.'}</p>
            </div>
            {isEvaluation ? (
              <div className="mesa1-mission-card__block">
                <span className="mesa1-mission-card__label">Estado de la evaluación</span>
                <p>{officeCompletedPoints.size} de 4 etapas registradas. El dictamen se emite al finalizar.</p>
                <button
                  type="button"
                  className="mesa1-mission-card__cta"
                  onClick={() => {
                    playPaperClick();
                    if (evaluationProgress?.canFinalize) {
                      finalizeEvaluation();
                    } else {
                      handleOpenPoint('LEGAL_LIBRARY');
                    }
                  }}
                >
                  <span>{evaluationProgress?.canFinalize ? 'Emitir dictamen final' : 'Consultar Biblioteca Normativa'}</span>
                  <span aria-hidden="true"> →</span>
                </button>
              </div>
            ) : (
              <div className="mesa1-mission-card__block">
                <span className="mesa1-mission-card__label">Siguiente paso</span>
                <p>{nextAction ? `Continuar en ${nextAction}` : 'Todas las etapas fueron registradas.'}</p>
                <button
                  type="button"
                  className="mesa1-mission-card__cta"
                  disabled={!canContinueExpediente}
                  onClick={() => {
                    if (continueCandidate) {
                      handleOpenPoint(continueCandidate);
                    }
                  }}
                >
                  <span>Continuar expediente</span>
                  <span aria-hidden="true"> →</span>
                </button>
              </div>
            )}
            <div className="mesa1-mission-card__objective">
              <span className="mesa1-mission-card__label">Objetivo de la misión</span>
              <p>Recibe la solicitud, túrnala al área competente, verifica la búsqueda y emite la salida institucional.</p>
            </div>
            {ugCaseEntry?.remisionEmail && (
              <div className="mesa1-mission-card__ug-box">
                <span className="mesa1-mission-card__label">Expediente UG activo · {ugCaseEntry.folio}</span>
                <div className="mesa1-mission-card__ug-actions">
                  <SolicitudRemisionModal folio={ugCaseEntry.folio} email={ugCaseEntry.remisionEmail} />
                  {onContinueToMesa2 && officeCompletedPoints.has('OUTPUT') ? (
                    <button
                      type="button"
                      className="mesa1-mission-card__mesa2-btn"
                      data-testid="mesa1-office-continue-to-mesa2"
                      onClick={() => {
                        const caseDecisions = controller?.getSnapshot().decisions.filter(
                          ({ caseId }) => caseId === currentVariant?.caseDefinition.caseId,
                        ) ?? [];
                        const routingSel = caseDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-area-routing').at(-1)?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
                        const searchSel = caseDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment').at(-1)?.selectedValue as { readonly assessment?: string } | undefined;
                        const outcomeSel = caseDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-response-outcome').at(-1)?.selectedValue as { readonly outcome?: string } | undefined;
                        const outcomeLabel = currentVariant?.options.responseOutcomes.find(({ id }) => id === outcomeSel?.outcome)?.label;
                        onContinueToMesa2({
                          handoffVersion: 1,
                          origin: 'MESA1_CONTINUITY',
                          sourceCaseId: currentVariant?.caseDefinition.caseId ?? ugCaseEntry.folio,
                          sourceMode: mode,
                          routingAreaIds: routingSel?.selectedAreaIds ?? [],
                          searchOutcome: searchSel?.assessment ?? 'REGISTERED',
                          resolutionOutcome: 'CONTINUE_TO_MESA2',
                          handedOffAt: new Date().toISOString(),
                          receptionFolio: ugCaseEntry.remisionEmail.folioInterno,
                          outputLabel: outcomeLabel ?? outcomeSel?.outcome,
                          verdictLabel:
                            mode === 'EVALUATION' && finalizedReview
                              ? `Evaluación ${finalizedReview.evaluation.globalScore}/100`
                              : 'Práctica Mesa 1',
                          viewPreference: selectedPresentation === '3D' ? '3D' : '2D',
                        });
                      }}
                    >
                      Continuar expediente en Mesa 2 →
                    </button>
                  ) : (
                    onOpenMesa2Direct && (
                      <button
                        type="button"
                        className="mesa1-mission-card__mesa2-btn"
                        data-testid="mesa1-goto-mesa2-direct"
                        onClick={onOpenMesa2Direct}
                      >
                        Ir a Mesa 2 (Testado y Comité)
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {mode === 'PRACTICE' && (
          <div className="mesa1-synthetic-pill" aria-label="Aviso de documentos sintéticos">
            <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 3h7l4 4v10H5z" />
              <path d="M12 3v4h4" />
            </svg>
            <span>Documentos sintéticos de práctica</span>
          </div>
        )}

        {activeScreen === 'LIBRARY' && <NormativeLibraryModal onClose={returnToOffice} />}
      </>
    );
  } else {
    const receiptDecision = mode === 'PRACTICE' && (currentVariant?.variantId === 'NOMINA_DIRECT_ROUTING_V1' || currentVariant?.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID) ? controller.getSnapshot().decisions.find(decision => decision.decisionId === receptionRecordId) : undefined;
    const receiptDraft = receiptDecision ? receiptDecision.selectedValue as unknown as RequestTriageDraft : undefined;
    const routingRecord = mode === 'PRACTICE' ? controller.getSnapshot().decisions.find(decision => decision.decisionId === routingRecordId) : undefined;
    const searchRecord = mode === 'PRACTICE' ? controller.getSnapshot().decisions.find(decision => decision.decisionId === searchRecordId) : undefined;
    const searchRecoveryRecord = mode === 'PRACTICE' ? controller.getSnapshot().decisions.find(decision => decision.decisionId === searchRecoveryRecordId) : undefined;
    const routingForSearch = mode === 'PRACTICE' ? routingRecord : submittedDecision('mesa1-area-routing');
    const receptionForRouting = mode === 'PRACTICE' ? controller.getSnapshot().decisions.find(decision => decision.decisionId === receptionRecordId) : controller.getSnapshot().decisions.filter(decision => decision.caseId === currentVariant?.caseDefinition.caseId && decision.decisionPointId === 'mesa1-request-triage').at(-1);

    let stationView: React.JSX.Element;

    if (activeScreen === 'FEEDBACK' && practiceResult && activePoint === 'INBOX' && receiptDraft && currentVariant) {
      stationView = (
        <div className="mesa1-desk-overlay" data-scene-id="INBOX">
          <main className="mesa1-experience mesa1-experience--overlay">
            <RequestTriageTask pointId="INBOX" documentary registered introductoryCue={introductoryPhase === 'RETURN_TO_OFFICE' || introductoryPhase === 'EXPERIMENT_RETURN_TO_OFFICE' ? 'REGISTERED_NEXT' : undefined} experimentalWorkbench={introductoryPhase === 'EXPERIMENT' || introductoryPhase === 'EXPERIMENT_RETURN_TO_OFFICE' || introductoryPhase === 'EXPERIMENT_NEXT_TURNADO' || introductoryPhase === 'EXPERIMENT_TURNADO'} receptionEvidence={receptionEvidence} onReceptionEvidenceChange={setReceptionEvidence} receptionWorkbenchLevel={receptionWorkbenchLevel} onReceptionWorkbenchLevelChange={setReceptionWorkbenchLevel} variant={currentVariant} mode="PRACTICE" draft={receiptDraft} locked documentAnnotations={receptionAnnotations} onDocumentAnnotationsChange={setReceptionAnnotations} onDraftChange={setRequestDraft} onSubmitDecision={submitPracticeDecision} onRequestGuidance={() => undefined} onReturnToOffice={introductoryPhase === 'RETURN_TO_OFFICE' || introductoryPhase === 'EXPERIMENT_RETURN_TO_OFFICE' ? returnFromIntroReception : returnToOffice} />
          </main>
        </div>
      );
    } else if (activeScreen === 'FEEDBACK' && practiceResult) {
      const practiceDecisions = controller.getSnapshot().decisions.filter(({ caseId }) => caseId === currentVariant?.caseDefinition.caseId);
      const completedPracticeDecisionIds = new Set(practiceDecisions.map(({ decisionPointId }) => decisionPointId));
      const stageDecisionIds = ['mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-response-outcome'];
      const completedStageCount = stageDecisionIds.filter((decisionPointId) => completedPracticeDecisionIds.has(decisionPointId)).length;
      const canContinueToMesa2 = Boolean(onContinueToMesa2) && practiceDecisions.some(
        ({ decisionPointId, selectedValue }) =>
          decisionPointId === 'mesa1-response-outcome' &&
          (Boolean(ugCaseFolio) || (selectedValue as { readonly outcome?: string } | undefined)?.outcome === 'CONTINUE_TO_MESA2'),
      );
      const launchMesa2FromPractice = (): void => {
        if (!onContinueToMesa2 || !currentVariant) return;
        const routingSel = practiceDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-area-routing').at(-1)?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
        const searchSel = practiceDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment').at(-1)?.selectedValue as { readonly assessment?: string } | undefined;
        const outcomeSel = practiceDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-response-outcome').at(-1)?.selectedValue as { readonly outcome?: string } | undefined;
        const matchedUg = ugCaseFolio ? UG_CASE_BANK.find((entry) => entry.folio === ugCaseFolio) : undefined;
        const outcomeLabel = currentVariant.options.responseOutcomes.find(({ id }) => id === outcomeSel?.outcome)?.label;
        onContinueToMesa2({
          handoffVersion: 1,
          origin: 'MESA1_CONTINUITY',
          sourceCaseId: currentVariant.caseDefinition.caseId,
          sourceMode: 'PRACTICE',
          routingAreaIds: routingSel?.selectedAreaIds ?? [],
          searchOutcome: searchSel?.assessment ?? 'REGISTERED',
          resolutionOutcome: 'CONTINUE_TO_MESA2',
          handedOffAt: new Date().toISOString(),
          receptionFolio: matchedUg?.remisionEmail.folioInterno,
          outputLabel: outcomeLabel ?? outcomeSel?.outcome,
          verdictLabel: 'Práctica Mesa 1',
          viewPreference: selectedPresentation === '3D' ? '3D' : '2D',
        });
      };
      if (activePoint === 'ARCHIVE' && searchRecord && currentVariant) {
        stationView = <div className="mesa1-desk-overlay" data-scene-id="ARCHIVE"><main className="mesa1-experience mesa1-experience--overlay"><SearchAssessmentTask documentary readerState={searchReaderState} onReaderStateChange={setSearchReaderState} variant={currentVariant} seed={attempt.seed} mode="PRACTICE" draft={{...(searchRecord.selectedValue as unknown as SearchAssessmentDraft),recoveryActionId:(searchRecoveryRecord?.selectedValue as {actionId?:string}|undefined)?.actionId??searchDraft.recoveryActionId}} locked={false} submitted searchRecovery={attempt.bundle.searchRecovery} recoverySubmitted={Boolean(searchRecoveryRecord)} submittedRecoveryActionId={(searchRecoveryRecord?.selectedValue as {actionId?:string}|undefined)?.actionId} receptionDecision={receptionForRouting} routingDecision={routingForSearch} onPrepareNewAssessment={prepareAnotherSearch} onDraftChange={setSearchDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} practiceFeedback={<PracticeFeedback appearance="DESK" result={practiceResult} seed={attempt.seed} completedStages={completedStageCount} decisionCount={practiceDecisions.length} onRevise={prepareAnotherSearch} onReviewWalkthrough={returnToOffice} onRetryEquivalent={retryEquivalent} />} /></main></div>;
      } else if (activePoint === 'AREA_DIRECTORY' && routingRecord && currentVariant) {
        stationView = <div className="mesa1-desk-overlay" data-scene-id="AREA_DIRECTORY"><main className="mesa1-experience mesa1-experience--overlay"><RoutingTask documentary experimentalWorkbench={introductoryPhase === 'EXPERIMENT_TURNADO'} receptionEvidence={receptionEvidence} seed={attempt.seed} variant={currentVariant} mode="PRACTICE" draft={{selectedAreaIds:(routingRecord.selectedValue as unknown as RoutingDraft).selectedAreaIds}} locked submitted receptionDecision={receptionForRouting} onDraftChange={setRoutingDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} practiceFeedback={<PracticeFeedback appearance="DESK" result={practiceResult} seed={attempt.seed} completedStages={completedStageCount} decisionCount={practiceDecisions.length} onRevise={returnToOffice} onReviewWalkthrough={returnToOffice} onRetryEquivalent={retryEquivalent} />} /></main></div>;
      } else {
        stationView = (
          <div className="mesa1-desk-overlay">
            <SceneShell sceneId="PRACTICE_FEEDBACK" eyebrow="Práctica · cierre de misión" title="Expediente revisado" instruction="Consulta el resumen de tu actuación registrada o regresa a la oficina." reducedMotion={reducedMotion}>
              <main className="mesa1-experience">
                <PracticeFeedback
                  result={practiceResult}
                  seed={attempt.seed}
                  completedStages={completedStageCount}
                  decisionCount={practiceDecisions.length}
                  onRevise={() => setScreen('TASK')}
                  onReviewWalkthrough={() => setScreen('OFFICE')}
                  onRetryEquivalent={retryEquivalent}
                  statusBanner={status ? <p className="mesa1-feedback-status" role="status" data-decision-point-id={lastDecisionPointId ?? undefined}>{status}</p> : undefined}
                  footerActions={(
                    <>
                      {canContinueToMesa2 && (
                        <button
                          type="button"
                          className="mesa1-button mesa1-button--primary"
                          data-testid="mesa1-continue-to-mesa2"
                          onClick={launchMesa2FromPractice}
                        >
                          Continuar expediente en Mesa 2 ({ugCaseFolio ?? 'UG-2026-0142'}) →
                        </button>
                      )}
                      <button type="button" className="mesa1-button mesa1-button--desk-return" onClick={returnToOffice}>
                        Volver a la oficina
                      </button>
                    </>
                  )}
                />
              </main>
            </SceneShell>
          </div>
        );
      }
    } else if (activeScreen === 'EVALUATION_COMPLETE') {
      const finalizedDecisions = finalizedReview?.record.decisions ?? [];
      const finalizedPoints = new Set(finalizedDecisions.flatMap(({ decisionPointId }) => {
        if (decisionPointId === 'mesa1-request-triage') return ['INBOX'];
        if (decisionPointId === 'mesa1-area-routing') return ['AREA_DIRECTORY'];
        if (decisionPointId === 'mesa1-search-assessment') return ['ARCHIVE'];
        if (decisionPointId === 'mesa1-response-outcome') return ['OUTPUT'];
        return [];
      }));
      const canContinueEvalToMesa2 = Boolean(onContinueToMesa2) && finalizedDecisions.some(
        ({ decisionPointId, selectedValue }) =>
          decisionPointId === 'mesa1-response-outcome' &&
          (Boolean(ugCaseFolio) || (selectedValue as { readonly outcome?: string } | undefined)?.outcome === 'CONTINUE_TO_MESA2'),
      );
      const launchMesa2FromEvaluation = (): void => {
        if (!onContinueToMesa2 || !finalizedReview) return;
        const routingSel = finalizedDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-area-routing').at(-1)?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
        const searchSel = finalizedDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment').at(-1)?.selectedValue as { readonly assessment?: string } | undefined;
        const outcomeSel = finalizedDecisions.filter(({ decisionPointId }) => decisionPointId === 'mesa1-response-outcome').at(-1)?.selectedValue as { readonly outcome?: string } | undefined;
        const matchedUg = ugCaseFolio ? UG_CASE_BANK.find((entry) => entry.folio === ugCaseFolio) : undefined;
        onContinueToMesa2({
          handoffVersion: 1,
          origin: 'MESA1_CONTINUITY',
          sourceCaseId: finalizedReview.record.snapshot.caseId,
          sourceMode: 'EVALUATION',
          routingAreaIds: routingSel?.selectedAreaIds ?? [],
          searchOutcome: searchSel?.assessment ?? 'EVALUATION_SUBMITTED',
          resolutionOutcome: 'CONTINUE_TO_MESA2',
          handedOffAt: new Date().toISOString(),
          receptionFolio: matchedUg?.remisionEmail.folioInterno,
          outputLabel: outcomeSel?.outcome,
          verdictLabel: `Evaluación ${finalizedReview.evaluation.globalScore}/100`,
          viewPreference: selectedPresentation === '3D' ? '3D' : '2D',
        });
      };
      stationView = <div className="mesa1-desk-overlay"><SceneShell sceneId="EVALUATION_COMPLETE" eyebrow="Evaluación · misión cerrada" title="Resultado del expediente" instruction="La evaluación está cerrada. Consulta el resultado y las decisiones registradas." reducedMotion={reducedMotion} progress={MESA1_PRACTICE_STEPS.map(({ id, label }) => ({ label, complete: finalizedPoints.has(id) }))}><main className="mesa1-experience"><ResultReview review={finalizedReview} onReviewStage={openReviewStage} /><div className="mesa1-task__actions mesa1-feedback-footer">{canContinueEvalToMesa2 && <button type="button" className="mesa1-button mesa1-button--primary" data-testid="mesa1-continue-to-mesa2" onClick={launchMesa2FromEvaluation}>Continuar expediente en Mesa 2 ({ugCaseFolio ?? 'UG-2026-0142'}) →</button>}<button type="button" className="mesa1-button mesa1-button--quiet" onClick={() => setScreen('OFFICE')}>Volver a la oficina</button></div>{pendingFinalization && <p role="alert">El resultado aún no pudo guardarse. <button type="button" onClick={() => { void saveFinalizedReview(pendingFinalization); }}>Reintentar guardar resultado</button></p>}</main></SceneShell></div>;
    } else if (!currentVariant) {
      stationView = <main><p role="alert">No se encontró un caso activo.</p></main>;
    } else {
      const facts = currentVariant.caseDefinition.facts;
      const caseState = facts.substantiveAnalysisRequired === true
        ? 'SUBSTANTIVE_ANALYSIS_REQUIRED' as const
        : typeof facts.systemsSpecified === 'number' && typeof facts.systemsVerified === 'number' && facts.systemsVerified < facts.systemsSpecified
          ? 'SEARCH_IN_PROGRESS' as const
          : 'RESPONSE_READY' as const;
      const nextTimestamp = (): string => {
        submissionSequence.current += 1;
        return new Date(Date.now() + submissionSequence.current).toISOString();
      };
      const savedReception = mode === 'EVALUATION' ? submittedDecision('mesa1-request-triage') : undefined;
      const savedRouting = mode === 'EVALUATION' ? submittedDecision('mesa1-area-routing') : undefined;
      const savedSearch = mode === 'EVALUATION' ? submittedDecision('mesa1-search-assessment') : searchRecord;
      const savedSearchRecovery = mode === 'EVALUATION' ? submittedDecision('mesa1-search-recovery') : searchRecoveryRecord;
      const savedResponse = mode === 'EVALUATION' ? submittedDecision('mesa1-response-outcome') : undefined;
      const savedReceptionValue = (savedReception?.selectedValue ?? {}) as { readonly requestedInformationIds?: RequestTriageDraft['requestedInformationIds']; readonly clarificationAssessment?: RequestTriageDraft['clarificationAssessment']; readonly competence?: RequestTriageDraft['competence']; readonly alreadyPublic?: RequestTriageDraft['alreadyPublic'] };
      const savedRoutingValue = (savedRouting?.selectedValue ?? {}) as { readonly selectedAreaIds?: RoutingDraft['selectedAreaIds'] };
      const savedSearchValue = (savedSearch?.selectedValue ?? {}) as { readonly assessment?: SearchAssessmentDraft['assessment']; readonly searchGapIds?: SearchAssessmentDraft['searchGapIds']; readonly requestedAction?: SearchAssessmentDraft['requestedAction'] };
      const savedSearchRecoveryValue = (savedSearchRecovery?.selectedValue ?? {}) as { readonly actionId?: string };
      const savedResponseValue = (savedResponse?.selectedValue ?? {}) as { readonly outcome?: ResponseDecisionDraft['outcome'] };
      const nominaOutputRecord = mode === 'PRACTICE' && currentVariant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID
        ? controller.getSnapshot().decisions.filter((decision) => decision.caseId === currentVariant.caseDefinition.caseId && decision.decisionPointId === 'mesa1-response-outcome').at(-1)
        : undefined;
      const nominaOutputWorkflow = getExperimentalNominaOutputState(searchRecord?.selectedValue as { readonly assessment?: string; readonly requestedAction?: string } | undefined ?? null);
      const activeRequestDraft: RequestTriageDraft = savedReception ? {
        requestedInformationIds: savedReceptionValue.requestedInformationIds ?? [], clarificationAssessment: savedReceptionValue.clarificationAssessment ?? '',
        competence: savedReceptionValue.competence ?? '', alreadyPublic: savedReceptionValue.alreadyPublic ?? '',
      } : requestDraft;
      const activeRoutingDraft: RoutingDraft = routingRecord ? { selectedAreaIds: (routingRecord.selectedValue as unknown as RoutingDraft).selectedAreaIds } : savedRouting ? { selectedAreaIds: savedRoutingValue.selectedAreaIds ?? [] } : routingDraft;
      const activeSearchDraft: SearchAssessmentDraft = savedSearch ? {
        assessment: savedSearchValue.assessment ?? '', searchGapIds: savedSearchValue.searchGapIds ?? [], requestedAction: savedSearchValue.requestedAction ?? '',
        ...((savedSearchRecoveryValue.actionId ?? searchDraft.recoveryActionId) ? { recoveryActionId: savedSearchRecoveryValue.actionId ?? searchDraft.recoveryActionId } : {}),
      } : searchDraft;
      const activeResponseDraft: ResponseDecisionDraft = savedResponse ? { outcome: savedResponseValue.outcome ?? '' } : responseDraft;
      const evaluationAttemptLocked = mode === 'EVALUATION' && controller.getSnapshot().attempt.session.attempts.at(-1)?.state !== 'ACTIVE';

      if (activePoint === 'INBOX') {
        stationView = (
          <div className="mesa1-desk-overlay" data-scene-id="INBOX">
            <main className="mesa1-experience mesa1-experience--overlay">
              <RequestTriageTask pointId="INBOX" documentary={mode === 'PRACTICE'} registered={Boolean(receiptDraft)} introductoryCue={introductoryPhase === 'MISSION' ? 'FIRST_MISSION' : introductoryPhase === 'RETURN_TO_OFFICE' || introductoryPhase === 'EXPERIMENT_RETURN_TO_OFFICE' ? 'REGISTERED_NEXT' : undefined} experimentalWorkbench={introductoryPhase === 'EXPERIMENT' || introductoryPhase === 'EXPERIMENT_RETURN_TO_OFFICE' || introductoryPhase === 'EXPERIMENT_NEXT_TURNADO' || introductoryPhase === 'EXPERIMENT_TURNADO'} receptionEvidence={receptionEvidence} onReceptionEvidenceChange={setReceptionEvidence} receptionWorkbenchLevel={receptionWorkbenchLevel} onReceptionWorkbenchLevelChange={setReceptionWorkbenchLevel} documentAnnotations={receptionAnnotations} onDocumentAnnotationsChange={setReceptionAnnotations} variant={currentVariant} seed={attempt.seed} mode={mode} draft={receiptDraft ?? activeRequestDraft} locked={Boolean(receiptDraft) || Boolean(savedReception) || evaluationAttemptLocked} submitted={Boolean(savedReception)} showSearchEvidence={currentVariant.variantId !== NOMINA_FULL_PROCESS_PRACTICE_ID && mode !== 'EVALUATION'} onDraftChange={setRequestDraft} onSubmitDecision={submitPracticeDecision} onRequestGuidance={() => setStatus('Pista: compara lo solicitado con los hechos y documentos disponibles.')} guidance={mode === 'PRACTICE' && status.startsWith('Pista:') ? status : undefined} onReturnToOffice={returnToOffice} now={nextTimestamp} />
            </main>
          </div>
        );
      } else if (activePoint === 'AREA_DIRECTORY' || activePoint === 'ARCHIVE' || activePoint === 'OUTPUT') {
        stationView = (
          <div className="mesa1-desk-overlay" data-scene-id={activePoint}>
            <main className="mesa1-experience mesa1-experience--overlay">
              {activePoint === 'AREA_DIRECTORY' && <RoutingTask documentary experimentalWorkbench={mode === 'PRACTICE' && introductoryPhase === 'EXPERIMENT_TURNADO'} receptionEvidence={receptionEvidence} receptionDecision={receptionForRouting} variant={currentVariant} seed={attempt.seed} mode={mode} draft={activeRoutingDraft} locked={Boolean(routingRecord) || Boolean(savedRouting) || evaluationAttemptLocked} submitted={Boolean(routingRecord) || Boolean(savedRouting)} showSearchEvidence={currentVariant.variantId !== NOMINA_FULL_PROCESS_PRACTICE_ID && mode !== 'EVALUATION'} onDraftChange={setRoutingDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
              {activePoint === 'ARCHIVE' && <SearchAssessmentTask documentary readerState={searchReaderState} onReaderStateChange={setSearchReaderState} receptionDecision={receptionForRouting} routingDecision={routingForSearch} onPrepareNewAssessment={mode === 'PRACTICE' ? prepareAnotherSearch : undefined} variant={currentVariant} seed={attempt.seed} mode={mode} draft={activeSearchDraft} locked={evaluationAttemptLocked} submitted={Boolean(savedSearch)} searchRecovery={attempt.bundle.searchRecovery} recoverySubmitted={Boolean(savedSearchRecovery)} submittedRecoveryActionId={savedSearchRecoveryValue.actionId} onDraftChange={setSearchDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
              {activePoint === 'OUTPUT' && mode === 'PRACTICE' && currentVariant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID && searchRecord && <ExperimentalNominaOutputDesk variant={currentVariant} workflow={nominaOutputWorkflow} receptionDecision={receptionForRouting} routingDecision={routingForSearch} searchDecision={searchRecord} registeredDecision={nominaOutputRecord} onRegister={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
              {activePoint === 'OUTPUT' && !(mode === 'PRACTICE' && currentVariant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID) && <ResponseDecisionTask variant={currentVariant} mode={mode} caseState={caseState} searchRecoveryEnabled={Boolean(attempt.bundle.searchRecovery)} draft={activeResponseDraft} locked={Boolean(savedResponse) || evaluationAttemptLocked} submitted={Boolean(savedResponse)} onDraftChange={setResponseDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
            </main>
          </div>
        );
      } else {
        stationView = (
          <div className="mesa1-desk-overlay" data-scene-id={activePoint ?? 'DESK'}>
            <main className="mesa1-experience mesa1-experience--overlay">
              {activePoint === 'DESK' && (
                <RequestTriageTask
                  pointId="DESK"
                  variant={currentVariant}
                  seed={attempt.seed}
                  mode={mode}
                  draft={mode === 'EVALUATION' ? activeRequestDraft : requestDraft}
                  locked={mode === 'EVALUATION' ? true : false}
                  submitted={mode === 'EVALUATION' ? Boolean(savedReception) : undefined}
                  showSearchEvidence={mode === 'PRACTICE'}
                  documentAnnotations={receptionAnnotations}
                  onDocumentAnnotationsChange={setReceptionAnnotations}
                  onDraftChange={setRequestDraft}
                  onSubmitDecision={submitPracticeDecision}
                  onRequestGuidance={() => setStatus('Pista: registra por separado cada componente de información.')}
                  guidance={mode === 'PRACTICE' && status.startsWith('Pista:') ? status : undefined}
                  onReturnToOffice={returnToOffice}
                  now={nextTimestamp}
                />
              )}
            </main>
          </div>
        );
      }
    }
    overlayContent = (
      <>
        {stationView}
        {activeScreen === 'TASK' && mode === 'EVALUATION' && status && (
          <div className="mesa1-eval-task-alert" role="alert">
            <span>{status}</span>
            <button type="button" onClick={() => setStatus('')}>Entendido</button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="mesa1-game-viewport" data-game-screen={activeScreen}>
      {renderOfficeBackdrop()}
      {overlayContent}
    </div>
  );
}
