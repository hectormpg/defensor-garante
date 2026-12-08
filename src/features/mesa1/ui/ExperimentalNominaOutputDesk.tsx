import { useEffect, useMemo, useRef, useState } from 'react';
import { createMesa1Decision, type Mesa1Decision } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { NOMINA_FULL_PROCESS_DOCUMENT_AREAS } from '../content/caseVariants/nominaFullProcessPractice';
import { DecisionReviewDialog } from '../../documents/DecisionReviewDialog';
import { getAvailableMesa1ResponseOutcomes, type Mesa1ResponseOutcome } from './ResponseDecisionTask';
import type { ExperimentalNominaOutputState } from './experimentalNominaOutputState';
import { stripSyntheticPrefix } from './documentPresentation';
import './experimentalNominaOutputDesk.css';
import './mesa1DeskChassis.css';

interface ExperimentalNominaOutputDeskProps {
  readonly variant: Mesa1CaseVariant;
  readonly workflow: ExperimentalNominaOutputState;
  readonly receptionDecision?: Mesa1Decision;
  readonly routingDecision?: Mesa1Decision;
  readonly searchDecision: Mesa1Decision;
  readonly registeredDecision?: Mesa1Decision;
  readonly onRegister: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void;
  readonly now?: () => string;
}

function selectedValue<T extends object>(decision?: Mesa1Decision): T {
  return (decision?.selectedValue ?? {}) as T;
}

function decisionOutcomeLabel(variant: Mesa1CaseVariant, outcome?: string, targetLevel?: string): string {
  const label = variant.options.responseOutcomes.find(({ id }) => id === outcome)?.label ?? outcome ?? 'Sin actuación registrada';
  return targetLevel ? `${label} · destino ${targetLevel}` : label;
}

export function ExperimentalNominaOutputDesk(props: ExperimentalNominaOutputDeskProps): React.JSX.Element {
  const { variant, workflow, receptionDecision, routingDecision, searchDecision, registeredDecision, onRegister, onReturnToOffice, now } = props;
  const [selectedOutcome, setSelectedOutcome] = useState<Mesa1ResponseOutcome | ''>('');
  const [focusId, setFocusId] = useState<'file' | 'documents' | 'tray'>('file');
  const dialog = useRef<HTMLDialogElement>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const sequence = useRef(0);
  useEffect(() => {
    if (reviewOpen) dialog.current?.showModal();
    else if (dialog.current?.open) dialog.current.close();
  }, [reviewOpen]);

  const selectedAreaIds = selectedValue<{ readonly selectedAreaIds?: readonly string[] }>(routingDecision).selectedAreaIds ?? [];
  const selectedAreas = variant.options.areas.filter(({ id }) => selectedAreaIds.includes(id));
  const documents = useMemo(() => variant.caseDefinition.documents
    .filter(({ documentId }) => {
      const areaId = NOMINA_FULL_PROCESS_DOCUMENT_AREAS[documentId];
      return areaId !== undefined && selectedAreaIds.includes(areaId);
    }), [selectedAreaIds, variant.caseDefinition.documents]);
  const responseOptions = workflow.caseState
    ? variant.options.responseOutcomes.filter(({ id }) => getAvailableMesa1ResponseOutcomes(workflow.caseState!).includes(id))
    : [];
  const searchValue = selectedValue<{ readonly assessment?: string; readonly searchGapIds?: readonly string[]; readonly requestedAction?: string }>(searchDecision);
  const receptionValue = selectedValue<{ readonly requestedInformationIds?: readonly string[]; readonly competence?: string; readonly alreadyPublic?: string }>(receptionDecision);
  const registeredValue = selectedValue<{ readonly outcome?: string; readonly targetLevel?: string }>(registeredDecision);
  const selectedLabel = variant.options.responseOutcomes.find(({ id }) => id === selectedOutcome)?.label;
  const canReview = !registeredDecision && responseOptions.some(({ id }) => id === selectedOutcome);

  const register = (): void => {
    if (!canReview || !selectedOutcome) return;
    sequence.current += 1;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onRegister(createMesa1Decision({
      decisionId: `${variant.caseDefinition.caseId}:outcome:${Date.parse(timestamp) + sequence.current}`,
      caseId: variant.caseDefinition.caseId,
      decisionPointId: 'mesa1-response-outcome',
      decisionType: 'RESOLUTION',
      selectedValue: { outcome: selectedOutcome, targetLevel: selectedOutcome === 'CONTINUE_TO_MESA2' ? 'MESA2' : 'MESA1' },
      timestamp,
      submissionState: 'ACTIVE',
    }));
    setReviewOpen(false);
  };

  return <main className={`nomina-output${registeredDecision ? ' is-registered' : ''}`} data-testid="experimental-nomina-output-desk">
    <header className="nomina-output__header">
      <button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}><span aria-hidden="true">← </span>Volver a la oficina</button>
      <div className="nomina-output__title">
        <h1>Prepara la actuación del expediente</h1>
        <p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>Expediente de práctica · Nómina <strong>{variant.caseDefinition.title}</strong></p>
      </div>
      <div className="nomina-output__brand" aria-hidden="true">
        <span className="nomina-output__brand-medal">DG</span>
        <div className="nomina-output__brand-copy"><span>DEFENSOR GARANTE</span><strong>Mesa 1 · Salida</strong></div>
      </div>
    </header>

    <aside className="nomina-output__mission-band" aria-label="Estado de misión">
      <div className="nomina-output__mission-copy">
        <span aria-hidden="true" className="nomina-output__mission-icon">✦</span>
        <div>
          <strong>Misión · Salida</strong>
          <span>Consulta lo actuado y registra la salida del expediente.</span>
        </div>
      </div>
      <div className="nomina-output__mission-status">
        <span>{registeredDecision ? 'Consulta de solo lectura' : 'Revisión condicionada'}</span>
        <strong>{registeredDecision ? 'Actuación registrada' : workflow.kind === 'SEARCH_IN_PROGRESS' ? 'Búsqueda adicional solicitada · sigue en curso' : workflow.kind === 'CLARIFICATION_PENDING' ? 'Aclaración pendiente' : workflow.kind === 'RESPONSE_READY' ? 'Preparación disponible' : 'Estado por resolver'}</strong>
      </div>
    </aside>

    <nav aria-label="Enfocar zona de Salida" className="nomina-output__focus">{([['file', 'Expediente'], ['documents', `Documentos (${documents.length})`], ['tray', 'Bandeja de decisión']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={focusId === id} onClick={() => setFocusId(id)}>{label}</button>)}</nav>

    <div className={`nomina-output__desk nomina-output__focus-${focusId}`}>
      <div className="nomina-output__left-column">
        <section className="nomina-output__file object-card" aria-label="Expediente recibido">
        <header><span>Expediente · original y actuaciones</span><strong>{variant.caseDefinition.caseId}</strong></header>
        <article className="nomina-output__paper ug-paper-sheet">
          <span className="ug-paper-sheet__clip" aria-hidden="true" />
          <header className="ug-paper-sheet__header-row">
            <h2>Solicitud recibida</h2>
            <span className="nomina-output__stamp ug-paper-sheet__seal">EXPEDIENTE DE PRÁCTICA</span>
          </header>
          <p>{stripSyntheticPrefix(variant.caseDefinition.narrative)}</p>
          <h3>Recepción · decisión registrada</h3><ul><li>Información solicitada: {(receptionValue.requestedInformationIds ?? []).map((id) => variant.options.requestedInformation.find((item) => item.id === id)?.label ?? id).join('; ') || 'sin detalle registrado en esta vista'}</li><li>Competencia registrada: {receptionValue.competence ?? 'no consta en la decisión disponible'}</li><li>Disponibilidad pública registrada: {receptionValue.alreadyPublic ?? 'no consta en la decisión disponible'}</li></ul>
          <h3>Turnado · destinatarios elegidos</h3><p>{selectedAreas.map(({ label }) => label).join(' · ') || 'No hay áreas seleccionadas en el registro disponible.'}</p>
          <h3>Búsqueda · actuación registrada</h3><p>Valoración elegida: {searchValue.assessment ?? 'no disponible'} · actuación: {searchValue.requestedAction ?? 'no disponible'}.</p>
          <p>Brechas señaladas por el jugador: {(searchValue.searchGapIds ?? []).map((id) => variant.options.searchGaps.find((item) => item.id === id)?.label ?? id).join(' ') || 'ninguna señalada'}.</p>
          {workflow.kind === 'SEARCH_IN_PROGRESS' && <aside className="nomina-output__integrity" role="status"><strong>Continuidad pendiente</strong><span>La solicitud de búsqueda adicional está registrada. No hay una actuación posterior de ampliación en este expediente.</span></aside>}
          {workflow.kind === 'CLARIFICATION_PENDING' && <aside className="nomina-output__integrity" role="status"><strong>Aclaración pendiente</strong><span>La aclaración de la constancia sigue pendiente. Puedes consultar el expediente, pero no se habilita registrar una salida contradictoria.</span></aside>}
          {workflow.kind === 'UNRESOLVED' && <aside className="nomina-output__integrity" role="status"><strong>Expediente consultable</strong><span>La combinación de datos registrada no habilita una decisión de salida en esta experiencia.</span></aside>}
        </article>
      </section>
      <section className="nomina-output__documents" aria-label="Documentos disponibles">
        <header><span>Carpeta de consulta</span><strong>{documents.length} constancias disponibles</strong></header>
        {documents.length ? documents.map((document, index) => <details className="nomina-output__folder object-card" key={document.documentId} open={focusId === 'documents' || undefined}>
          <summary><span className="nomina-output__folder-tab">Constancia {index + 1}</span><strong>{document.title}</strong><span>Abrir documento</span></summary>
          <article className="nomina-output__paper ug-paper-sheet">
          <span className="ug-paper-sheet__clip" aria-hidden="true" /><header className="ug-paper-sheet__header-row"><strong>{document.title}</strong><span className="nomina-output__stamp ug-paper-sheet__seal">CITA Y PROCEDENCIA · EXPEDIENTE DE PRÁCTICA</span></header><p>{stripSyntheticPrefix(document.content)}</p><footer>Procedencia de ejercicio: {variant.options.areas.find(({ id }) => id === NOMINA_FULL_PROCESS_DOCUMENT_AREAS[document.documentId])?.label ?? 'área no identificada'}</footer></article>
        </details>) : <p role="status">No se turnaron áreas que aporten constancias para consulta. No se incorporan documentos de otras áreas.</p>}
        <aside className="nomina-output__pending"><strong>Sin respuesta sustantiva</strong><span>Esta mesa no contiene una respuesta institucional, documento de salida, envío ni notificación.</span></aside>
        </section>
      </div>
      <section className="nomina-output__tray object-card" aria-label="Bandeja de preparación de salida">
        <header><span>Hoja de preparación</span><strong>{registeredDecision ? 'Sello de registro' : 'Borrador · no registrado'}</strong></header>
        {registeredDecision ? <div className="nomina-output__registered" data-testid="nomina-output-registered"><div className="nomina-output__seal" aria-label="Actuación registrada">REGISTRADA</div><h2>Actuación incorporada al expediente</h2><p>{decisionOutcomeLabel(variant, registeredValue.outcome, registeredValue.targetLevel)}</p><p>Registro de práctica. No representa respuesta enviada ni notificación realizada.</p></div> : workflow.kind === 'CLARIFICATION_PENDING' || workflow.kind === 'UNRESOLVED' ? <div className="nomina-output__blocked"><strong>{workflow.kind === 'CLARIFICATION_PENDING' ? 'No hay decisión de salida habilitada' : 'No se puede preparar una decisión'}</strong><p>La estación permanece abierta para consultar documentos y revisar las actuaciones. El registro queda deshabilitado.</p></div> : <>
          <p className="nomina-output__instruction">Elige la actuación que corresponde al estado del expediente.</p>
          <fieldset><legend>Decisión de salida disponible</legend>{responseOptions.map(({ id, label }) => <button className={`nomina-output__choice${selectedOutcome === id ? ' is-selected' : ''}`} type="button" key={id} aria-pressed={selectedOutcome === id} onClick={() => setSelectedOutcome(id)}><span className="nomina-output__choice-mark" aria-hidden="true">{selectedOutcome === id ? '●' : '○'}</span><span>{label}</span></button>)}</fieldset>
          <div className="nomina-output__draft" aria-live="polite"><span>Documento en preparación</span><p>{selectedLabel ?? 'Selecciona una actuación para construir el borrador.'}</p><small>Este texto descriptivo no se guarda como campo adicional.</small></div>
          <button className="nomina-output__register" type="button" disabled={!canReview} onClick={() => setReviewOpen(true)}>Revisar y registrar actuación</button>
        </>}
      </section>
    </div>
    {registeredDecision && (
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
    <DecisionReviewDialog dialogRef={dialog} titleId="nomina-output-review-title" introduction="Revisa la resolución de salida elegida antes de confirmarla." notice="Al confirmar, la decisión elegida quedará asentada en el expediente de práctica." summary={[{ label: 'Actuación elegida', values: selectedLabel ? [selectedLabel] : [] }, { label: 'Estado del expediente', values: [workflow.kind === 'SEARCH_IN_PROGRESS' ? 'Búsqueda adicional solicitada; no hay ampliación posterior registrada.' : 'Preparación lista para registro.'] }]} editNames={['decisión']} onEdit={() => { setReviewOpen(false); setFocusId('tray'); }} onClose={() => setReviewOpen(false)} onConfirm={register} />
  </main>;
}
