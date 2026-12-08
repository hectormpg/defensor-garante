import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { DecisionReviewDialog } from '../../documents/DecisionReviewDialog';
import type { Mesa1Mode } from '../foundationAdapter';
import './outputDocumentDesk.css';
import './mesa1DeskChassis.css';

export function OutputDocumentDesk({ mode, title, submitted, outcomeLabel, onReturnToOffice, children }: {
  readonly mode: Mesa1Mode;
  readonly title: string;
  readonly submitted: boolean;
  readonly outcomeLabel?: string;
  readonly onReturnToOffice: () => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmed = useRef(false);
  const editing = useRef(false);
  const [mobilePanel, setMobilePanel] = useState<'DOCUMENT' | 'DECISION'>('DOCUMENT');
  const submit = (event: FormEvent<HTMLElement>): void => {
    if (confirmed.current) { confirmed.current = false; return; }
    event.preventDefault();
    event.stopPropagation();
    if (!submitted) dialog.current?.showModal();
  };
  return <section ref={root} className="output-desk" data-testid="output-document-desk" data-state={submitted ? 'registered' : 'draft'} aria-label="Preparar la salida del expediente" onSubmitCapture={submit}>
    <header className="output-desk__header"><div className="output-desk__brand"><span aria-hidden="true">DG</span><div>DEFENSOR GARANTE<strong>Mesa 1 · Salida</strong></div></div><div className="output-desk__title"><h1>Preparación de salida</h1><p className="mesa1-task__case-context">{mode === 'EVALUATION' ? 'Expediente de evaluación' : 'Expediente de práctica'} <strong>{title}</strong></p></div><button type="button" className="output-desk__back" onClick={onReturnToOffice}><span aria-hidden="true">← </span>Volver a la oficina</button></header>
    <p className="output-desk__instruction">Revisa las actuaciones previas, elige una decisión de salida y regístrala.</p>
    <nav className="output-desk__focus" aria-label="Enfoque de trabajo">
      <button type="button" aria-pressed={mobilePanel === 'DOCUMENT'} onClick={() => setMobilePanel('DOCUMENT')}>Expediente</button>
      <button type="button" aria-pressed={mobilePanel === 'DECISION'} onClick={() => setMobilePanel('DECISION')}>Hoja de actuación</button>
    </nav>
    <div className="output-desk__workbench">
      <div className="output-desk__document-col">
        <article className={`output-desk__document ug-paper-sheet${mobilePanel === 'DOCUMENT' ? ' is-mobile-active' : ''}`} aria-label="Expediente para preparar salida"><div className="output-desk__paperclip ug-paper-sheet__clip" aria-hidden="true" /><span>EXPEDIENTE · MESA 1</span><h2>{title}</h2><p>Hoja de preparación de salida</p><div className="output-desk__rule" /><p className="output-desk__note">Este documento representa la actuación que estás preparando con las opciones disponibles en este expediente.</p><div className="output-desk__option"><strong>{submitted ? 'Decisión registrada' : 'Decisión en preparación'}</strong><p>{outcomeLabel ?? 'Selecciona una decisión en la hoja de actuación.'}</p></div><footer>Este registro conserva la decisión del expediente; no representa un envío o notificación.</footer></article>
      </div>
      <aside className={`output-desk__tray${mobilePanel === 'DECISION' ? ' is-mobile-active' : ''}`} aria-label="Hoja de preparación de salida"><div className="output-desk__tray-heading"><span>ACTUACIÓN</span><b>{submitted ? 'REGISTRADA' : 'BORRADOR'}</b></div><h2>Hoja de preparación de salida</h2><p>{submitted ? 'Decisión registrada · solo lectura' : 'Elige entre las opciones disponibles para este expediente.'}</p>{children}{submitted && <div className="output-desk__stamp" aria-label="Decisión registrada"><span>ACTUACIÓN</span><strong>REGISTRADA</strong><small>Solo lectura</small></div>}</aside>
    </div>
    {submitted && (
      <div className="mesa1-desk-continue-bar" role="region" aria-label="Continuar expediente">
        <div className="mesa1-desk-continue-bar__copy">
          <strong>Salida registrada en el expediente</strong>
          <span>La actuación quedó asentada en modo de solo lectura.</span>
        </div>
        <button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>
          Continuar en la oficina <span aria-hidden="true">→</span>
        </button>
      </div>
    )}
    <DecisionReviewDialog dialogRef={dialog} titleId="output-confirm-title" introduction="Revisa la decisión que quedará registrada en el expediente." notice={mode === 'EVALUATION' ? 'En Evaluación, el registro es irreversible. La retroalimentación aparece al finalizar.' : 'Se registra la decisión del expediente; no se realiza un envío o notificación.'} summary={outcomeLabel ? [{ label: 'Decisión preparada', values: [outcomeLabel] }] : []} editNames={['decisión']} onEdit={() => { editing.current = true; dialog.current?.close(); root.current?.querySelector<HTMLElement>('form button:not(:disabled)')?.focus(); }} onClose={() => { if (!editing.current) root.current?.querySelector<HTMLElement>('form button[type=submit]')?.focus(); editing.current = false; }} onConfirm={() => { confirmed.current = true; dialog.current?.close(); root.current?.querySelector<HTMLFormElement>('form')?.requestSubmit(); }} />
  </section>;
}
