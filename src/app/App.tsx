import { useState } from 'react';
import { createFoundationGoldenCase } from '../cases/fixtures/foundation-golden-case';
import { createSessionId } from '../domain/identifiers';
import { createSession, transitionSession, type Session } from '../domain/session';
import { createBrowserSessionStore } from '../persistence/browser-session-store';
import { createSessionEnvelope } from '../persistence/session-schema';

const fixture = createFoundationGoldenCase();
const storageKey = 'defensor-garante:foundation-shell-session-id';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState('Fixture lista para iniciar.');
  const [selectedValue, setSelectedValue] = useState('ALLOW');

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
      setMessage(`Decisión presentada: ${selectedValue}. Quedó bloqueada.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible presentar la decisión.');
    }
  };

  const saveAndRestore = async (): Promise<void> => {
    try {
      const store = createBrowserSessionStore();
      if (session) {
        await store.save(createSessionEnvelope(session));
        globalThis.localStorage.setItem(storageKey, session.sessionId);
      }
      const sessionId = globalThis.localStorage.getItem(storageKey);
      if (!sessionId) {
        setMessage('Inicia la evaluación antes de guardar y restaurar.');
        return;
      }
      const restored = await store.load(createSessionId(sessionId));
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
      <h1>Defensor Garante</h1>
      <section aria-labelledby="fixture-title">
        <h2 id="fixture-title">{fixture.caseDefinition.title}</h2>
        <p>{fixture.caseDefinition.narrative}</p>
        <p>Estado: {state}</p>
        <p role="status">{message}</p>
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
