import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import './goldenReception.css';
import './mesa1DeskChassis.css';

const valuationNames = ['identificación', 'aclaración', 'competencia', 'publicación'] as const;
const toolNames = ['Identificar información', 'Valorar aclaración', 'Valorar competencia', 'Revisar publicación'] as const;
const choiceInstructions = [
  'Examina la solicitud; después usa la Hoja de actuación para identificar la información pedida.',
  'Compara la solicitud con la Hoja de actuación y prepara una valoración de aclaración.',
  'Compara la solicitud con la Hoja de actuación y prepara una valoración de competencia.',
  'Compara la solicitud con la Hoja de actuación y prepara una valoración de publicación.',
] as const;

type MobileFocus = 'request' | 'acting-sheet';

export interface ReceptionDecisionSummaryItem {
  readonly label: string;
  readonly values: readonly string[];
}

function valueKey(values: readonly string[]): string {
  return JSON.stringify(values);
}

export function focusAnnotationRange({
  root,
  range,
  onShowRequest,
  win = window,
}: {
  readonly root: HTMLElement | null;
  readonly range: Range;
  readonly onShowRequest: () => void;
  readonly win?: Window;
}): () => void {
  onShowRequest();
  let clearFocusTimer: number | undefined;
  const frameId = win.requestAnimationFrame(() => {
    const article = root?.querySelector<HTMLElement>('.mesa1-task__case');
    if (!article?.contains(range.commonAncestorContainer)) return;
    const node = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer as Element
      : range.commonAncestorContainer.parentElement;
    const target = (node?.closest('p, section') ?? node) as HTMLElement | null | undefined;
    target?.setAttribute('tabindex', '-1');
    target?.setAttribute('data-annotation-focus', 'true');
    target?.focus({ preventScroll: true });
    const selection = win.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    const reduced = typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView?.({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    if (clearFocusTimer !== undefined) win.clearTimeout(clearFocusTimer);
    clearFocusTimer = win.setTimeout(() => {
      target?.removeAttribute('data-annotation-focus');
      target?.removeAttribute('tabindex');
    }, 1600);
  });
  return () => {
    win.cancelAnimationFrame?.(frameId);
    if (clearFocusTimer !== undefined) win.clearTimeout(clearFocusTimer);
  };
}

export function GoldenReceptionDesk({
  documentContent,
  formContent,
  caseLabel = '',
  caseContextLabel,
  caseId,
  summary = [],
  mode = 'PRACTICE',
  submitted = false,
  canRegister = false,
  guidance,
  onRequestGuidance,
  practiceOutcomeCue,
  onReturnToOffice = () => undefined,
}: {
  readonly documentContent: ReactNode;
  readonly formContent: ReactNode;
  readonly caseLabel?: string;
  readonly caseContextLabel?: string;
  readonly caseId?: string;
  readonly summary?: readonly ReceptionDecisionSummaryItem[];
  readonly mode?: 'PRACTICE' | 'EVALUATION';
  readonly submitted?: boolean;
  readonly canRegister?: boolean;
  readonly guidance?: string;
  readonly onRequestGuidance?: () => void;
  readonly practiceOutcomeCue?: string;
  readonly onReturnToOffice?: () => void;
}): React.JSX.Element {
  const root = useRef<HTMLDivElement>(null);
  const requestSection = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement | null>(null);
  const activeWork = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const confirmed = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileFocus, setMobileFocus] = useState<MobileFocus>('request');
  const [notedValues, setNotedValues] = useState<Readonly<Record<number, string>>>({});
  const [lastAnnotatedIndex, setLastAnnotatedIndex] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    form.current = root.current?.querySelector<HTMLFormElement>('.mesa1-task__form') ?? null;
  }, [formContent]);
  useEffect(() => {
    activeWork.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeIndex]);
  useEffect(() => {
    if (confirming && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      dialog.current.focus();
    }
  }, [confirming]);
  useEffect(() => {
    let cancelPending: (() => void) | undefined;
    const locate = (event: Event): void => {
      const range = (event as CustomEvent<{ range?: Range }>).detail?.range;
      if (!range) return;
      cancelPending?.();
      cancelPending = focusAnnotationRange({
        root: root.current,
        range,
        onShowRequest: () => setMobileFocus('request'),
      });
    };
    window.addEventListener('dg:locate-annotation', locate);
    return () => {
      cancelPending?.();
      window.removeEventListener('dg:locate-annotation', locate);
    };
  }, []);

  const rows = useMemo(() => summary.map((item, index) => {
    const key = valueKey(item.values);
    const hasPriorNote = notedValues[index] !== undefined;
    const noted = item.values.length > 0 && notedValues[index] === key;
    const status = submitted
      ? 'Registrada'
      : noted
        ? 'Anotada en el borrador'
        : hasPriorNote && item.values.length > 0
          ? 'Cambios por anotar'
          : item.values.length > 0
            ? 'Selección pendiente'
            : 'Pendiente';
    return { ...item, index, key, noted, status };
  }), [summary, notedValues, submitted]);
  const annotatedCount = rows.filter(({ noted }) => noted).length;
  const allAnnotated = summary.length === 4 && annotatedCount === summary.length && canRegister && !submitted;
  const activeRow = rows[activeIndex];
  const activeHasSelection = Boolean(activeRow?.values.length);
  const activeNeedsAnnotation = Boolean(activeRow && !activeRow.noted && activeRow.values.length);
  const missionText = submitted
    ? 'La actuación quedó registrada. Consulta la hoja en modo de solo lectura.'
    : allAnnotated
      ? 'Las cuatro valoraciones están incorporadas al borrador. Revísalas antes del registro.'
      : activeNeedsAnnotation
        ? `Tu selección de ${activeRow?.label.toLocaleLowerCase()} está en el borrador. Anótala para continuar.`
        : `Paso ${Math.min(activeIndex + 1, 4)} de 4 · ${toolNames[activeIndex] ?? 'Recepción'}. ${choiceInstructions[activeIndex] ?? 'Selecciona el paso pendiente.'}`;

  const focusCurrentChoice = (index: number): void => {
    window.requestAnimationFrame(() => {
      const fieldsets = form.current?.querySelectorAll<HTMLElement>('fieldset');
      const fieldset = fieldsets?.[index];
      const targetChoice = fieldset?.querySelector<HTMLButtonElement>('.mesa1-choice.is-selected:not(:disabled)')
        ?? fieldset?.querySelector<HTMLButtonElement>('.mesa1-choice:not(:disabled)');
      targetChoice?.focus({ preventScroll: true });
    });
  };

  const openSourceDocument = (): void => {
    setMobileFocus('request');
    window.requestAnimationFrame(() => requestSection.current?.focus({ preventScroll: true }));
  };

  const openValuation = (index: number): void => {
    if (submitted) return;
    setActiveIndex(index);
    setMobileFocus('acting-sheet');
    focusCurrentChoice(index);
  };

  const annotateActiveValuation = (): void => {
    if (!activeRow || !activeHasSelection || submitted) return;
    setNotedValues((current) => ({ ...current, [activeIndex]: activeRow.key }));
    setLastAnnotatedIndex(activeIndex);
    const nextIndex = rows.find(({ index, noted }) => index !== activeIndex && !noted)?.index;
    if (nextIndex !== undefined) {
      setActiveIndex(nextIndex);
      setMobileFocus('acting-sheet');
      setAnnouncement(`${activeRow.label} anotada en el borrador. Siguiente: ${rows[nextIndex]?.label}.`);
      focusCurrentChoice(nextIndex);
    } else {
      setAnnouncement('Las cuatro valoraciones están anotadas en el borrador. Ya puedes revisar la actuación.');
      window.requestAnimationFrame(() => reviewButton.current?.focus({ preventScroll: true }));
    }
  };

  const beginReview = (): void => {
    if (!allAnnotated || !form.current) return;
    form.current.requestSubmit();
  };

  const editingFromReview = useRef(false);

  const selectForCorrection = (index: number): void => {
    if (submitted) return;
    editingFromReview.current = true;
    dialog.current?.close();
    openValuation(index);
  };

  const dataState = submitted ? 'registered' : allAnnotated ? 'ready' : 'draft';
  const activeFieldset = activeIndex;
  const resolvedContextLabel = caseContextLabel ?? (mode === 'EVALUATION' ? 'Expediente de evaluación' : 'Expediente de práctica');
  const practiceCanRequestGuidance = mode === 'PRACTICE' && !submitted && Boolean(onRequestGuidance);

  return <div ref={root} className="golden-desk mesa1-task" data-point-id="INBOX" data-active-task={activeIndex} data-mobile-focus={mobileFocus} data-status={dataState} onSubmitCapture={(event) => {
    if (confirmed.current) { confirmed.current = false; return; }
    event.preventDefault();
    event.stopPropagation();
    form.current = event.target as HTMLFormElement;
    if (allAnnotated) setConfirming(true);
  }}>
    <header className="golden-desk__header-strip">
      <div className="golden-desk__file-context">
        <div className="golden-desk__context-left">
          <button type="button" className="golden-desk__return" onClick={onReturnToOffice}>
            <span aria-hidden="true">← </span>Volver a la oficina
          </button>
          <div className="mesa1-task__case-context" data-case-id={caseId}>
            <span>{resolvedContextLabel}</span>
            <strong>{caseLabel}</strong>
          </div>
        </div>
        <div className="golden-desk__header-actions">
          {practiceCanRequestGuidance && (
            <button type="button" className="golden-desk__hint-button" onClick={onRequestGuidance}>
              Solicitar pista
            </button>
          )}
          <div className="golden-desk__brand" aria-hidden="true">
            <span>DG</span>
            <div>DEFENSOR GARANTE<strong>Mesa 1 · Recepción</strong></div>
          </div>
        </div>
      </div>

      <section className="golden-desk__mission" aria-label="Misión de Recepción">
        <div>
          <span className="golden-desk__mission-mark" aria-hidden="true">✦</span>
          <div>
            <strong>{submitted ? 'Actuación registrada' : 'Misión · Recepción'}</strong>
            <p
              aria-live="polite"
              role={submitted && mode === 'PRACTICE' ? 'status' : undefined}
              data-decision-point-id={submitted && mode === 'PRACTICE' ? 'mesa1-request-triage' : undefined}
            >{practiceOutcomeCue ?? missionText}</p>
          </div>
        </div>
        <span className="golden-desk__mission-progress" aria-live="polite">{submitted ? '4 de 4 registradas' : `${annotatedCount} de 4 anotadas`}</span>
      </section>
      {mode === 'PRACTICE' && guidance && <p className="golden-desk__guidance-banner" role="status">{guidance}</p>}
    </header>

    <nav className="golden-desk__focus" aria-label="Cambiar enfoque de la mesa">
      <button type="button" aria-pressed={mobileFocus === 'request'} onClick={() => setMobileFocus('request')}>Solicitud</button>
      <button type="button" aria-pressed={mobileFocus === 'acting-sheet'} onClick={() => setMobileFocus('acting-sheet')}>Hoja de actuación</button>
    </nav>

    <section ref={requestSection} className="golden-desk__request" data-testid="golden-reception-request" aria-label="Solicitud del expediente" tabIndex={-1}>
      <div className="golden-desk__paper-tab">
        <span className="golden-desk__paperclip" aria-hidden="true" />
        <span>DOCUMENTO RECIBIDO</span>
        <strong>Solicitud</strong>
        {mode === 'PRACTICE' && (
          <span className="golden-desk__synthetic-stamp" aria-hidden="true">DOCUMENTO SINTÉTICO DE PRÁCTICA</span>
        )}
      </div>
      <div className="golden-desk__paper ug-paper-sheet">{documentContent}</div>
      {mode === 'PRACTICE' && (
        <div className="golden-desk__request-footer">
          <button
            type="button"
            className="golden-desk__notes-pill"
            onClick={() => {
              const notesSection = requestSection.current?.querySelector('.golden-annotations');
              notesSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <span aria-hidden="true">✎</span>
            <span>Notas personales</span>
          </button>
        </div>
      )}
    </section>

    <section className="golden-desk__acting-sheet" data-testid="golden-reception-acting-sheet" aria-label="Hoja de actuación">
      {submitted && <div className="golden-desk__registered-stamp" aria-label="Actuación registrada. Solo lectura"><span>ACTUACIÓN</span><strong>REGISTRADA</strong><small>Solo lectura</small></div>}
      <header className="golden-desk__clipboard-head">
        <span className="golden-desk__clip" aria-hidden="true"/>
        <div className="golden-desk__clipboard-title">
          <span>HOJA DE ACTUACIÓN</span>
          <strong>{submitted ? 'Registro documental' : 'Borrador de Recepción'}</strong>
        </div>
        <small>{submitted ? 'Las decisiones registradas no se editan aquí.' : 'Incorpora cada valoración antes de revisar.'}</small>
      </header>
      <ol className="golden-desk__tasks" aria-label="Valoraciones de Recepción">
        {rows.map((row) => <li key={row.label} data-latest={lastAnnotatedIndex === row.index} className={row.index === activeIndex ? 'is-active' : ''}>
          <button type="button" disabled={submitted} aria-current={row.index === activeIndex ? 'step' : undefined} aria-label={`${row.label} · ${row.status}`} onClick={() => openValuation(row.index)}>
            <span className="golden-desk__task-number">{row.noted || submitted ? '✓' : row.index + 1}</span>
            <span className="golden-desk__task-copy"><strong>{row.label}</strong><small>{row.status}</small>{row.values.length > 0 && <span className="golden-desk__task-values">{row.values.join(' · ')}</span>}</span>
            <span className="golden-desk__task-action" aria-hidden="true">{submitted ? '▣' : row.noted ? 'Editar' : '›'}</span>
          </button>
        </li>)}
      </ol>

      <section ref={activeWork} className="golden-desk__active-work" aria-label={`Preparar ${activeRow?.label.toLocaleLowerCase() ?? 'valoración'}`}>
        <div className="golden-desk__active-title">
          <div>
            <span>PASO {Math.min(activeIndex + 1, 4)} / 4</span>
            <strong>{activeRow?.label}</strong>
          </div>
          <button type="button" className="golden-desk__source-reference" onClick={openSourceDocument} aria-label="Ver documento fuente: solicitud del expediente">
            <span>DOCUMENTO FUENTE</span><strong>Solicitud del expediente</strong><span className="golden-desk__source-open">Ver solicitud ↗</span>
          </button>
        </div>
        <div className="golden-desk__form-stage" data-active-fieldset={activeFieldset}>{formContent}</div>
      </section>

      <footer className="golden-desk__sheet-footer">
        {!submitted && <>
          <p className="golden-desk__next-hint">
            <strong>Qué sigue:</strong>{' '}
            {allAnnotated
              ? 'Revisa tus 4 valoraciones y confirma el registro.'
              : activeHasSelection
                ? `Pulsa Anotar valoración para guardar ${activeRow?.label.toLocaleLowerCase() ?? 'este paso'}.`
                : `Elige una opción para ${activeRow?.label.toLocaleLowerCase() ?? 'este paso'}.`}
          </p>
          <div className="golden-desk__action-row">
            <button
              type="button"
              className={`golden-desk__annotate${activeHasSelection && (!allAnnotated || activeNeedsAnnotation) ? ' is-primary' : ''}`}
              disabled={!activeHasSelection}
              onClick={annotateActiveValuation}
            >Anotar valoración</button>
            <button
              ref={reviewButton}
              type="button"
              className={`golden-desk__review-button${allAnnotated && !activeNeedsAnnotation ? ' is-primary' : ''}`}
              disabled={!allAnnotated}
              onClick={beginReview}
            >Revisar y registrar<span aria-hidden="true"> →</span></button>
          </div>
          <p className="golden-desk__register-note">Anotar mantiene tus selecciones en este borrador. El expediente cambia solo al confirmar el registro.</p>
        </>}
        {announcement && <p className="golden-desk__announcement" role="status">{announcement}</p>}
      </footer>
    </section>

    {submitted && (
      <div className="mesa1-desk-continue-bar golden-desk__continue-bar" role="region" aria-label="Continuar expediente">
        <div className="mesa1-desk-continue-bar__copy">
          <strong>Recepción registrada en el expediente</strong>
          <span>Siguiente estación disponible: Turnado</span>
        </div>
        <button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>
          Continuar a Turnado <span aria-hidden="true">→</span>
        </button>
      </div>
    )}

    <dialog ref={dialog} className="golden-desk__review-sheet" tabIndex={-1} onCancel={() => setConfirming(false)} onClose={() => { setConfirming(false); const returningToEdit = editingFromReview.current; editingFromReview.current = false; if (!submitted && !returningToEdit) reviewButton.current?.focus(); }} aria-labelledby="golden-confirm-title">
      <div className="golden-desk__review-tab" aria-hidden="true"><span className="golden-desk__review-clip"/><span>DOCUMENTO EN REVISIÓN</span></div>
      <h2 id="golden-confirm-title">Revisar y registrar</h2>
      <p>Comprueba cada valoración y su contenido antes del registro. Esta revisión no califica tus respuestas.</p>
      <section className="golden-desk__summary" aria-label="Resumen de valoraciones">
        <ol>{rows.map(({ label, values, index }) => <li key={label}>
          <div><strong>{label}</strong>{values.length ? <ul>{values.map((value) => <li key={value}>{value}</li>)}</ul> : <p>Pendiente</p>}</div>
          {!submitted && <button type="button" aria-label={`Editar ${valuationNames[index] ?? 'valoración'}`} onClick={() => selectForCorrection(index)}>Editar</button>}
        </li>)}</ol>
      </section>
      <p className="golden-desk__irreversible-note">{mode === 'EVALUATION' ? 'En Evaluación, confirmar es irreversible. La retroalimentación se muestra al finalizar.' : 'Confirma para registrar estas cuatro valoraciones en el expediente.'}</p>
      {!submitted && <div className="golden-desk__dialog-actions">
        <button type="button" onClick={() => dialog.current?.close()}>Seguir revisando</button>
        <button type="button" onClick={() => { confirmed.current = true; dialog.current?.close(); form.current?.requestSubmit(); }}>Confirmar registro</button>
      </div>}
    </dialog>
  </div>;
}
