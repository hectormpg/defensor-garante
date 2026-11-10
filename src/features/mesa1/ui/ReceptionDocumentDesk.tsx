import { useEffect, useRef, type ReactNode } from 'react';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { DocumentViewport, DocumentViewControls, useDocumentViewport } from '../../documents/DocumentViewport';
import { DocumentAnnotations, type DocumentAnnotation } from '../../documents/DocumentAnnotations';
import { DecisionReviewDialog, type DecisionSummaryItem } from '../../documents/DecisionReviewDialog';
import { CaseFacts } from './CaseFacts';
import './receptionDocumentDesk.css';

const tools = ['Identificar información', 'Valorar aclaración', 'Valorar competencia', 'Revisar publicación'];
const editNames = ['identificación', 'aclaración', 'competencia', 'publicación'];

export function ReceptionDocumentDesk({ variant, summary, canRegister, locked, registered = false, introductoryCue, annotations, onAnnotationsChange, onReturnToOffice, children }: {
  readonly registered?: boolean;
  readonly introductoryCue?: 'FIRST_MISSION' | 'REGISTERED_NEXT';
  readonly variant: Mesa1CaseVariant;
  readonly summary: readonly DecisionSummaryItem[];
  readonly canRegister: boolean;
  readonly locked: boolean;
  readonly annotations: readonly DocumentAnnotation[];
  readonly onAnnotationsChange: (annotations: readonly DocumentAnnotation[]) => void;
  readonly onReturnToOffice: () => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  const view = useDocumentViewport();
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const notes = useRef<HTMLDivElement>(null);
  const confirmed = useRef(false);
  const editing = useRef(false);
  useEffect(() => {
    if (registered) {
      const heading = root.current?.querySelector<HTMLElement>('.reception-desk__receipt h2');
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    }
  }, [registered]);
  const answered = summary.filter(item => item.values.length > 0).length;
  const edit = (index: number): void => {
    if (registered) { root.current?.querySelectorAll<HTMLElement>('.reception-desk__record-item')[index]?.focus(); root.current?.querySelectorAll<HTMLElement>('.reception-desk__record-item')[index]?.scrollIntoView({ block: 'center' }); return; }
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
  const locate = (range: Range): void => {
    const element = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer as HTMLElement : range.startContainer.parentElement;
    const passage = element?.closest<HTMLElement>('p') ?? element;
    if (!passage) return;
    passage.tabIndex = -1;
    passage.focus({ preventScroll: true });
    passage.scrollIntoView({ block: 'center' });
    const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
  };
  return <section ref={root} className="reception-desk mesa1-task" data-testid="reception-document-desk" data-point-id="INBOX" aria-label="Comprender la solicitud" onSubmitCapture={event => {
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
      <div className="reception-desk__tools-valuation">{tools.map((label, index) => <button type="button" className="desk-tool" key={label} onClick={() => edit(index)}><span>{registered ? `Consultar ${editNames[index]}` : label}</span><small>{registered ? 'Registrada' : summary[index]?.values.length ? 'Con selección' : 'Pendiente'}</small></button>)}</div>
      <div className="reception-desk__tools-document"><DocumentViewControls view={view} /><button type="button" className="desk-tool" onClick={() => {
        notes.current?.scrollIntoView({ block: 'start' }); notes.current?.querySelector<HTMLTextAreaElement>('#golden-annotation-note')?.focus({ preventScroll: true });
      }}>Evidencia y notas <small>{annotations.length}</small></button></div>
      <div className="reception-desk__register"><span>{registered ? 'Registrada · Solo lectura' : `${answered} de 4 valoraciones preparadas · Borrador`}</span>{registered ? <button type="button" className="desk-button desk-button--gold" onClick={() => edit(0)}>Consultar actuación</button> : <button ref={reviewButton} type="button" className="desk-button desk-button--gold" disabled={!canRegister || locked} onClick={() => root.current?.querySelector('form')?.requestSubmit()}>Revisar y registrar</button>}</div>
    </nav>
    <p className="reception-desk__instruction">Selecciona texto en la solicitud o usa el control junto a cada párrafo. Examina el documento y prepara tus valoraciones; las marcas son apoyo personal.</p>
    {introductoryCue === 'FIRST_MISSION' && <p className="reception-desk__intro-cue" role="status" data-testid="intro-document-cue">Empieza leyendo la solicitud. Puedes seleccionar un fragmento y guardarlo en Evidencia y notas; después prepara las cuatro valoraciones. La ficha disponible es sintética y no incluye respuesta de área.</p>}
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
        <div ref={notes} className="reception-desk__notes"><DocumentAnnotations documentRoot={view.documentRef} locked={locked} allowLocateWhenLocked value={annotations} onChange={onAnnotationsChange} onLocate={locate} /></div>
      </div>
      <aside className="reception-desk__assessments" aria-label="Valoraciones de Recepción"><h2>{registered ? 'Actuación registrada · consulta' : 'Preparar la actuación'}</h2>{registered ? <ol className="reception-desk__record">{summary.map(item => <li className="reception-desk__record-item" tabIndex={-1} key={item.label}><strong>{item.label}</strong><ul>{item.values.map(value => <li key={value}>{value}</li>)}</ul></li>)}</ol> : <><p>Cuatro valoraciones sobre el documento. Puedes cambiar tus selecciones antes del registro.</p>{children}</>}</aside>
    </div>
    <DecisionReviewDialog dialogRef={dialog} summary={summary} editNames={editNames} onEdit={edit} onClose={() => {
      if (!editing.current) reviewButton.current?.focus(); editing.current = false;
    }} onConfirm={() => { if (!locked && canRegister) { confirmed.current = true; dialog.current?.close(); root.current?.querySelector('form')?.requestSubmit(); } }} />
  </section>;
}
