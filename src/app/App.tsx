import { useEffect, useState } from 'react';
import { createFoundationGoldenCase } from '../cases/fixtures/foundation-golden-case';
import { createSessionId } from '../domain/identifiers';
import { createSession, transitionSession, type Session } from '../domain/session';
import { createBrowserSessionStore } from '../persistence/browser-session-store';
import { createEvaluationRecord } from '../persistence/evaluation-record';
import { evaluateSession } from '../engine/evaluate-session';
import { recordDecisionSubmitted } from '../audit/audit-event';
import {
  getMesa2StorageKeyForFolio,
  getMesa3StorageKeyForFolio,
  getUGCaseByFolio,
  UG_CASE_BANK,
} from '../features/casebank/domain/ugCaseBank';
import type { UGCaseBankEntry, UGCaseFactsMode, UGCaseFolio } from '../features/casebank/domain/ugCaseBankTypes';
import {
  createBrowserCaseBankProgressStore,
  type UGCaseProgressRecord,
} from '../features/casebank/persistence/caseBankProgressStore';
import { CaseBankSelector } from '../features/casebank/ui/CaseBankSelector';
import { CaseExpedienteConstanciaModal } from '../features/casebank/ui/CaseExpedienteConstanciaModal';
import { Mesa1Experience } from '../features/mesa1/ui/Mesa1Experience';
import type { Mesa1ToMesa2Handoff, Mesa2ToMesa3Handoff } from '../features/mesa2/domain/longitudinalCase';
import { createBrowserMesa2ExpedienteStore } from '../features/mesa2/persistence/mesa2ExpedienteStore';
import { Mesa2Experience } from '../features/mesa2/ui/Mesa2Experience';
import { createBrowserMesa3ExpedienteStore } from '../features/mesa3/persistence/mesa3ExpedienteStore';
import { Mesa3Experience } from '../features/mesa3/ui/Mesa3Experience';
import {
  evaluateCertificateEligibility,
  type EnlaceTrainingProfile,
  type TrainingCaseMeritRecord,
} from '../features/training/domain/trainingProfile';
import { createBrowserTrainingStore } from '../features/training/persistence/trainingStore';
import { ConstanciaModal } from '../features/training/ui/ConstanciaModal';
import { EnlaceRegistrationModal } from '../features/training/ui/EnlaceRegistrationModal';
import { TrainingBanner } from '../features/training/ui/TrainingBanner';
import './productEntry.css';

const fixture = createFoundationGoldenCase();
const storageKey = 'defensor-garante:foundation-shell-session-id';

export function shouldShowFoundationHarness(pathname: string, isDevelopment: boolean): boolean {
  return isDevelopment && pathname === '/__dev/foundation';
}

function FoundationHarness({ onEnterMesa1 }: { readonly onEnterMesa1: () => void }): React.JSX.Element {
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState('Fixture lista para iniciar.');
  const [selectedValue, setSelectedValue] = useState('ALLOW');
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const restore = async (): Promise<void> => {
      try {
        const sessionId = globalThis.localStorage.getItem(storageKey);
        if (!sessionId) return;
        const stored = await createBrowserSessionStore().loadEvaluation(createSessionId(sessionId));
        if (cancelled || !stored) return;
        setSession(stored.session);
        setMessage(`Sesión restaurada. Estado: ${stored.session.attempts.at(-1)?.state}.`);
        if (stored.session.attempts.at(-1)?.state === 'LOCKED' && !cancelled) setResult(stored.awardedResult.globalScore);
      } catch (error) {
        if (!cancelled) setMessage(error instanceof Error ? error.message : 'No fue posible restaurar.');
      }
    };
    void restore();
    return () => { cancelled = true; };
  }, []);

  const start = (): void => {
    let next = createSession(createSessionId('foundation-shell-evaluation'), 'EVALUATION');
    next = transitionSession(next, 'START');
    setSession(next);
    setMessage('Evaluación iniciada.');
  };

  const submit = (): void => {
    if (!session || session.attempts.at(-1)?.state !== 'ACTIVE') return;
    try {
      let next = transitionSession(session, 'SUBMIT');
      next = transitionSession(next, 'LOCK');
      setSession(next);
      const selectedDecision = Object.freeze({
        ...fixture.decisions[0]!,
        selectedValue,
        submissionState: 'SUBMITTED' as const,
      });
      const auditTrail = recordDecisionSubmitted([], next.sessionId, selectedDecision, '2026-10-22T12:03:00.000Z');
      const evaluated = evaluateSession({
        snapshot: fixture.snapshot,
        session: transitionSession(transitionSession(next, 'VIEW_RESULTS'), 'COMPLETE'),
        decisions: [selectedDecision],
        bundle: fixture.bundle,
        completedAt: '2026-10-22T12:03:00.000Z',
      });
      if (!evaluated) throw new Error('La evaluación Foundation no produjo un resultado.');
      const record = createEvaluationRecord({
        session: next,
        snapshot: fixture.snapshot,
        bundle: fixture.bundle,
        decisions: [selectedDecision],
        auditTrail,
        submittedAt: '2026-10-22T12:03:00.000Z',
        evaluatorVersion: 'foundation-evaluator-v1',
        awardedResult: evaluated,
      });
      setResult(evaluated.globalScore);
      void createBrowserSessionStore().saveEvaluation(record).then(() => {
        globalThis.localStorage.setItem(storageKey, next.sessionId);
      }).catch((error: unknown) => {
        setMessage(error instanceof Error ? error.message : 'No fue posible guardar la evaluación.');
      });
      setMessage(`Decisión presentada: ${selectedValue}. Quedó bloqueada.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible presentar la decisión.');
    }
  };

  const saveAndRestore = async (): Promise<void> => {
    try {
      const store = createBrowserSessionStore();
      if (!session || session.attempts.at(-1)?.state !== 'LOCKED') {
        setMessage('Presenta la decisión antes de guardar y restaurar.');
        return;
      }
      const sessionId = globalThis.localStorage.getItem(storageKey);
      if (!sessionId) {
        setMessage('Inicia la evaluación antes de guardar y restaurar.');
        return;
      }
      const restored = await store.loadEvaluation(createSessionId(sessionId));
      if (!restored) {
        setMessage('No se encontró una sesión guardada.');
        return;
      }
      setSession(restored.session);
      setMessage(`Sesión restaurada. Estado: ${restored.session.attempts.at(-1)?.state}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible guardar o restaurar.');
    }
  };

  const state = session?.attempts.at(-1)?.state ?? 'NOT_STARTED';
  return (
    <main>
      <h1>Defensor Garante · Herramienta de desarrollo</h1>
      <button type="button" onClick={onEnterMesa1}>Entrar a Mesa 1</button>
      <section aria-labelledby="fixture-title">
        <h2 id="fixture-title">{fixture.caseDefinition.title}</h2>
        <p>{fixture.caseDefinition.narrative}</p>
        <p>Estado: {state}</p>
        <p role="status">{message}</p>
        {result !== null && <p>Resultado: {result}</p>}
        <button type="button" onClick={start} disabled={state !== 'NOT_STARTED'}>Iniciar evaluación</button>
        <label>
          Decisión artificial
          <select aria-label="Decisión artificial" value={selectedValue} onChange={(event) => setSelectedValue(event.currentTarget.value)} disabled={state !== 'ACTIVE'}>
            <option value="ALLOW">Permitir acceso</option>
            <option value="DENY">Negar acceso</option>
          </select>
        </label>
        <button type="button" onClick={submit} disabled={state !== 'ACTIVE'}>Presentar decisión</button>
        <button type="button" onClick={() => void saveAndRestore()}>Guardar y restaurar</button>
      </section>
    </main>
  );
}

function createFallbackProgressMap(): Readonly<Record<UGCaseFolio, UGCaseProgressRecord>> {
  return Object.fromEntries(
    UG_CASE_BANK.map((entry) => [
      entry.folio,
      {
        folio: entry.folio,
        status: 'NOT_STARTED',
        mesa2Completed: false,
        mesa3Completed: false,
        lastSummary: null,
        updatedAt: null,
      },
    ]),
  ) as Record<UGCaseFolio, UGCaseProgressRecord>;
}

function loadCaseBankProgress(): Readonly<Record<UGCaseFolio, UGCaseProgressRecord>> {
  try {
    return createBrowserCaseBankProgressStore().loadAll();
  } catch {
    return createFallbackProgressMap();
  }
}

function loadTrainingProfile(): EnlaceTrainingProfile | null {
  try {
    return createBrowserTrainingStore().loadProfile();
  } catch {
    return null;
  }
}

function loadTrainingMerits(): Readonly<Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>>> {
  try {
    return createBrowserTrainingStore().loadMerits();
  } catch {
    return {};
  }
}

export default function App(): React.JSX.Element {
  const [activeView, setActiveView] = useState<'HOME' | 'MESA1' | 'MESA2' | 'MESA3'>('HOME');
  const [activeCaseFolio, setActiveCaseFolio] = useState<UGCaseFolio>('UG-2026-0142');
  const [activeFactsMode, setActiveFactsMode] = useState<UGCaseFactsMode>('FREE_LAB');
  const [activeOffice3d, setActiveOffice3d] = useState<boolean>(false);
  const [activeModePreference, setActiveModePreference] = useState<'PRACTICE' | 'EVALUATION'>('PRACTICE');
  const [constanciaModalFolio, setConstanciaModalFolio] = useState<UGCaseFolio | null>(null);
  const [progressByFolio, setProgressByFolio] = useState<Readonly<Record<UGCaseFolio, UGCaseProgressRecord>>>(() =>
    loadCaseBankProgress(),
  );
  const [trainingProfile, setTrainingProfile] = useState<EnlaceTrainingProfile | null>(() => loadTrainingProfile());
  const [trainingMerits, setTrainingMerits] = useState<
    Readonly<Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>>>
  >(() => loadTrainingMerits());
  const [registrationModalOpen, setRegistrationModalOpen] = useState<boolean>(false);
  const [certificateModalOpen, setCertificateModalOpen] = useState<boolean>(false);
  const [mesa2Handoff, setMesa2Handoff] = useState<Mesa1ToMesa2Handoff | null>(null);
  const [mesa3Handoff, setMesa3Handoff] = useState<Mesa2ToMesa3Handoff | null>(null);
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  const foundationHarness = shouldShowFoundationHarness(pathname, import.meta.env.DEV);

  const refreshProgress = (): void => {
    setProgressByFolio(loadCaseBankProgress());
    setTrainingProfile(loadTrainingProfile());
    setTrainingMerits(loadTrainingMerits());
  };

  const handleSaveTrainingProfile = (profile: EnlaceTrainingProfile): void => {
    try {
      createBrowserTrainingStore().saveProfile(profile);
    } catch {
      // Safe fallback
    }
    setTrainingProfile(profile);
    setRegistrationModalOpen(false);
  };

  const handleClearTrainingProfile = (): void => {
    try {
      createBrowserTrainingStore().clearProfile();
    } catch {
      // Safe fallback
    }
    setTrainingProfile(null);
    setRegistrationModalOpen(false);
  };

  const certificateEligibility = evaluateCertificateEligibility({
    profile: trainingProfile,
    progressByFolio,
    meritsByFolio: trainingMerits,
  });

  const handleOpenCaseFromBank = (entry: UGCaseBankEntry): void => {
    try {
      createBrowserCaseBankProgressStore().markStarted(entry.folio);
      refreshProgress();
    } catch {
      // Safe fallback
    }
    setActiveCaseFolio(entry.folio);
    setActiveFactsMode('FIXED_FACTS');
    setActiveOffice3d(false);
    setActiveModePreference('PRACTICE');
    setMesa2Handoff(null);
    setMesa3Handoff(null);
    setActiveView(entry.entryMesa);
  };

  const handleOpenOffice3dForCase = (entry: UGCaseBankEntry): void => {
    try {
      createBrowserCaseBankProgressStore().markStarted(entry.folio);
      refreshProgress();
    } catch {
      // Safe fallback
    }
    setActiveCaseFolio(entry.folio);
    setActiveFactsMode('FIXED_FACTS');
    setActiveOffice3d(true);
    setActiveModePreference('PRACTICE');
    setMesa2Handoff(null);
    setMesa3Handoff(null);
    setActiveView(entry.entryMesa);
  };

  const handleOpenMesa1ForCase = (entry: UGCaseBankEntry): void => {
    try {
      createBrowserCaseBankProgressStore().markStarted(entry.folio);
      refreshProgress();
    } catch {
      // Safe fallback
    }
    setActiveCaseFolio(entry.folio);
    setActiveFactsMode('FIXED_FACTS');
    setActiveModePreference('PRACTICE');
    setActiveView('MESA1');
  };

  const handleResetCaseFromBank = (entry: UGCaseBankEntry): void => {
    try {
      createBrowserCaseBankProgressStore().resetCase(entry.folio);
      createBrowserMesa2ExpedienteStore(undefined, getMesa2StorageKeyForFolio(entry.folio)).clearHandoff();
      createBrowserMesa3ExpedienteStore(undefined, getMesa3StorageKeyForFolio(entry.folio)).clearRecord();
      createBrowserTrainingStore().clearCaseMerit(entry.folio);
      refreshProgress();
    } catch {
      // Safe fallback
    }
  };

  if (activeView === 'MESA1') {
    return (
      <div className="mesa1-shell">
        <nav className="mesa1-shell__nav" aria-label="Navegación de Mesa 1">
          <button
            type="button"
            className="mesa1-button mesa1-button--quiet"
            onClick={() => {
              refreshProgress();
              setActiveView('HOME');
            }}
          >
            {foundationHarness ? 'Volver a Foundation' : 'Volver a Defensor Garante'}
          </button>
        </nav>
        <Mesa1Experience
          ugCaseFolio={activeFactsMode === 'FIXED_FACTS' ? activeCaseFolio : undefined}
          onProgressUpdated={refreshProgress}
          onOpenMesa2Direct={() => {
            setActiveOffice3d(false);
            setMesa2Handoff(null);
            setActiveView('MESA2');
          }}
          onContinueToMesa2={(handoff) => {
            refreshProgress();
            setActiveOffice3d(handoff.viewPreference === '3D');
            setActiveModePreference(handoff.sourceMode);
            setMesa2Handoff(handoff);
            setActiveView('MESA2');
          }}
        />
      </div>
    );
  }

  if (activeView === 'MESA2') {
    return (
      <Mesa2Experience
        key={`mesa2-${activeCaseFolio}-${activeFactsMode}-${activeOffice3d ? '3d' : 'desk'}-${activeModePreference}`}
        caseFolio={activeCaseFolio}
        factsMode={activeFactsMode}
        initialHandoff={mesa2Handoff}
        initialViewMode={activeOffice3d ? '3D' : 'DESK'}
        initialMode={activeModePreference}
        onProgressUpdated={refreshProgress}
        onOpenFinalConstancia={(folio) => {
          refreshProgress();
          setMesa2Handoff(null);
          setConstanciaModalFolio(folio);
          setActiveView('HOME');
        }}
        onContinueToMesa3={(handoff, ctx) => {
          refreshProgress();
          setActiveOffice3d(ctx.viewMode === '3D');
          setActiveModePreference(ctx.mode);
          setMesa3Handoff(handoff);
          setActiveView('MESA3');
        }}
        onBack={() => {
          setActiveOffice3d(false);
          setMesa2Handoff(null);
          refreshProgress();
          setActiveView('HOME');
        }}
      />
    );
  }

  if (activeView === 'MESA3') {
    return (
      <Mesa3Experience
        key={`mesa3-${activeCaseFolio}-${activeFactsMode}-${activeOffice3d ? '3d' : 'desk'}-${activeModePreference}`}
        caseFolio={activeCaseFolio}
        factsMode={activeFactsMode}
        initialHandoff={mesa3Handoff}
        initialViewMode={activeOffice3d ? '3D' : 'DESK'}
        initialMode={activeModePreference}
        onProgressUpdated={refreshProgress}
        onOpenFinalConstancia={(folio) => {
          refreshProgress();
          setMesa3Handoff(null);
          setConstanciaModalFolio(folio);
          setActiveView('HOME');
        }}
        onBack={() => {
          setActiveOffice3d(false);
          setMesa3Handoff(null);
          refreshProgress();
          setActiveView('HOME');
        }}
      />
    );
  }

  if (foundationHarness) return <FoundationHarness onEnterMesa1={() => setActiveView('MESA1')} />;

  return (
    <main className="dg-home">
      <div className="dg-home__inner">
        <header className="dg-home__masthead">
          <div className="product-entry__topline"><span className="dg-home__wordmark">SIMULADOR PROFESIONAL</span><span className="product-entry__seal" aria-hidden="true">DG</span><span className="product-entry__location">GUANAJUATO · MESAS 1, 2 Y 3</span></div>
          <h1>Defensor Garante</h1>
          <span className="dg-home__rule" aria-hidden="true" />
          <p className="dg-home__intro">
            Autoridad Garante en Materia de Transparencia y Protección de Datos Personales de la Universidad de Guanajuato (ugto.mx/ag) · Mesas 1, 2 y 3.
          </p>
        </header>

        <TrainingBanner
          profile={trainingProfile}
          eligibility={certificateEligibility}
          onOpenRegistration={() => setRegistrationModalOpen(true)}
          onOpenCertificate={() => setCertificateModalOpen(true)}
        />

        <CaseBankSelector
          progressByFolio={progressByFolio}
          onOpenCase={handleOpenCaseFromBank}
          onOpenMesa1ForCase={handleOpenMesa1ForCase}
          onOpenOffice3dForCase={handleOpenOffice3dForCase}
          onViewConstancia={(entry) => setConstanciaModalFolio(entry.folio)}
          onResetCase={handleResetCaseFromBank}
        />

        <footer className="dg-home__free-practice" aria-label="Práctica libre por mesa">
          <div className="dg-home__free-practice-copy">
            <span className="dg-home__entry-label">UNIDAD DE TRANSPARENCIA</span>
            <h2>Práctica libre por mesa</h2>
          </div>
          <div className="dg-home__free-practice-actions">
            <button
              type="button"
              className="dg-home__quiet-button"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setActiveOffice3d(false);
                setActiveView('MESA1');
              }}
            >
              Entrar a Mesa 1
            </button>
            <button
              type="button"
              className="dg-home__quiet-button"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setActiveOffice3d(false);
                setMesa2Handoff(null);
                setActiveView('MESA2');
              }}
            >
              Entrar a Mesa 2
            </button>
            <button
              type="button"
              className="dg-home__quiet-button"
              data-testid="free-practice-mesa2-3d"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setActiveOffice3d(true);
                setMesa2Handoff(null);
                setActiveView('MESA2');
              }}
            >
              Oficina 3D · Mesa 2
            </button>
            <button
              type="button"
              className="dg-home__quiet-button"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setActiveOffice3d(false);
                setMesa3Handoff(null);
                setActiveView('MESA3');
              }}
            >
              Entrar a Mesa 3
            </button>
            <button
              type="button"
              className="dg-home__quiet-button"
              data-testid="free-practice-mesa3-3d"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setActiveOffice3d(true);
                setMesa3Handoff(null);
                setActiveView('MESA3');
              }}
            >
              Oficina 3D · Mesa 3
            </button>
          </div>
        </footer>
      </div>

      {registrationModalOpen && (
        <EnlaceRegistrationModal
          initialProfile={trainingProfile}
          onSave={handleSaveTrainingProfile}
          onClear={handleClearTrainingProfile}
          onClose={() => setRegistrationModalOpen(false)}
        />
      )}

      {certificateModalOpen && (
        <ConstanciaModal
          profile={trainingProfile}
          eligibility={certificateEligibility}
          onClose={() => setCertificateModalOpen(false)}
        />
      )}

      {constanciaModalFolio && (
        <CaseExpedienteConstanciaModal
          entry={getUGCaseByFolio(constanciaModalFolio)}
          progress={progressByFolio[constanciaModalFolio]}
          onClose={() => setConstanciaModalFolio(null)}
        />
      )}
    </main>
  );
}
