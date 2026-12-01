import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { DocumentViewport, DocumentViewControls, useDocumentViewport } from '../../documents/DocumentViewport';
import { DocumentAnnotations, type DocumentAnnotation } from '../../documents/DocumentAnnotations';
import { DecisionReviewDialog, type DecisionSummaryItem } from '../../documents/DecisionReviewDialog';
import { CaseFacts } from './CaseFacts';
import './receptionDocumentDesk.css';
import { ReceptionEvidenceWorkbench, type ReceptionEvidenceItem, type ReceptionWorkbenchLevel } from './ReceptionEvidenceWorkbench';

const tools = ['Identificar información', 'Valorar aclaración', 'Valorar competencia', 'Revisar publicación'];

export function ReceptionDocumentDesk({ variant, summary, canRegister, locked, registered = false, introductoryCue, experimentalWorkbench, receptionEvidence, onReceptionEvidenceChange, receptionWorkbenchLevel, onReceptionWorkbenchLevelChange, annotations, onAnnotationsChange, onReturnToOffice, children, ...props }: {
  readonly registered?: boolean;
  readonly introductoryCue?: 'FIRST_MISSION' | 'REGISTERED_NEXT';
  readonly experimentalWorkbench?: boolean;
  readonly receptionEvidence?: readonly ReceptionEvidenceItem[];
  readonly onReceptionEvidenceChange?: (items: readonly ReceptionEvidenceItem[]) => void;
  readonly receptionWorkbenchLevel?: ReceptionWorkbenchLevel;
  readonly onReceptionWorkbenchLevelChange?: (level: ReceptionWorkbenchLevel) => void;
  readonly variant: Mesa1CaseVariant;
  readonly summary: readonly DecisionSummaryItem[];
  readonly canRegister: boolean;
  readonly locked: boolean;
  readonly annotations: readonly DocumentAnnotation[];
  readonly onAnnotationsChange: (annotations: readonly DocumentAnnotation[]) => void;
  readonly onReturnToOffice: () => void;
  readonly activeValuationIndex?: number | null;
  readonly nextValuationIndex?: number | null;
  readonly committedValuations?: ReadonlySet<number>;
  readonly onBeginValuation?: (index: number) => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  const view = useDocumentViewport();
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const notes = useRef<HTMLDivElement>(null);
  const confirmed = useRef(false);
  const editing = useRef(false);
  const progressive = introductoryCue === 'FIRST_MISSION';
  const experimental = experimentalWorkbench === true;
  const [selectedPassage, setSelectedPassage] = useState('');
  const [valuationSources, setValuationSources] = useState<Readonly<Record<number, string>>>({});
  useEffect(() => {
    const updateSelection = (): void => {
      const selection = window.getSelection();
      const anchor = selection?.anchorNode;
      const text = selection?.toString().trim() ?? '';
      setSelectedPassage(anchor && view.documentRef.current?.contains(anchor) ? text : '');
    };
    document.addEventListener('selectionchange', updateSelection);
    return () => document.removeEventListener('selectionchange', updateSelection);
  }, [view.documentRef]);
  const beginValuation = (index: number, passage = selectedPassage): void => {
    const quote = passage.trim();
    if (!quote || !props.onBeginValuation) return;
    setValuationSources((current) => ({ ...current, [index]: quote }));
    props.onBeginValuation(index);
  };
  useEffect(() => {
    if (registered) {
      const heading = root.current?.querySelector<HTMLElement>('.reception-desk__receipt h2');
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    }
  }, [registered]);
  const answered = summary.filter(item => item.values.length > 0).length;
  const editNames = summary.map(item => item.label.toLowerCase());
  const committed = props.committedValuations ?? new Set<number>();
  const edit = (index: number): void => {
    if (registered) { root.current?.querySelectorAll<HTMLElement>('.reception-desk__record-item')[index]?.focus(); root.current?.querySelectorAll<HTMLElement>('.reception-desk__record-item')[index]?.scrollIntoView({ block: 'center' }); return; }
    if (progressive) { editing.current = true; dialog.current?.close(); beginValuation(index, selectedPassage || valuationSources[index] || ''); return; }
    editing.current = true;
    dialog.current?.close();
    const group = root.current?.querySelectorAll<HTMLElement>('.mesa1-task__choices')[index];
    const target = group?.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ?? group?.querySelector<HTMLButtonElement>('button');
    target?.focus({ preventScroll: true });
    group?.scrollIntoView({ block: 'center' });
  };
  const selectPassage = (button: HTMLButtonElement): void => {
    const passage = button.previousElementSibling;
    if (!passage) return;
    const range = document.createRange(); range.selectNodeContents(passage);
    const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
  };
  if (experimental) return <ReceptionEvidenceWorkbench variant={variant} summary={summary} canRegister={canRegister} locked={locked} registered={registered} evidence={receptionEvidence ?? []} onEvidenceChange={onReceptionEvidenceChange ?? (() => undefined)} level={receptionWorkbenchLevel ?? 'FAMILIARIZATION'} onLevelChange={onReceptionWorkbenchLevelChange ?? (() => undefined)} onReturnToOffice={onReturnToOffice}>{children}</ReceptionEvidenceWorkbench>;
  const locate = (range: Range): void => {
    const element = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer as HTMLElement : range.startContainer.parentElement;
    const passage = element?.closest<HTMLElement>('p') ?? element;
    if (!passage) return;
    passage.tabIndex = -1;
    passage.focus({ preventScroll: true });
    passage.scrollIntoView({ block: 'center' });
    const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
  };
  return <section ref={root} className={`reception-desk mesa1-task${progressive ? ' reception-desk--progressive' : ''}`} data-testid="reception-document-desk" data-point-id="INBOX" aria-label="Comprender la solicitud" onSubmitCapture={event => {
    if (confirmed.current) { confirmed.current = false; return; }
    event.preventDefault(); event.stopPropagation();
    if (!canRegister || locked) return;
    dialog.current?.showModal(); dialog.current?.focus();
  }}>
    <header className="reception-desk__header">
      <div className="reception-desk__brand"><span aria-hidden="true">DG</span><div>DEFENSOR GARANTE<strong>Comprender la solicitud</strong></div></div>
      <div><h1>Recepción documental</h1><p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>Expediente de práctica <strong>{variant.caseDefinition.title}</strong></p></div>
      <button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}>Volver a la oficina</button>
    </header>
    <nav className="reception-desk__tools" aria-label="Herramientas de recepción documental">
      <div className="reception-desk__tools-valuation">{progressive ? <ol className="reception-desk__valuation-progress" aria-label="Progreso de valoraciones">{summary.map((item, index) => <li key={item.label} aria-current={props.activeValuationIndex === index ? 'step' : undefined}><span>{index + 1}. {item.label}</span><small>{committed.has(index) ? 'Asentada en borrador' : props.activeValuationIndex === index ? 'En preparación' : 'Pendiente'}</small></li>)}</ol> : tools.map((label, index) => <button type="button" className="desk-tool" key={label} onClick={() => edit(index)}><span>{registered ? `Consultar ${editNames[index]}` : label}</span><small>{registered ? 'Registrada' : summary[index]?.values.length ? 'Con selección' : 'Pendiente'}</small></button>)}</div>
      <div className="reception-desk__tools-document"><DocumentViewControls view={view} /><button type="button" className="desk-tool" onClick={() => {
        notes.current?.scrollIntoView({ block: 'start' }); notes.current?.querySelector<HTMLTextAreaElement>('#golden-annotation-note')?.focus({ preventScroll: true });
      }}>Evidencia y notas <small>{annotations.length}</small></button></div>
      <div className="reception-desk__register"><span>{registered ? 'Registrada · Solo lectura' : `${progressive ? committed.size : answered} de 4 ${progressive ? 'actuaciones asentadas' : 'valoraciones preparadas'} · Borrador`}</span>{registered ? <button type="button" className="desk-button desk-button--gold" onClick={() => edit(0)}>Consultar actuación</button> : <button ref={reviewButton} type="button" className="desk-button desk-button--gold" disabled={!canRegister || locked} onClick={() => root.current?.querySelector('form')?.requestSubmit()}>Revisar y registrar</button>}</div>
    </nav>
    <p className="reception-desk__instruction">{progressive ? 'Lee la solicitud y selecciona un pasaje. Ese fragmento será el punto de partida para preparar una actuación cada vez.' : 'Selecciona texto en la solicitud o usa el control junto a cada párrafo. Examina el documento y prepara tus valoraciones; las marcas son apoyo personal.'}</p>
    {introductoryCue === 'FIRST_MISSION' && <p className="reception-desk__intro-cue" role="status" data-testid="intro-document-cue">Empieza leyendo la solicitud. Selecciona un pasaje del documento para abrir la primera herramienta. Las valoraciones aparecerán de una en una; la ficha disponible es sintética y no incluye respuesta de área.</p>}
    {registered && <section className="reception-desk__receipt" aria-label="Registro de Recepción"><h2>Actuación registrada</h2><p role="status" data-decision-point-id="mesa1-request-triage">Decisión registrada en el expediente de práctica.</p><p>Sin calificación. Este caso no tiene reglas Mesa 1 verificadas aplicables; solo se confirma el registro de las decisiones.</p><p>La orientación disponible se limita a las reglas Mesa 1 verificadas para este caso y no constituye validación jurídica general.</p></section>}
    {introductoryCue === 'REGISTERED_NEXT' && <p className="reception-desk__intro-cue" role="status" data-testid="intro-next-cue">Actuación registrada. Siguiente actividad disponible: Turnado. Vuelve a la oficina para continuar.</p>}
    <div className="reception-desk__workspace">
      <div className="reception-desk__documents">
        <DocumentViewport stageRef={view.stageRef} label="SOLICITUD RECIBIDA" pageLabel="DOCUMENTO SINTÉTICO · 1 DE 1">
          <article ref={view.documentRef} className={`reception-document mesa1-task__case${view.pageView === 'width' ? ' reception-document--width' : ''}`} aria-label="Solicitud y hechos del expediente" style={{ '--document-zoom': view.zoom / 100 } as React.CSSProperties}>
            <header><span>UNIDAD DE TRANSPARENCIA</span><h2>{variant.caseDefinition.title}</h2><p>Solicitud de información · expediente de práctica</p></header>
            <h3>Texto de la solicitud</h3>
            <div className="reception-document__passage"><p className="reception-document__narrative">{variant.caseDefinition.narrative}</p><button type="button" className="reception-document__select" aria-label="Seleccionar párrafo de la solicitud" onClick={event => selectPassage(event.currentTarget)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4H3v16h2 M19 4h2v16h-2 M8 8h8 M8 12h8 M8 16h5" /></svg></button></div>
            <section aria-label="Datos del expediente"><h3>Datos del expediente</h3><CaseFacts facts={variant.caseDefinition.facts} /></section>
            {variant.caseDefinition.documents.map(document => <section className="mesa1-task__document" key={document.documentId}><h3>{document.title}</h3><div className="reception-document__passage"><p>{document.content}</p><button type="button" className="reception-document__select" aria-label={`Seleccionar párrafo: ${document.title}`} onClick={event => selectPassage(event.currentTarget)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4H3v16h2 M19 4h2v16h-2 M8 8h8 M8 12h8 M8 16h5" /></svg></button></div></section>)}
            <footer>Reproducción del contenido del caso sintético. No constituye una respuesta a la solicitud.</footer>
          </article>
        </DocumentViewport>
        {progressive && selectedPassage && props.activeValuationIndex === null && props.nextValuationIndex !== null && props.nextValuationIndex !== undefined && <section className="reception-desk__selection-action" aria-label="Actuar sobre el pasaje seleccionado"><p>Pasaje seleccionado</p><blockquote>{selectedPassage}</blockquote><button type="button" className="desk-button desk-button--gold" aria-label="Valorar fragmento seleccionado" onClick={() => beginValuation(props.nextValuationIndex!, selectedPassage)}>Preparar: {summary[props.nextValuationIndex]?.label}</button></section>}
        <div ref={notes} className="reception-desk__notes"><DocumentAnnotations documentRoot={view.documentRef} locked={locked} allowLocateWhenLocked value={annotations} onChange={onAnnotationsChange} onLocate={locate} /></div>
      </div>
      <aside className="reception-desk__assessments" aria-label={progressive ? 'Hoja de actuación' : 'Valoraciones de Recepción'}><h2>{registered ? 'Actuación registrada · consulta' : progressive ? 'Hoja de actuación' : 'Preparar la actuación'}</h2>{registered ? <ol className="reception-desk__record">{summary.map(item => <li className="reception-desk__record-item" tabIndex={-1} key={item.label}><strong>{item.label}</strong><ul>{item.values.map(value => <li key={value}>{value}</li>)}</ul></li>)}</ol> : progressive ? <><p>Prepara una actuación cada vez. Las selecciones se incorporan aquí antes de registrar el expediente.</p><ol className="reception-desk__draft-actions" aria-label="Actuaciones en borrador">{summary.map((item, index) => <li key={item.label} data-state={committed.has(index) ? 'prepared' : props.activeValuationIndex === index ? 'active' : 'pending'}><div><small>Actuación {index + 1}</small><strong>{item.label}</strong>{committed.has(index) ? <><ul>{item.values.map(value => <li key={value}>{value}</li>)}</ul><blockquote>{valuationSources[index]}</blockquote></> : <span>{props.activeValuationIndex === index ? 'En preparación' : 'Pendiente'}</span>}</div>{committed.has(index) && !locked && <button type="button" className="desk-button desk-button--quiet" aria-label={`Editar ${item.label.toLowerCase()}`} onClick={() => edit(index)}>Editar</button>}</li>)}</ol>{children}</> : <><p>Cuatro valoraciones sobre el documento. Puedes cambiar tus selecciones antes del registro.</p>{children}</>}</aside>
    </div>
    <DecisionReviewDialog dialogRef={dialog} summary={summary} editNames={editNames} onEdit={edit} onClose={() => {
      if (!editing.current) reviewButton.current?.focus(); editing.current = false;
    }} onConfirm={() => { if (!locked && canRegister) { confirmed.current = true; dialog.current?.close(); root.current?.querySelector('form')?.requestSubmit(); } }} />
  </section>;
}
