import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { DecisionSummaryItem } from '../../documents/DecisionReviewDialog';
import { DecisionReviewDialog } from '../../documents/DecisionReviewDialog';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { NOMINA_FULL_PROCESS_PRACTICE_ID } from '../content/caseVariants/nominaFullProcessPractice';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import { stripSyntheticPrefix } from './documentPresentation';
import './receptionEvidenceWorkbench.css';
import './mesa1DeskChassis.css';

export type ReceptionEvidenceId = 'OBJECT' | 'PERIOD' | 'FORMAT';
export type ReceptionWorkbenchLevel = 'FAMILIARIZATION' | 'PRACTICE';
export interface ReceptionEvidenceItem {
  readonly id: ReceptionEvidenceId;
  readonly label: string;
  readonly quote: string;
  readonly sourceDocument: string;
}

export const RECEPTION_PENDING_SOURCES = Object.freeze([
  Object.freeze({ label: 'Área que conserva la documentación', status: 'Pendiente de fuente verificada' }),
  Object.freeze({ label: 'Existencia de versiones públicas', status: 'Pendiente de fuente verificada' }),
]);

const factDefinitions: readonly { readonly id: ReceptionEvidenceId; readonly label: string }[] = [
  { id: 'OBJECT', label: 'Objeto' },
  { id: 'PERIOD', label: 'Periodo' },
  { id: 'FORMAT', label: 'Modalidad' },
];

const familiarizationRequest = 'Solicito una relación de los montos de remuneraciones pagadas durante el periodo del 1 de enero al 31 de marzo de 2025. Prefiero recibirla en formato CSV mediante el portal. Como nota personal, mi carpeta de trabajo es azul.';
export const RECEPTION_EXPERIMENTAL_PRACTICE_REQUEST = 'Al ficticio Municipio de Loma Clara: solicito la relación de los montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos, correspondientes al periodo del 1 de enero al 31 de marzo de 2025. Prefiero recibirla en formato CSV a través de este portal.\n\nComo preferencia de presentación, agradecería que el nombre del archivo incluyera el trimestre. Como preferencia de notificación, pueden enviar el aviso de disponibilidad a mi correo simulado@example.invalid. Estas preferencias no amplían el objeto ni el periodo de la solicitud.';

const familiarizationFactPhrases: Readonly<Record<ReceptionEvidenceId, string>> = {
  OBJECT: 'montos de remuneraciones pagadas',
  PERIOD: 'del 1 de enero al 31 de marzo de 2025',
  FORMAT: 'en formato CSV mediante el portal',
};

function getProgressiveHint(evidence: readonly ReceptionEvidenceItem[]): string {
  if (!evidence.some(item => item.id === 'OBJECT')) return 'Primero, localiza qué documentos solicita. Selecciona el fragmento y vincúlalo a Objeto.';
  if (!evidence.some(item => item.id === 'PERIOD')) return 'Ahora identifica las fechas que delimitan el periodo pedido.';
  if (!evidence.some(item => item.id === 'FORMAT')) return 'Busca cómo y en qué formato solicita recibir la información.';
  return '';
}

function getFamiliarizationFeedback(evidence: readonly ReceptionEvidenceItem[]): readonly { readonly label: string; readonly correct: boolean; readonly phrase: string }[] {
  return factDefinitions.map(({ id, label }) => {
    const quote = evidence.find(item => item.id === id)?.quote ?? '';
    return { label, correct: quote.toLocaleLowerCase().includes(familiarizationFactPhrases[id].toLocaleLowerCase()), phrase: familiarizationFactPhrases[id] };
  });
}

export function ReceptionEvidenceWorkbench({ variant, summary, canRegister, locked, registered, evidence, onEvidenceChange, level, onLevelChange, onReturnToOffice, children }: {
  readonly variant: Mesa1CaseVariant;
  readonly summary: readonly DecisionSummaryItem[];
  readonly canRegister: boolean;
  readonly locked: boolean;
  readonly registered: boolean;
  readonly evidence: readonly ReceptionEvidenceItem[];
  readonly onEvidenceChange: (items: readonly ReceptionEvidenceItem[]) => void;
  readonly level: ReceptionWorkbenchLevel;
  readonly onLevelChange: (level: ReceptionWorkbenchLevel) => void;
  readonly onReturnToOffice: () => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const sourceInput = useRef<HTMLDivElement>(null);
  const confirmSubmission = useRef(false);
  const editing = useRef(false);
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [mobileFocus, setMobileFocus] = useState<'document' | 'file'>('document');
  const [targetField, setTargetField] = useState<ReceptionEvidenceId>('OBJECT');
  const [selectedText, setSelectedText] = useState('');
  const [selectionPopoverPos, setSelectionPopoverPos] = useState<{ readonly top: number; readonly left: number } | null>(null);
  const rawPracticeRequest = variant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID ? variant.caseDefinition.narrative : RECEPTION_EXPERIMENTAL_PRACTICE_REQUEST;
  const practiceRequest = stripSyntheticPrefix(rawPracticeRequest);
  const sourceText = level === 'FAMILIARIZATION' ? familiarizationRequest : practiceRequest;
  const sourceDocument = level === 'FAMILIARIZATION' ? 'Solicitud ficticia · Familiarización' : 'Solicitud ficticia · Práctica';
  const editNames = summary.map(item => item.label.toLowerCase());
  const nextField = factDefinitions.find(item => !evidence.some(entry => entry.id === item.id));
  const nextAction = registered
    ? 'Actuación incorporada al expediente. Vuelve a la oficina para continuar.'
    : decisionOpen
      ? 'Prepara tus valoraciones y revisa la actuación antes de registrarla.'
      : evidence.length === factDefinitions.length
        ? 'Abre Preparar decisión para revisar la evidencia junto con tus valoraciones.'
        : selectedText
          ? `Asigna el fragmento seleccionado a ${factDefinitions.find(item => item.id === targetField)?.label ?? 'Objeto'}.`
          : `Examina la solicitud y localiza el ${nextField?.label ?? 'Objeto'}.`;

  const restoreSourceDocument = (input: HTMLDivElement): void => {
    const currentText = Array.from(input.children).map(child => child.textContent ?? '').join('\n\n');
    if (currentText === sourceText) return;
    input.replaceChildren(...sourceText.split('\n\n').map(text => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      return paragraph;
    }));
    setSelectedText('');
  };

  const updateSelection = (): void => {
    const input = sourceInput.current;
    const selection = window.getSelection();
    const anchor = selection?.anchorNode;
    const selected = input && anchor && input.contains(anchor) ? selection?.toString().trim() ?? '' : '';
    setSelectedText(current => current === selected ? current : selected);
    if (!selected || !selection?.rangeCount || !paperRef.current) {
      setSelectionPopoverPos(null);
      return;
    }
    const rangeRect = selection.getRangeAt(0).getBoundingClientRect();
    const paperRect = paperRef.current.getBoundingClientRect();
    if (rangeRect.width <= 0 && rangeRect.height <= 0) {
      setSelectionPopoverPos(null);
      return;
    }
    const top = Math.max(12, rangeRect.top - paperRect.top - 48);
    const maxLeft = Math.max(12, paperRect.width - 280);
    const left = Math.min(maxLeft, Math.max(12, rangeRect.left - paperRect.left));
    setSelectionPopoverPos({ top, left });
  };

  useEffect(() => {
    const syncNativeSelection = (): void => {
      const input = sourceInput.current;
      const selection = document.getSelection();
      const anchor = selection?.anchorNode;
      if (input && anchor && input.contains(anchor)) updateSelection();
      else if (selection?.toString().trim()) setSelectedText('');
    };
    document.addEventListener('selectionchange', syncNativeSelection);
    return () => document.removeEventListener('selectionchange', syncNativeSelection);
  }, []);

  const changeLevel = (nextLevel: ReceptionWorkbenchLevel): void => {
    if (registered || locked || nextLevel === level) return;
    onLevelChange(nextLevel);
    setSelectedText('');
    setDecisionOpen(false);
    onEvidenceChange([]);
  };

  const linkSelectionToField = (fieldId: ReceptionEvidenceId): void => {
    if (!selectedText || locked || registered) return;
    const definition = factDefinitions.find(item => item.id === fieldId);
    if (!definition) return;
    const next = [...evidence.filter(item => item.id !== fieldId), {
      ...definition,
      quote: selectedText,
      sourceDocument,
    }].sort((a, b) => factDefinitions.findIndex(item => item.id === a.id) - factDefinitions.findIndex(item => item.id === b.id));
    setTargetField(fieldId);
    onEvidenceChange(next);
    setSelectedText('');
    setSelectionPopoverPos(null);
    setDecisionOpen(false);
    root.current?.querySelector<HTMLDivElement>('.reception-workbench__source-text')?.focus();
    window.getSelection()?.removeAllRanges();
  };

  const linkSelection = (): void => {
    linkSelectionToField(targetField);
  };

  const submit = (event: FormEvent<HTMLElement>): void => {
    if (confirmSubmission.current) { confirmSubmission.current = false; return; }
    event.preventDefault();
    event.stopPropagation();
    if (!canRegister || evidence.length !== factDefinitions.length || locked) return;
    dialog.current?.showModal();
    dialog.current?.focus();
  };

  return <section ref={root} className={`reception-workbench mesa1-task${registered ? ' is-registered' : ''}`} data-testid="reception-evidence-workbench" aria-label="Mesa de análisis documental" onSubmitCapture={submit}>
    <header className="reception-workbench__header">
      <button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}><span aria-hidden="true">← </span>Volver a la oficina</button>
      <div className="reception-workbench__title">
        <h1>Recepción documental</h1>
        <p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>Expediente de práctica <strong>{variant.caseDefinition.title}</strong></p>
      </div>
      <div className="reception-workbench__header-right">
        <nav className="reception-workbench__levels" aria-label="Nivel de análisis">
          <span className="sr-only">Nivel</span>
          <button type="button" aria-pressed={level === 'FAMILIARIZATION'} disabled={registered || locked} onClick={() => changeLevel('FAMILIARIZATION')}>Familiarización</button>
          <button type="button" aria-pressed={level === 'PRACTICE'} disabled={registered || locked} onClick={() => changeLevel('PRACTICE')}>Práctica</button>
        </nav>
        <div className="reception-workbench__brand" aria-hidden="true">
          <span className="reception-workbench__brand-medal">DG</span>
          <div className="reception-workbench__brand-copy">
            <span>DEFENSOR GARANTE</span>
            <strong>Mesa 1 · Misión 2</strong>
          </div>
        </div>
      </div>
    </header>

    <section className="reception-workbench__desk-surface" data-testid="reception-desk-surface" aria-label="Escritorio documental de Recepción">
      <aside className="reception-workbench__mission" role="region" aria-label="Misión de Recepción">
        <div className="reception-workbench__mission-top">
          <div className="reception-workbench__mission-copy">
            <span aria-hidden="true" className="reception-workbench__mission-icon">✦</span>
            <div className="reception-workbench__mission-text">
              <strong>{registered ? 'Actuación registrada' : 'Misión · Recepción'}</strong>
              <p className="reception-workbench__mission-summary">
                <span className="sr-only">Qué debes hacer: </span>
                Identifica Objeto, Periodo y Modalidad y vincúlalos a la ficha.
                <span className="sr-only"> Por qué importa: La ficha guarda tus citas antes de turnar el expediente.</span>
                {' '}
                <span className="reception-workbench__mission-next" data-testid="reception-next-action" aria-live="polite">{nextAction}</span>
              </p>
            </div>
          </div>
          <div className="reception-workbench__mission-counter-wrap">
            <span className="reception-workbench__mission-progress-label" data-testid="reception-progress-label">{evidence.length} de 3 fragmentos vinculados · {registered ? 'actuación registrada' : evidence.length === factDefinitions.length ? 'lista para preparar' : `${3 - evidence.length} por identificar`}</span>
            <span className="reception-workbench__mission-count" title="Fragmentos vinculados">{evidence.length}/{factDefinitions.length}</span>
          </div>
        </div>
        <ol className="reception-workbench__mission-progress" aria-label="Progreso de identificación" data-testid="reception-evidence-progress" aria-live="polite">
          {factDefinitions.map(item => {
            const collected = evidence.some(entry => entry.id === item.id);
            return <li key={item.id} data-state={registered ? 'registered' : collected ? 'filed' : nextField?.id === item.id ? 'current' : 'pending'}><span aria-hidden="true">{registered || collected ? '✓' : factDefinitions.findIndex(field => field.id === item.id) + 1}</span>{item.label}</li>;
          })}
          <li data-state={registered ? 'registered' : evidence.length === factDefinitions.length && decisionOpen ? 'current' : evidence.length === factDefinitions.length ? 'ready' : 'pending'}><span aria-hidden="true">{registered ? '✓' : '4'}</span>Actuación</li>
        </ol>
      </aside>

    <nav className="reception-workbench__mobile-focus" role="group" aria-label="Enfocar mesa de Recepción">
      <button type="button" aria-controls="reception-request-document" aria-pressed={mobileFocus === 'document'} onClick={() => setMobileFocus('document')}>Solicitud</button>
      <button type="button" aria-controls="reception-analysis-folder" aria-pressed={mobileFocus === 'file'} onClick={() => setMobileFocus('file')}>Ficha</button>
    </nav>

    <div className="reception-workbench__layout" data-mobile-focus={mobileFocus}>
      <div className="reception-workbench__paper-column">
        <section ref={paperRef} className="reception-workbench__paper ug-paper-sheet" aria-label="Solicitud recibida" data-focus-panel="document" data-testid="reception-request-document">
        <span className="ug-paper-sheet__clip" aria-hidden="true" />
        <div className="reception-workbench__paper-meta"><span>SOLICITUD · SIMULACIÓN</span><span className="ug-paper-sheet__seal">MATERIAL FICTICIO DE PRÁCTICA</span></div>
        {!registered && !decisionOpen && selectedText && (
          <div
            className="reception-workbench__selection-popover"
            role="toolbar"
            aria-label="Asignar fragmento seleccionado"
            style={selectionPopoverPos ? { top: `${selectionPopoverPos.top}px`, left: `${selectionPopoverPos.left}px` } : undefined}
            onMouseDown={event => event.preventDefault()}
          >
            <span>Asignar a:</span>
            {factDefinitions.map(item => (
              <button
                key={item.id}
                type="button"
                className="reception-workbench__popover-btn"
                disabled={locked}
                onClick={() => linkSelectionToField(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
        <h2>{level === 'FAMILIARIZATION' ? 'Solicitud breve' : 'Solicitud recibida'}</h2>
        <div
          ref={sourceInput}
          id="reception-source-input"
          className="reception-workbench__paper-copy reception-workbench__source-text"
          role="textbox"
          aria-label="Texto completo de la solicitud"
          aria-readonly="true"
          aria-multiline="true"
          tabIndex={0}
          contentEditable
          suppressContentEditableWarning
          onBeforeInput={event => event.preventDefault()}
          onPaste={event => event.preventDefault()}
          onCut={event => event.preventDefault()}
          onDrop={event => event.preventDefault()}
          onCompositionStart={event => event.preventDefault()}
          onInput={event => restoreSourceDocument(event.currentTarget)}
          onKeyDown={event => {
            const key = event.key.toLowerCase();
            const textEntry = !event.ctrlKey && !event.metaKey && !event.altKey && (event.key.length === 1 || event.key === 'Backspace' || event.key === 'Delete' || event.key === 'Enter');
            const editingShortcut = (event.ctrlKey || event.metaKey) && ['x', 'v', 'z', 'y'].includes(key);
            if (textEntry || editingShortcut) event.preventDefault();
          }}
          onKeyUp={updateSelection}
          onMouseUp={updateSelection}
          onTouchEnd={updateSelection}
        >
          {sourceText.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
        <footer>Simulación · todos los datos y nombres son ficticios</footer>
        </section>
      </div>

      <aside className={`reception-workbench__dossier${registered ? ' is-registered' : ''}${decisionOpen && !registered ? ' is-valuing' : ''}`} aria-label="Expediente" data-focus-panel="file" data-testid="reception-analysis-folder">
        <div className="reception-workbench__dossier-heading"><div><span>EXPEDIENTE</span><h2>{registered ? 'Actuación de Recepción' : decisionOpen ? 'Valoración documental' : 'Ficha de análisis'}</h2></div><span className="reception-workbench__stamp">{registered ? 'REGISTRADA' : 'BORRADOR'}</span></div>
        {!registered && !decisionOpen && <>
          <p className="reception-workbench__dossier-label" id="reception-evidence-label">Ficha de análisis del expediente</p>
          <ol className="reception-workbench__evidence-list" aria-labelledby="reception-evidence-label">
            {factDefinitions.map(item => {
              const collected = evidence.find(entry => entry.id === item.id);
              return <li key={item.id} data-collected={Boolean(collected)}>
                <strong>
                  {item.label}
                  {item.id === 'OBJECT' && <HelpTooltip {...UG_HELP_GLOSSARY.OBJETO} />}
                  {item.id === 'FORMAT' && <HelpTooltip {...UG_HELP_GLOSSARY.MODALIDAD} />}
                </strong>
                {collected ? <><blockquote>{collected.quote}</blockquote><small>Procedencia: {collected.sourceDocument}</small>{<button type="button" className="reception-workbench__correct" onClick={() => { setTargetField(item.id); root.current?.querySelector<HTMLDivElement>('.reception-workbench__source-text')?.focus(); }}>Rectificar {item.label}</button>}</> : <span className="reception-workbench__empty">Fragmento pendiente de identificar</span>}
              </li>;
            })}
          </ol>

          <section className="reception-workbench__selection-tool" aria-label="Herramienta de selección contextual">
            <div className="reception-workbench__selection-tool-head">
              <h3>Vincular un fragmento</h3>
              <span className="reception-workbench__selection-hint">O selecciona texto en la hoja</span>
            </div>
            <span id="reception-selected-fragment-label" className="sr-only">Fragmento seleccionado</span>
            <blockquote className="reception-workbench__selected-fragment" aria-labelledby="reception-selected-fragment-label" data-testid="selected-fragment">{selectedText || 'Selecciona texto en la solicitud'}</blockquote>
            <div className="reception-workbench__selection-controls">
              <label htmlFor="reception-target-field" className="sr-only">Campo de ficha</label>
              <select id="reception-target-field" aria-label="Campo de ficha" value={targetField} onChange={event => setTargetField(event.currentTarget.value as ReceptionEvidenceId)}>
                {factDefinitions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <button type="button" className="desk-button desk-button--gold" disabled={!selectedText || locked} onClick={linkSelection}>Vincular fragmento a la ficha</button>
            </div>
          </section>

          {level === 'FAMILIARIZATION' && evidence.length < factDefinitions.length && <p className="reception-workbench__tutorial-hint" role="status" aria-label="Ayuda progresiva">{getProgressiveHint(evidence)}</p>}
          {level === 'FAMILIARIZATION' && evidence.length === factDefinitions.length && <section className="reception-workbench__feedback" role="region" aria-label="Retroalimentación final del ejercicio">
            <h3>Repaso del ejercicio</h3>
            <ul>{getFamiliarizationFeedback(evidence).map(item => <li key={item.label}><strong>{item.label}:</strong> {item.correct ? 'Tu fragmento recoge la información correspondiente.' : <>Compara tu cita con «{item.phrase}».</>}</li>)}</ul>
            <p>Este repaso usa solo la solicitud ficticia; no es una valoración jurídica.</p>
          </section>}

          <section className="reception-workbench__unknowns" aria-label="Datos pendientes de fuente">
            <details className="reception-workbench__unknowns-details">
              <summary>
                <span><strong>Pendiente de investigar ({RECEPTION_PENDING_SOURCES.length}):</strong> Pendiente de fuente verificada</span>
                <span aria-hidden="true">▾</span>
              </summary>
              <div className="reception-workbench__unknowns-body">
                {RECEPTION_PENDING_SOURCES.map(item => <p key={item.label}><strong>{item.label}</strong><span>{item.status}</span></p>)}
                <small>La solicitud por sí sola no confirma estos datos.</small>
              </div>
            </details>
          </section>

          <button type="button" className="desk-button desk-button--gold reception-workbench__prepare" disabled={evidence.length !== factDefinitions.length || locked} onClick={() => setDecisionOpen(true)}>Preparar decisión</button>
        </>}

        {!registered && decisionOpen && <section className="reception-workbench__decision" aria-label="Herramienta de valoración">
          <div className="reception-workbench__decision-heading"><h3>Herramienta de valoración</h3><button type="button" className="desk-button desk-button--quiet" onClick={() => setDecisionOpen(false)}>← Volver a fragmentos</button></div>
          <p>La decisión es tuya. La ficha muestra las citas identificadas; aún no se han verificado fuentes externas.</p>
          <section className="reception-workbench__decision-evidence" aria-label="Evidencia que respalda esta actuación">
            <h4>Información identificada</h4>
            <div className="reception-workbench__decision-evidence-grid">
              {evidence.map(item => <p key={item.id}><strong>{item.label}</strong><q>{item.quote}</q><small>{item.sourceDocument}</small></p>)}
            </div>
          </section>
          {children}
        </section>}

        {registered && <section className="reception-workbench__record" aria-label="Actuación de Recepción registrada">
          <h3>Ficha incorporada al expediente</h3>
          <ol>{evidence.map(item => <li key={item.id}><strong>{item.label}</strong><blockquote>{item.quote}</blockquote><small>Procedencia: {item.sourceDocument}</small></li>)}</ol>
          <h3>Decisión de Práctica · selección de la persona</h3>
          <ul>{summary.map(item => <li key={item.label}><strong>{item.label}</strong>{item.values.length ? `: ${item.values.join(', ')}` : ': pendiente'}</li>)}</ul>
          <section className="reception-workbench__record-pending" aria-label="Fuentes pendientes en la actuación">
            <h4>Fuentes pendientes · sin verificar</h4>
            <p><strong>Área que conserva la documentación:</strong> Pendiente de fuente verificada</p>
            <p><strong>Existencia de versiones públicas:</strong> Pendiente de fuente verificada</p>
          </section>
          <p>La ficha registra la información identificada; las consultas de fuente siguen pendientes. La decisión refleja las opciones elegidas por la persona.</p>
        </section>}
      </aside>
    </div>
    </section>

    {registered && (
      <div className="mesa1-desk-continue-bar" role="region" aria-label="Continuar expediente">
        <div className="mesa1-desk-continue-bar__copy">
          <strong>Recepción registrada en el expediente</strong>
          <span>Siguiente estación disponible: Turnado</span>
        </div>
        <button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>
          Continuar a Turnado <span aria-hidden="true">→</span>
        </button>
      </div>
    )}

    <DecisionReviewDialog
      dialogRef={dialog}
      summary={summary}
      editNames={editNames}
      introduction="Comprueba las valoraciones que elegiste y las citas que acompañan la actuación. Puedes volver a editar antes de confirmar."
      notice="Al confirmar, las decisiones elegidas quedarán registradas y la actuación pasará a solo lectura. Las citas y su procedencia acompañan el expediente, pero no agregan decisiones ni una validación jurídica."
      onEdit={() => { editing.current = true; dialog.current?.close(); setDecisionOpen(true); }}
      onClose={() => { if (!editing.current) root.current?.querySelector<HTMLButtonElement>('.reception-workbench__decision button[type="submit"], .reception-workbench__prepare')?.focus(); editing.current = false; }}
      onConfirm={() => { if (!locked && canRegister && evidence.length === factDefinitions.length) { confirmSubmission.current = true; dialog.current?.close(); root.current?.querySelector('form')?.requestSubmit(); } }}
    >
      <section className="reception-workbench__review-evidence" aria-label="Referencias documentales de Recepción">
        <header><div><span>FICHA · BORRADOR A REVISIÓN</span><h3>Citas que acompañan la actuación</h3></div><span aria-hidden="true">▣</span></header>
        <ol>{evidence.map(item => <li key={item.id}><strong>{item.label}</strong><blockquote>{item.quote}</blockquote><small>Procedencia: {item.sourceDocument}</small></li>)}</ol>
      </section>
    </DecisionReviewDialog>
  </section>;
}
