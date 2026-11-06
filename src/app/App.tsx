import { TestadoDesk } from '../features/testado/TestadoDesk';
import { useEffect, useState } from 'react';
import { createFoundationGoldenCase } from '../cases/fixtures/foundation-golden-case';
import { createSessionId } from '../domain/identifiers';
import { createSession, transitionSession, type Session } from '../domain/session';
import { createBrowserSessionStore } from '../persistence/browser-session-store';
import { createEvaluationRecord } from '../persistence/evaluation-record';
import { evaluateSession } from '../engine/evaluate-session';
import { recordDecisionSubmitted } from '../audit/audit-event';
import { Mesa1Experience } from '../features/mesa1/ui/Mesa1Experience';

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

export default function App(): React.JSX.Element {
  const [showMesa1, setShowMesa1] = useState(false);
  const [showTestado, setShowTestado] = useState(false);
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  const foundationHarness = shouldShowFoundationHarness(pathname, import.meta.env.DEV);

  if (showTestado) return <TestadoDesk onBack={() => setShowTestado(false)} />;
  if (showMesa1) {
    return (
      <div className="mesa1-shell">
        <nav className="mesa1-shell__nav" aria-label="Navegación de Mesa 1">
          <button type="button" className="mesa1-button mesa1-button--quiet" onClick={() => setShowMesa1(false)}>
            {foundationHarness ? 'Volver a Foundation' : 'Volver a Defensor Garante'}
          </button>
        </nav>
        <Mesa1Experience />
      </div>
    );
  }

  if (foundationHarness) return <FoundationHarness onEnterMesa1={() => setShowMesa1(true)} />;

  return (
    <main className="dg-home">
      <div className="dg-home__inner">
        <header className="dg-home__masthead">
          <span className="dg-home__wordmark">SIMULADOR PROFESIONAL</span>
          <h1>Defensor Garante</h1>
          <span className="dg-home__rule" aria-hidden="true" />
          <p className="dg-home__intro">Trabaja expedientes y toma decisiones profesionales en dos espacios de práctica.</p>
        </header>
        <div className="dg-home__entries" aria-label="Espacios de trabajo">
          <section className="dg-home__entry" aria-labelledby="product-entry-mesa1">
            <div>
              <span className="dg-home__entry-label">UNIDAD DE TRANSPARENCIA</span>
              <h2 id="product-entry-mesa1">Mesa 1</h2>
              <p>Revisa una solicitud, organiza el turnado, valora la búsqueda y prepara la salida del expediente.</p>
            </div>
            <button type="button" className="dg-home__button" onClick={() => setShowMesa1(true)}>Entrar a Mesa 1 <span aria-hidden="true">→</span></button>
          </section>
          <section className="dg-home__entry dg-home__entry--testado" aria-labelledby="product-entry-testado">
            <div>
              <span className="dg-home__entry-label">FAMILIARIZACIÓN DOCUMENTAL</span>
              <h2 id="product-entry-testado">Testado · Nómina sintética</h2>
              <p>Intervén campos manualmente y revisa el registro formativo. El ejercicio no ofrece valoración jurídica.</p>
            </div>
            <button type="button" className="dg-home__button" onClick={() => setShowTestado(true)}>Entrar a Testado <span aria-hidden="true">→</span></button>
          </section>
        </div>
      </div>
    </main>
  );
}
