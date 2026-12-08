import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { SearchAssessmentTaskProps } from './SearchAssessmentTask';
import { EvidenceReader, type EvidenceText } from '../../documents/EvidenceReader';
import { DecisionReviewDialog, type DecisionSummaryItem } from '../../documents/DecisionReviewDialog';
import { CaseFacts } from './CaseFacts';
import { getUGDisplayAreaLabel } from './ugAreaDisplayLabels';
import './receptionDocumentDesk.css';
import './searchDocumentDesk.css';
import './mesa1DeskChassis.css';

interface SearchDocumentDeskProps extends SearchAssessmentTaskProps {
  readonly documents: readonly { readonly documentId: string; readonly title: string; readonly content: string }[];
  readonly canRegisterAssessment: boolean;
  readonly canRegisterRecovery: boolean;
  readonly children: readonly [assessmentForm: ReactNode, recoveryForm: ReactNode];
}

export function SearchDocumentDesk(props: SearchDocumentDeskProps): React.JSX.Element {
  const { variant, draft, submitted, recoverySubmitted, onReturnToOffice } = props;
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement | null>(null);
  const confirmed = useRef(false);
  const [operation, setOperation] = useState<'assessment' | 'recovery'>('assessment');
  const editing = useRef(false);
  const label = (options: readonly { readonly id: string; readonly label: string }[], id: string) => options.find(option => option.id === id)?.label ?? 'Sin selección';
  const assessmentSummary: readonly DecisionSummaryItem[] = [
    { label: 'Valoración de búsqueda', values: draft.assessment ? [label(variant.options.searchAssessments, draft.assessment)] : [] },
    { label: 'Elementos señalados por ti', values: variant.options.searchGaps.filter(option => draft.searchGapIds.includes(option.id)).map(option => option.label) },
    { label: 'Próxima actuación', values: draft.requestedAction ? [label(variant.options.searchActions, draft.requestedAction)] : [] },
  ];
  const recoveryLabel = label(variant.options.searchRecoveryActions ?? [], props.submittedRecoveryActionId ?? draft.recoveryActionId ?? '');
  const summary = operation === 'assessment' ? assessmentSummary : [{ label: 'Actuación de recuperación', values: [recoveryLabel] }];
  const conditionalIds = new Set(props.searchRecovery?.conditionalEvidence.map(evidence => evidence.documentId) ?? []);
  const documents: readonly EvidenceText[] = [
    { id: '@request', title: 'Solicitud original', content: variant.caseDefinition.narrative, provenance: 'Texto de la solicitud del expediente' },
    ...props.documents.map(document => ({ id: document.documentId, title: document.title, content: document.content, descriptionOnly: true, provenance: conditionalIds.has(document.documentId) ? `Recuperada mediante actuación registrada: ${recoveryLabel}` : 'Evidencia del expediente inicial' })),
  ];
  const prior = props.receptionDecision?.selectedValue as { readonly requestedInformationIds?: readonly string[] } | undefined;
  const routing = props.routingDecision?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
  useEffect(() => {
    const toolbar = root.current?.querySelector<HTMLElement>('.search-tools');
    if (!toolbar) return;
    const measure = () => root.current?.style.setProperty('--search-tools-height', `${toolbar.getBoundingClientRect().height}px`);
    measure(); const observer = new ResizeObserver(measure); observer.observe(toolbar); return () => observer.disconnect();
  }, []);
  useEffect(() => { if (submitted) root.current?.querySelector<HTMLElement>('.search-receipt')?.focus(); }, [submitted]);
  const edit = (index: number): void => {
    editing.current = true; dialog.current?.close();
    const fields = form.current?.querySelectorAll('fieldset');
    const target = fields?.[index]?.querySelector<HTMLElement>('button:not(:disabled)') ?? form.current?.querySelector<HTMLElement>('button:not(:disabled)');
    target?.focus({ preventScroll: true }); target?.scrollIntoView({ block: 'center' });
  };
  return <section ref={root} className="reception-desk mesa1-task search-desk" data-testid="search-document-desk" data-point-id="ARCHIVE" aria-label="Valorar la búsqueda recibida" onSubmitCapture={event => {
    if (confirmed.current) { confirmed.current = false; return; }
    event.preventDefault(); event.stopPropagation();
    const target = event.target as HTMLFormElement;
    const kind = target.dataset.searchOperation === 'recovery' ? 'recovery' : 'assessment';
    if (!(kind === 'assessment' ? props.canRegisterAssessment : props.canRegisterRecovery)) return;
    form.current = target; setOperation(kind); dialog.current?.showModal(); dialog.current?.focus();
  }}>
    <header className="reception-desk__header"><div className="reception-desk__brand"><span aria-hidden="true">DG</span><div>DEFENSOR GARANTE<strong>Mesa 1 · Búsqueda</strong></div></div><div><h1>Investigación documental</h1><p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>{props.mode === 'EVALUATION' ? 'Expediente activo' : 'Expediente de práctica'} <strong>{variant.caseDefinition.title}</strong></p></div><button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}><span aria-hidden="true">← </span>Volver a la oficina</button></header>
    <p className="reception-desk__instruction">Compara los documentos disponibles y prepara tu valoración de búsqueda.</p>
    {submitted && <section className="reception-desk__receipt search-receipt" tabIndex={-1}><h2>{recoverySubmitted ? 'Recuperación registrada' : 'Valoración registrada'}</h2><p role="status" data-decision-point-id="mesa1-search-assessment">{props.mode === 'PRACTICE' ? 'Decisión registrada en el expediente de práctica.' : 'Respuesta registrada'}</p><p>Valoración conservada en solo lectura.{recoverySubmitted ? ' Puedes comparar la evidencia inicial con las constancias incorporadas.' : ' Vuelve a la oficina cuando quieras continuar con Salida.'}</p></section>}
    <EvidenceReader documents={documents} state={props.readerState} onStateChange={props.onReaderStateChange} valuationActionLabel={submitted ? (props.children[1] && !recoverySubmitted ? 'Recuperación' : 'Consultar actuación') : 'Preparar valoración'}>
      <details className="search-background"><summary>Antecedentes disponibles</summary><h3>Recepción registrada</h3>{prior ? <ul>{variant.requestedInformationOptions.filter(option => prior.requestedInformationIds?.includes(option.id)).map(option => <li key={option.id}>{option.label}</li>)}</ul> : <p>No hay actuación de Recepción registrada para este expediente.</p>}<h3>Turnos registrados</h3>{routing ? <ul>{variant.options.areas.filter(option => routing.selectedAreaIds?.includes(option.id)).map(option => <li key={option.id}>{getUGDisplayAreaLabel(option.id, option.label)}</li>)}</ul> : <p>No hay turnos registrados para este expediente.</p>}<h3>Datos incorporados al expediente</h3><CaseFacts facts={variant.caseDefinition.facts} /></details>
      <section className="search-valuation" tabIndex={-1} aria-label="Bandeja de valoración">{submitted && <div className="mesa1-desk-stamp" aria-hidden="true"><span>ACTUACIÓN</span><strong>REGISTRADA</strong><small>Solo lectura</small></div>}<h2>{submitted ? 'Valoración registrada' : 'Bandeja de valoración'}</h2><p>{submitted ? 'Solo lectura · selección propia' : 'Borrador modificable'}</p>
        {submitted ? <><dl className="search-record">{assessmentSummary.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.values.join('; ') || 'Sin selección'}</dd></div>)}</dl>{props.mode === 'PRACTICE' && props.onPrepareNewAssessment && <button type="button" className="desk-button desk-button--quiet search-valuation__secondary" onClick={props.onPrepareNewAssessment}>Preparar otra valoración</button>}</> : props.children[0]}
        {props.children[1]}
      </section>
    </EvidenceReader>
    {props.practiceFeedback && <details className="search-feedback"><summary>Consultar retroalimentación de Práctica</summary>{props.practiceFeedback}</details>}
    {submitted && <div className="mesa1-desk-continue-bar" role="region" aria-label="Continuar expediente"><div className="mesa1-desk-continue-bar__copy"><strong>Búsqueda registrada en el expediente</strong><span>Siguiente estación disponible: Salida y notificación</span></div><button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>Continuar a Salida <span aria-hidden="true">→</span></button></div>}
    <DecisionReviewDialog dialogRef={dialog} titleId="search-confirm-title" summary={summary} editNames={operation === 'assessment' ? ['valoración', 'elementos', 'actuación'] : ['recuperación']} introduction="Revisa tu actuación antes de registrarla en el expediente." notice={props.mode === 'EVALUATION' ? 'El registro queda bloqueado. La retroalimentación se presenta al finalizar la evaluación.' : 'Al confirmar, tu valoración quedará asentada en el expediente de práctica.'} onEdit={edit} onClose={() => { if (!editing.current) form.current?.querySelector<HTMLElement>('button[type=submit]')?.focus(); editing.current = false; }} onConfirm={() => {
      if (!(operation === 'assessment' ? props.canRegisterAssessment : props.canRegisterRecovery)) return;
      confirmed.current = true; dialog.current?.close(); form.current?.requestSubmit();
    }} />
  </section>;
}
