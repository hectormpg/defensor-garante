import { Component, lazy, Suspense, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { createMesa1CaseSnapshot, createMesa1FoundationBundle } from '../foundationAdapter';
import type { Mesa1Mode } from '../foundationAdapter';
import type { InteractionPointId } from '../domain/interactionGraph';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { createMesa1Attempt, type Mesa1Attempt } from '../application/createMesa1Attempt';
import { createMesa1Controller, type Mesa1Controller, type Mesa1ControllerSnapshot } from '../application/Mesa1Controller';
import type { RequestTriageDraft } from './RequestTriageTask';
import { RequestTriageTask } from './RequestTriageTask';
import type { RoutingDraft } from './RoutingTask';
import { RoutingTask } from './RoutingTask';
import type { SearchAssessmentDraft } from './SearchAssessmentTask';
import { SearchAssessmentTask } from './SearchAssessmentTask';
import type { ResponseDecisionDraft } from './ResponseDecisionTask';
import { ResponseDecisionTask } from './ResponseDecisionTask';
import { PracticeFeedback } from './PracticeFeedback';
import { FallbackOffice } from './FallbackOffice';
import '../styles/mesa1.css';

const OfficeScene = lazy(() => import('./OfficeScene').then(({ OfficeScene: scene }) => ({ default: scene })));

export type Mesa1PresentationPreference = 'AUTO' | '2D' | '3D';
export type Mesa1Presentation = '2D' | '3D';

export function chooseMesa1Presentation(
  preference: Mesa1PresentationPreference,
  reducedMotion: boolean,
  webglAvailable: boolean,
): Mesa1Presentation {
  if (preference === '2D' || reducedMotion || !webglAvailable) return '2D';
  return '3D';
}

export function canOpenMesa1Response(completedPoints: ReadonlySet<InteractionPointId>): boolean {
  return completedPoints.has('INBOX') && completedPoints.has('AREA_DIRECTORY') && completedPoints.has('ARCHIVE');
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
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

interface CanvasBoundaryProps {
  readonly children: ReactNode;
  readonly activePoint: InteractionPointId | null;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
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
      ? <FallbackOffice activePoint={this.props.activePoint} onSelectPoint={this.props.onSelectPoint} />
      : this.props.children;
  }
}

const emptyTriageDraft: RequestTriageDraft = {
  requestedInformationIds: [], clarificationAssessment: '', competence: '', alreadyPublic: '',
};
const emptyRoutingDraft: RoutingDraft = { selectedAreaIds: [] };
const emptySearchDraft: SearchAssessmentDraft = { assessment: '', searchGapIds: [], requestedAction: '' };
const emptyResponseDraft: ResponseDecisionDraft = { outcome: '' };

type ExperienceScreen = 'WELCOME' | 'OFFICE' | 'TASK' | 'FEEDBACK' | 'LIBRARY';

export interface Mesa1ExperienceProps {
  readonly presentation?: Mesa1PresentationPreference;
  readonly webglAvailable?: boolean;
  readonly reducedMotion?: boolean;
}

function readReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

export function Mesa1Experience({ presentation = 'AUTO', webglAvailable, reducedMotion = readReducedMotion() }: Mesa1ExperienceProps): React.JSX.Element {
  const bundle = useMemo(() => createMesa1FoundationBundle(), []);
  const variants = useMemo(() => createMesa1CaseVariants(bundle), [bundle]);
  const [screen, setScreen] = useState<ExperienceScreen>('WELCOME');
  const [attempt, setAttempt] = useState<Mesa1Attempt | null>(null);
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(0);
  const [controller, setController] = useState<Mesa1Controller | null>(null);
  const [practiceHistory, setPracticeHistory] = useState<readonly Mesa1ControllerSnapshot[]>([]);
  const [activePoint, setActivePoint] = useState<InteractionPointId | null>(null);
  const [completedPoints, setCompletedPoints] = useState<ReadonlySet<InteractionPointId>>(() => new Set());
  const [transitioning, setTransitioning] = useState(false);
  const [requestDraft, setRequestDraft] = useState<RequestTriageDraft>(emptyTriageDraft);
  const [routingDraft, setRoutingDraft] = useState<RoutingDraft>(emptyRoutingDraft);
  const [searchDraft, setSearchDraft] = useState<SearchAssessmentDraft>(emptySearchDraft);
  const [responseDraft, setResponseDraft] = useState<ResponseDecisionDraft>(emptyResponseDraft);
  const [practiceResult, setPracticeResult] = useState<ReturnType<Mesa1Controller['evaluateDecision']> | null>(null);
  const [lastDecisionPointId, setLastDecisionPointId] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const submissionSequence = useRef(0);

  const selectedPresentation = chooseMesa1Presentation(
    presentation,
    reducedMotion,
    webglAvailable ?? detectMesa1WebGLAvailability(),
  );
  const currentVariant = attempt?.roster[selectedCaseIndex] ?? attempt?.roster[0] ?? null;
  const mode: Mesa1Mode = attempt?.mode ?? 'PRACTICE';

  const startPractice = (): void => {
    const startedAt = new Date().toISOString();
    const devSeed = import.meta.env.DEV && typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('mesa1Seed')
      : null;
    const configuredSeed = import.meta.env.VITE_MESA1_E2E_SEED ?? devSeed;
    const parsedSeed = configuredSeed === null || configuredSeed === undefined ? Number.NaN : Number(configuredSeed);
    const nextAttempt = createMesa1Attempt({
      mode: 'PRACTICE',
      levelId: 'UT_FOUNDATIONS',
      seed: normalizeMesa1PracticeSeed(parsedSeed, Date.now()),
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: variants,
      startedAt,
    });
    setAttempt(nextAttempt);
    setController(createMesa1Controller(nextAttempt));
    setSelectedCaseIndex(selectMesa1PracticeCaseIndex(nextAttempt.seed, nextAttempt.roster.length));
    setCompletedPoints(new Set());
    setLastDecisionPointId(null);
    setActivePoint(null);
    setScreen('OFFICE');
    setStatus('Práctica iniciada. Los casos disponibles aún son sintéticos y no forman parte de Evaluación.');
  };

  const handlePointSelected = useCallback((pointId: InteractionPointId): void => {
    if (pointId === 'OUTPUT' && !canOpenMesa1Response(completedPoints)) {
      setStatus('Antes de preparar la respuesta, registra la recepción, el turnado y la revisión de búsqueda del caso.');
      return;
    }
    setActivePoint(pointId);
    if (pointId === 'LEGAL_LIBRARY') setScreen('LIBRARY');
    else setScreen('TASK');
  }, [completedPoints]);
  const handleTransitionChange = useCallback((active: boolean, targetPoint: InteractionPointId): void => {
    setTransitioning(active);
    if (active) setActivePoint(targetPoint);
  }, []);
  const returnToOffice = useCallback((): void => setScreen('OFFICE'), []);

  const submitPracticeDecision = useCallback((decision: Parameters<NonNullable<Mesa1Controller['submitDecision']>>[0]): void => {
    if (!controller || !attempt || !currentVariant) return;
    try {
      const submittedAt = new Date().toISOString();
      const submitted = controller.submitDecision(decision, submittedAt);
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
      setPracticeResult(controller.evaluateDecision(snapshot, submitted));
      setScreen('FEEDBACK');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No fue posible registrar la decisión.');
    }
  }, [activePoint, attempt, controller, currentVariant]);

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
    setRoutingDraft(emptyRoutingDraft);
    setSearchDraft(emptySearchDraft);
    setResponseDraft(emptyResponseDraft);
    setPracticeResult(null);
    setScreen('OFFICE');
    setStatus(`Nuevo caso del mismo banco de práctica listo. Historial conservado: ${practiceHistory.length + 1}.`);
  };

  if (screen === 'WELCOME' || !attempt || !controller) {
    return (
      <main className="mesa1-experience">
        <header className="mesa1-experience__welcome">
          <div className="mesa1-experience__welcome-copy">
            <p className="mesa1-task__eyebrow">Defensor Garante <span aria-hidden="true">/</span> Mesa 1</p>
            <h1>Unidad de Transparencia</h1>
            <p>Practica la gestión de una solicitud: comprende qué se pide, organiza el turnado, revisa la búsqueda y prepara la salida del expediente.</p>
          </div>
          <section className="mesa1-experience__entry" aria-label="Modo disponible">
            <div>
              <p className="mesa1-task__eyebrow">Modo disponible</p>
              <h2>Práctica guiada</h2>
              <p>Trabaja con casos sintéticos. Puedes registrar decisiones, revisar la retroalimentación y volver a intentarlo.</p>
            </div>
            <button type="button" className="mesa1-button mesa1-button--primary" onClick={startPractice}>Iniciar Práctica <span aria-hidden="true">→</span></button>
          </section>
          <details className="mesa1-experience__evaluation">
            <summary>Evaluación <span>Actualmente no disponible</span></summary>
            <p id="mesa1-evaluation-status" className="mesa1-task__note">Se habilitará cuando exista contenido Mesa 1 con reglas normativas verificadas.</p>
          </details>
          {status && <p role="status">{status}</p>}
        </header>
      </main>
    );
  }

  if (screen === 'OFFICE') {
    return (
      <main className="mesa1-experience">
        <header className="mesa1-experience__topbar">
          <div className="mesa1-experience__case-heading">
            <p className="mesa1-task__eyebrow">Práctica <span aria-hidden="true">/</span> Unidad de Transparencia</p>
            <h1>{currentVariant?.caseDefinition.title}</h1>
            <p className="mesa1-experience__case-meta" data-case-variant-id={currentVariant?.variantId} data-case-id={currentVariant?.caseDefinition.caseId}>Expediente de práctica</p>
          </div>
          <button type="button" className="mesa1-button mesa1-button--quiet" onClick={() => setScreen('WELCOME')}>Salir de Mesa 1</button>
        </header>
        <nav className="mesa1-progress" aria-label="Etapas del expediente">
          {MESA1_PRACTICE_STEPS.map((step, index) => {
            const completed = completedPoints.has(step.id);
            const current = activePoint === step.id;
            const available = step.id !== 'OUTPUT' || canOpenMesa1Response(completedPoints);
            return (
              <div className={`mesa1-progress__step${completed ? ' is-complete' : ''}${current ? ' is-current' : ''}${!available ? ' is-pending' : ''}`} key={step.id} aria-current={current ? 'step' : undefined}>
                <span className="mesa1-progress__marker" aria-hidden="true">{completed ? '✓' : String(index + 1).padStart(2, '0')}</span>
                <span className="mesa1-progress__label">{step.label}</span>
              </div>
            );
          })}
        </nav>
        <section className="mesa1-experience__office" aria-label="Diorama de oficina">
          {selectedPresentation === '3D' ? (
            <CanvasFailureBoundary activePoint={activePoint} onSelectPoint={handlePointSelected}>
              <Suspense fallback={<FallbackOffice activePoint={activePoint} onSelectPoint={handlePointSelected} />}>
                <OfficeScene
                  activePoint={activePoint}
                  transition={transitioning}
                  onSelectPoint={handlePointSelected}
                  onTransitionChange={handleTransitionChange}
                  avatarAppearance={{ presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy' }}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            </CanvasFailureBoundary>
          ) : (
            <FallbackOffice activePoint={activePoint} onSelectPoint={handlePointSelected} />
          )}
        </section>
        <p className="mesa1-experience__attempt-note">Caso actual <strong>{selectedCaseIndex + 1} de {attempt.roster.length}</strong></p>
        {status && <p role="status">{status}</p>}
        <p className="mesa1-task__note" hidden>{practiceHistory.length} intentos previos conservados.</p>
      </main>
    );
  }

  if (screen === 'FEEDBACK' && practiceResult) {
    return (
      <main className="mesa1-experience">
        <PracticeFeedback result={practiceResult} seed={attempt.seed} onRevise={() => setScreen('TASK')} onRetryEquivalent={retryEquivalent} />
        {status && <p role="status" data-decision-point-id={lastDecisionPointId ?? undefined}>{status}</p>}
        <button type="button" onClick={returnToOffice}>Volver al diorama</button>
      </main>
    );
  }

  if (screen === 'LIBRARY') {
    return (
      <main className="mesa1-experience">
        <section className="mesa1-task" aria-label="Biblioteca normativa">
          <header className="mesa1-task__header"><div><p className="mesa1-task__eyebrow">Mesa 1 · consulta formativa</p><h1>Biblioteca normativa</h1></div><button type="button" className="mesa1-button mesa1-button--quiet" onClick={returnToOffice}>Volver al diorama</button></header>
          <p>El banco actual contiene casos sintéticos de práctica y no incluye fuentes normativas Mesa 1 verificadas para consulta.</p>
        </section>
      </main>
    );
  }

  if (!currentVariant) return <main><p role="alert">No se encontró un caso activo.</p></main>;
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

  return (
    <main className="mesa1-experience">
      {activePoint === 'INBOX' && <RequestTriageTask variant={currentVariant} seed={attempt.seed} mode={mode} draft={requestDraft} locked={false} onDraftChange={setRequestDraft} onSubmitDecision={submitPracticeDecision} onRequestGuidance={() => setStatus('Pista: compara lo solicitado con los hechos y documentos disponibles.')} guidance={status.startsWith('Pista:') ? status : undefined} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
      {activePoint === 'DESK' && <RequestTriageTask variant={currentVariant} seed={attempt.seed} mode={mode} draft={requestDraft} locked={false} onDraftChange={setRequestDraft} onSubmitDecision={submitPracticeDecision} onRequestGuidance={() => setStatus('Pista: registra por separado cada componente de información.')} guidance={status.startsWith('Pista:') ? status : undefined} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
      {activePoint === 'AREA_DIRECTORY' && <RoutingTask variant={currentVariant} seed={attempt.seed} mode={mode} draft={routingDraft} locked={false} onDraftChange={setRoutingDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
      {activePoint === 'ARCHIVE' && <SearchAssessmentTask variant={currentVariant} seed={attempt.seed} mode={mode} draft={searchDraft} locked={false} onDraftChange={setSearchDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
      {activePoint === 'OUTPUT' && <ResponseDecisionTask variant={currentVariant} mode={mode} caseState={caseState} draft={responseDraft} locked={false} onDraftChange={setResponseDraft} onSubmitDecision={submitPracticeDecision} onReturnToOffice={returnToOffice} now={nextTimestamp} />}
    </main>
  );
}
