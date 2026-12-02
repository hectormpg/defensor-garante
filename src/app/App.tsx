import { useEffect, useState } from 'react';
import { createFoundationGoldenCase } from '../cases/fixtures/foundation-golden-case';
import { createSessionId } from '../domain/identifiers';
import { createSession, transitionSession, type Session } from '../domain/session';
import { createBrowserSessionStore } from '../persistence/browser-session-store';
import { createEvaluationRecord } from '../persistence/evaluation-record';
import { evaluateSession } from '../engine/evaluate-session';
import { recordDecisionSubmitted } from '../audit/audit-event';
import { UG_CASE_BANK } from '../features/casebank/domain/ugCaseBank';
import type { UGCaseBankEntry, UGCaseFactsMode, UGCaseFolio } from '../features/casebank/domain/ugCaseBankTypes';
import {
  createBrowserCaseBankProgressStore,
  type UGCaseProgressRecord,
} from '../features/casebank/persistence/caseBankProgressStore';
import { CaseBankSelector } from '../features/casebank/ui/CaseBankSelector';
import { Mesa1Experience } from '../features/mesa1/ui/Mesa1Experience';
import type { Mesa1ToMesa2Handoff, Mesa2ToMesa3Handoff } from '../features/mesa2/domain/longitudinalCase';
import { Mesa2Experience } from '../features/mesa2/ui/Mesa2Experience';
import { Mesa3Experience } from '../features/mesa3/ui/Mesa3Experience';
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

export default function App(): React.JSX.Element {
  const [activeView, setActiveView] = useState<'HOME' | 'MESA1' | 'MESA2' | 'MESA3'>('HOME');
  const [activeCaseFolio, setActiveCaseFolio] = useState<UGCaseFolio>('UG-2026-0142');
  const [activeFactsMode, setActiveFactsMode] = useState<UGCaseFactsMode>('FREE_LAB');
  const [progressByFolio, setProgressByFolio] = useState<Readonly<Record<UGCaseFolio, UGCaseProgressRecord>>>(() =>
    loadCaseBankProgress(),
  );
  const [mesa2Handoff, setMesa2Handoff] = useState<Mesa1ToMesa2Handoff | null>(null);
  const [mesa3Handoff, setMesa3Handoff] = useState<Mesa2ToMesa3Handoff | null>(null);
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  const foundationHarness = shouldShowFoundationHarness(pathname, import.meta.env.DEV);

  const refreshProgress = (): void => {
    setProgressByFolio(loadCaseBankProgress());
  };

  const handleOpenCaseFromBank = (entry: UGCaseBankEntry): void => {
    try {
      createBrowserCaseBankProgressStore().markStarted(entry.folio);
      refreshProgress();
    } catch {
      // Safe fallback
    }
    setActiveCaseFolio(entry.folio);
    setActiveFactsMode('FIXED_FACTS');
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
    setActiveView('MESA1');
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
          onContinueToMesa2={(handoff) => {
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
        key={`mesa2-${activeCaseFolio}-${activeFactsMode}`}
        caseFolio={activeCaseFolio}
        factsMode={activeFactsMode}
        initialHandoff={mesa2Handoff}
        onProgressUpdated={refreshProgress}
        onContinueToMesa3={(handoff) => {
          setMesa3Handoff(handoff);
          setActiveView('MESA3');
        }}
        onBack={() => {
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
        key={`mesa3-${activeCaseFolio}-${activeFactsMode}`}
        caseFolio={activeCaseFolio}
        factsMode={activeFactsMode}
        initialHandoff={mesa3Handoff}
        onProgressUpdated={refreshProgress}
        onBack={() => {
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
          <p className="dg-home__intro">Unidad de Transparencia, Comité de Transparencia UG y Autoridad Garante Universitaria.</p>
        </header>

        <CaseBankSelector
          progressByFolio={progressByFolio}
          onOpenCase={handleOpenCaseFromBank}
          onOpenMesa1ForCase={handleOpenMesa1ForCase}
        />

        <div className="dg-home__entries" aria-label="Espacios de trabajo">
          <section className="dg-home__entry" aria-labelledby="product-entry-mesa1">
            <div>
              <span className="dg-home__entry-label">UNIDAD DE TRANSPARENCIA</span>
              <h2 id="product-entry-mesa1">Expediente de Mesa 1</h2>
              <p>Abre la oficina, examina la solicitud y registra las actuaciones del procedimiento. En Evaluación, el resultado se presenta al cierre.</p>
            </div>
            <div className="product-entry__folder" aria-label="Recorrido documental de cuatro etapas">
              <span className="product-entry__folder-tab">EXPEDIENTE DISPONIBLE</span>
              <ol><li>Recepción</li><li>Turnado</li><li>Búsqueda</li><li>Salida</li></ol>
              <span className="product-entry__folder-meta">Misión de aprendizaje · modo seleccionable al entrar</span>
            </div>
            <button
              type="button"
              className="dg-home__button"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setActiveView('MESA1');
              }}
            >
              Entrar a Mesa 1 · Abrir expediente <span aria-hidden="true">→</span>
            </button>
          </section>

          <section className="dg-home__entry" aria-labelledby="product-entry-mesa2">
            <div>
              <span className="dg-home__entry-label">ANÁLISIS, TESTADO Y COMITÉ UG</span>
              <h2 id="product-entry-mesa2">Expediente de Mesa 2</h2>
              <p>Elabora la versión pública sobre documento limpio sin pistas y delibera en el Comité de Transparencia UG con Prueba de Daño y criterios obligatorios.</p>
            </div>
            <div className="product-entry__folder" aria-label="Recorrido de Mesa 2">
              <span className="product-entry__folder-tab">CASO PILOTO UG-2026-0142</span>
              <ol><li>Testado</li><li>Prueba Daño</li><li>Comité UG</li><li>Mesa 3</li></ol>
              <span className="product-entry__folder-meta">Versión pública irreversible y acuerdo colegiado</span>
            </div>
            <button
              type="button"
              className="dg-home__button"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setMesa2Handoff(null);
                setActiveView('MESA2');
              }}
            >
              Entrar a Mesa 2 · Testado y Comité UG <span aria-hidden="true">→</span>
            </button>
          </section>

          <section className="dg-home__entry" aria-labelledby="product-entry-mesa3">
            <div>
              <span className="dg-home__entry-label">AUTORIDAD GARANTE UNIVERSITARIA · MAYO 2026</span>
              <h2 id="product-entry-mesa3">Expediente de Mesa 3</h2>
              <p>Sustancia el recurso de revisión en admisibilidad (15 días), resuelve agravios longitudinales de Mesa 2 y verifica cumplimiento o medidas de apremio.</p>
            </div>
            <div className="product-entry__folder" aria-label="Recorrido de Mesa 3">
              <span className="product-entry__folder-tab">RECURSO RR-AGU-UG-2026-0142</span>
              <ol><li>Admisibilidad</li><li>Fondo</li><li>Interés Púb.</li><li>Cumplimiento</li></ol>
              <span className="product-entry__folder-meta">Resolución vinculante, 10/3/5 días y apremio</span>
            </div>
            <button
              type="button"
              className="dg-home__button"
              onClick={() => {
                setActiveCaseFolio('UG-2026-0142');
                setActiveFactsMode('FREE_LAB');
                setMesa3Handoff(null);
                setActiveView('MESA3');
              }}
            >
              Entrar a Mesa 3 · Autoridad Garante <span aria-hidden="true">→</span>
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
