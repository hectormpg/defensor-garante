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

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState('Fixture lista para iniciar.');
  const [selectedValue, setSelectedValue] = useState('ALLOW');
  const [result, setResult] = useState<number | null>(null);
  const [showMesa1, setShowMesa1] = useState(false);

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
        if (stored.session.attempts.at(-1)?.state === 'LOCKED') {
          const evaluated = evaluateSession({
            snapshot: stored.snapshot,
            session: transitionSession(transitionSession(stored.session, 'VIEW_RESULTS'), 'COMPLETE'),
            decisions: stored.decisions,
            bundle: stored.bundle,
            completedAt: '2026-10-22T12:03:00.000Z',
          });
          if (!cancelled) setResult(evaluated?.globalScore ?? null);
        }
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
      const record = createEvaluationRecord({
        session: next,
        snapshot: fixture.snapshot,
        bundle: fixture.bundle,
        decisions: [selectedDecision],
        auditTrail,
        submittedAt: '2026-10-22T12:03:00.000Z',
      });
      const evaluated = evaluateSession({
        snapshot: fixture.snapshot,
        session: transitionSession(transitionSession(next, 'VIEW_RESULTS'), 'COMPLETE'),
        decisions: [selectedDecision],
        bundle: fixture.bundle,
        completedAt: '2026-10-22T12:03:00.000Z',
      });
      setResult(evaluated?.globalScore ?? null);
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

  if (showMesa1) {
    return (
      <div className="mesa1-shell">
        <nav className="mesa1-shell__nav" aria-label="Navegación de Mesa 1">
          <button type="button" className="mesa1-button mesa1-button--quiet" onClick={() => setShowMesa1(false)}>Volver a Foundation</button>
        </nav>
        <Mesa1Experience />
      </div>
    );
  }

  return (
    <main>
      <h1>Defensor Garante</h1>
      <button type="button" onClick={() => setShowMesa1(true)}>Abrir Mesa 1</button>
      <section aria-labelledby="fixture-title">
        <h2 id="fixture-title">{fixture.caseDefinition.title}</h2>
        <p>{fixture.caseDefinition.narrative}</p>
        <p>Estado: {state}</p>
        <p role="status">{message}</p>
        {result !== null && <p>Resultado: {result}</p>}
        <button type="button" onClick={start} disabled={state !== 'NOT_STARTED'}>
          Iniciar evaluación
        </button>
        <label>
          Decisión artificial
          <select
            aria-label="Decisión artificial"
            value={selectedValue}
            onChange={(event) => setSelectedValue(event.currentTarget.value)}
            disabled={state !== 'ACTIVE'}
          >
            <option value="ALLOW">Permitir acceso</option>
            <option value="DENY">Negar acceso</option>
          </select>
        </label>
        <button type="button" onClick={submit} disabled={state !== 'ACTIVE'}>
          Presentar decisión
        </button>
        <button type="button" onClick={() => void saveAndRestore()}>
          Guardar y restaurar
        </button>
      </section>
    </main>
  );
}
