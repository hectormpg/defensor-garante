import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Mesa1Decision, Mesa1Mode } from '../foundationAdapter';
import { orderMesa1CaseOptions } from '../content/caseVariants/structuredOptions';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { NOMINA_FULL_PROCESS_PRACTICE_ID } from '../content/caseVariants/nominaFullProcessPractice';
import type { AreaId } from '../content/caseVariants/structuredOptions';
import { RECEPTION_EXPERIMENTAL_PRACTICE_REQUEST, type ReceptionEvidenceId, type ReceptionEvidenceItem } from './ReceptionEvidenceWorkbench';
import type { RoutingDraft } from './RoutingTask';
import { DecisionReviewDialog } from '../../documents/DecisionReviewDialog';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import { getUGDisplayAreaLabel } from './ugAreaDisplayLabels';
import { stripSyntheticPrefix } from './documentPresentation';
import './experimentalTurnadoDesk.css';
import './mesa1DeskChassis.css';

export interface ExperimentalTurnadoDeskProps {
  readonly variant: Mesa1CaseVariant;
  readonly mode: Mesa1Mode;
  readonly seed?: number;
  readonly receptionDecision?: Mesa1Decision;
  readonly receptionEvidence: readonly ReceptionEvidenceItem[];
  readonly pendingSources: readonly { readonly label: string; readonly status: string }[];
  readonly draft: RoutingDraft;
  readonly locked: boolean;
  readonly submitted?: boolean;
  readonly onDraftChange: (draft: RoutingDraft) => void;
  readonly onReturnToOffice: () => void;
  readonly children: ReactNode;
}

const fieldLabels: Readonly<Record<ReceptionEvidenceId, string>> = Object.freeze({
  OBJECT: 'Objeto de información',
  PERIOD: 'Periodo citado',
  FORMAT: 'Modalidad solicitada',
});

type AreaResearchMaterial = Readonly<{ documents: string; relevance: string }>;

const experimentalAreaResearch: Readonly<Record<string, AreaResearchMaterial>> = Object.freeze({
  'responsible-area': Object.freeze({
    documents: 'Registros de pago y concentrados mensuales.',
    relevance: 'Podrían relacionar importes registrados con las personas y el periodo mencionados en la solicitud.',
  }),
  'archive-area': Object.freeze({
    documents: 'Índices de transferencia y expedientes resguardados.',
    relevance: 'Podrían orientar sobre informes previos o documentos trasladados a resguardo.',
  }),
  'finance-area': Object.freeze({
    documents: 'Concentrados de gasto y reportes por unidad presupuestal.',
    relevance: 'Podrían contener referencias de montos agrupados y de las unidades relacionadas con esos registros.',
  }),
});

const unknownAreaResearch: AreaResearchMaterial = Object.freeze({
  documents: 'Este material de práctica no contiene ejemplos específicos para esta área.',
  relevance: 'Consulta las citas de la solicitud para decidir si conviene incluirla en el turno.',
});

function getAreaResearchMaterial(variant: Mesa1CaseVariant, id: AreaId): AreaResearchMaterial {
  if (variant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID) {
    const area = variant.options.areas.find(({ id: areaId }) => areaId === id);
    return Object.freeze({
      documents: area?.description ?? 'La carpeta no incluye una descripción adicional.',
      relevance: 'Descripción ficticia del ejercicio; no confirma custodia, existencia de documentos ni competencia real.',
    });
  }
  if (variant.variantId !== 'NOMINA_DIRECT_ROUTING_V1') return unknownAreaResearch;
  return experimentalAreaResearch[id.split(':').at(-1) ?? ''] ?? unknownAreaResearch;
}

function getCitation(evidence: readonly ReceptionEvidenceItem[], id: ReceptionEvidenceId): string {
  return stripSyntheticPrefix(evidence.find(item => item.id === id)?.quote.trim() || '') || 'sin fragmento registrado';
}

export function buildExperimentalTurnadoInstruction(evidence: readonly ReceptionEvidenceItem[], areaLabels: readonly string[]): string {
  const object = getCitation(evidence, 'OBJECT');
  const period = getCitation(evidence, 'PERIOD');
  const format = getCitation(evidence, 'FORMAT');
  const destinations = areaLabels.length ? areaLabels.join('; ') : 'sin áreas seleccionadas';
  return `Localizar «${object}» para «${period}». La modalidad solicitada es «${format}». Áreas destinatarias de este turno: ${destinations}.`;
}

function normalizeForTextComparison(value: string): string {
  return value.trim().toLocaleLowerCase('es').replace(/[«»“”"']/g, '').replace(/\s+/g, ' ');
}

export function getExperimentalPeriodIntegrityObservation(evidence: readonly ReceptionEvidenceItem[], requestText = RECEPTION_EXPERIMENTAL_PRACTICE_REQUEST): string | null {
  const registeredPeriod = evidence.find(item => item.id === 'PERIOD')?.quote.trim();
  const requestedPeriod = getRequestedPeriod(requestText);
  if (!registeredPeriod || !requestedPeriod || normalizeForTextComparison(registeredPeriod) === normalizeForTextComparison(requestedPeriod)) return null;
  return `Observación didáctica de integridad textual: la solicitud ficticia delimita el periodo como «${requestedPeriod}», mientras que la ficha de Recepción conserva «${registeredPeriod}». La cita registrada se mantiene sin cambios. Esta observación no es una calificación jurídica.`;
}

function getRequestedPeriod(requestText = RECEPTION_EXPERIMENTAL_PRACTICE_REQUEST): string | null {
  return requestText.match(/periodo(?:\s+de pago)?\s+(del\s+[^.,]+)(?=[.,]|$)/i)?.[1]?.trim() ?? null;
}

function PeriodIntegrityComparison({ registeredPeriod, requestText }: { readonly registeredPeriod: string; readonly requestText?: string }): React.JSX.Element | null {
  const requestedPeriod = getRequestedPeriod(requestText);
  if (!requestedPeriod || normalizeForTextComparison(registeredPeriod) === normalizeForTextComparison(requestedPeriod)) return null;
  return <aside className="experimental-turnado__integrity-note" role="note" aria-label="Observación didáctica de integridad textual">
    <header><strong>Observación didáctica de integridad textual · no valoración jurídica</strong><span>Compara las citas antes de registrar</span></header>
    <div className="experimental-turnado__period-comparison">
      <section><span>Solicitud original</span><blockquote>«{requestedPeriod}»</blockquote></section>
      <span aria-hidden="true" className="experimental-turnado__period-arrow">→</span>
      <section><span>Ficha registrada en Recepción</span><blockquote>«{registeredPeriod}»</blockquote></section>
    </div>
    <p>La cita registrada se conserva literalmente. Esta observación no es una calificación jurídica.</p>
  </aside>;
}

function getReceptionSummary(variant: Mesa1CaseVariant, decision?: Mesa1Decision): readonly { readonly label: string; readonly value: string }[] {
  const value = decision?.selectedValue as {
    readonly requestedInformationIds?: readonly string[];
    readonly clarificationAssessment?: string;
    readonly competence?: string;
    readonly alreadyPublic?: string;
  } | undefined;
  return [
    { label: 'Información solicitada', value: variant.requestedInformationOptions.filter(item => value?.requestedInformationIds?.includes(item.id)).map(item => item.label).join('; ') || 'Sin dato registrado' },
    { label: 'Aclaración', value: variant.options.clarification.find(item => item.id === value?.clarificationAssessment)?.label ?? 'Sin dato registrado' },
    { label: 'Competencia', value: variant.options.competence.find(item => item.id === value?.competence)?.label ?? 'Sin dato registrado' },
    { label: 'Publicación', value: variant.options.publication.find(item => item.id === value?.alreadyPublic)?.label ?? 'Sin dato registrado' },
  ];
}

export function ExperimentalTurnadoDesk({ variant, seed = 0, receptionDecision, receptionEvidence, pendingSources, draft, locked, submitted = false, onDraftChange, onReturnToOffice, children }: ExperimentalTurnadoDeskProps): React.JSX.Element {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmed = useRef(false);
  const editing = useRef(false);
  const [mobileFocus, setMobileFocus] = useState<'file' | 'document' | 'tools'>('file');
  const areas = orderMesa1CaseOptions(variant.options.areas, seed, variant.caseDefinition.caseId, 'areas').map(area => ({
    ...area,
    label: getUGDisplayAreaLabel(area.id, area.label),
  }));
  const selected = areas.filter(area => draft.selectedAreaIds.includes(area.id));
  const areaLabels = selected.map(area => area.label);
  const ready = selected.length > 0 && !locked;
  const receptionSummary = getReceptionSummary(variant, receptionDecision);
  const instruction = buildExperimentalTurnadoInstruction(receptionEvidence, areaLabels);
  const requestText = stripSyntheticPrefix(variant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID ? variant.caseDefinition.narrative : RECEPTION_EXPERIMENTAL_PRACTICE_REQUEST);
  const periodObservation = getExperimentalPeriodIntegrityObservation(receptionEvidence, requestText);
  const nextAction = submitted
    ? 'Consulta el Turnado que quedó incorporado al expediente.'
    : selected.length > 0
      ? 'Revisa el documento construido con tus asignaciones.'
      : 'Consulta una carpeta y decide si podría conservar información pertinente.';

  useEffect(() => {
    if (submitted) root.current?.querySelector<HTMLElement>('.experimental-turnado__registered')?.focus();
  }, [submitted]);

  const toggleArea = (areaId: AreaId): void => {
    if (locked || submitted) return;
    const next = draft.selectedAreaIds.includes(areaId)
      ? draft.selectedAreaIds.filter(item => item !== areaId)
      : [...draft.selectedAreaIds, areaId];
    onDraftChange({ selectedAreaIds: next });
  };

  const reviewAreas = (): void => {
    if (!ready) return;
    dialog.current?.showModal();
    dialog.current?.focus();
  };

  const instructionSections = <>
    {periodObservation && <PeriodIntegrityComparison registeredPeriod={getCitation(receptionEvidence, 'PERIOD')} requestText={requestText} />}
    <section><h3>Áreas destinatarias</h3>{areaLabels.length ? <ol>{areaLabels.map(label => <li key={label}>{label}</li>)}</ol> : <p>Sin área seleccionada</p>}</section>
    <section><h3>Instrucción para localizar la información</h3><p data-testid="experimental-turnado-instruction">{instruction}</p><small>Esta redacción se deriva de las citas de Recepción y de las áreas elegidas.</small></section>
    <section><h3>Información de referencia</h3><ol>{receptionEvidence.map(item => <li key={item.id}><strong>{fieldLabels[item.id]}</strong><blockquote>{stripSyntheticPrefix(item.quote)}</blockquote><small>Procedencia: {item.sourceDocument}</small></li>)}</ol></section>
  </>;

  return <section ref={root} className="experimental-turnado mesa1-task" data-testid="experimental-turnado-desk" aria-label="Mesa experimental de Turnado" onSubmitCapture={event => {
    if (confirmed.current) { confirmed.current = false; return; }
    event.preventDefault();
    event.stopPropagation();
    reviewAreas();
  }}>
    <header className="experimental-turnado__header">
      <button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}><span aria-hidden="true">← </span>{submitted ? 'Regresar a la oficina' : 'Volver a la oficina'}</button>
      <div className="experimental-turnado__title">
        <h1>Preparar Turnado</h1>
        <p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>Expediente de práctica <strong>{variant.caseDefinition.title}</strong> <HelpTooltip {...UG_HELP_GLOSSARY.TURNADO} /></p>
      </div>
      <div className="experimental-turnado__brand" aria-hidden="true">
        <span className="experimental-turnado__brand-medal">DG</span>
        <div className="experimental-turnado__brand-copy"><span>DEFENSOR GARANTE</span><strong>Mesa 1 · Turnado</strong></div>
      </div>
    </header>

    <section className="experimental-turnado__mission" role="region" aria-label="Misión de Turnado">
      <div className="experimental-turnado__mission-top">
        <div className="experimental-turnado__mission-copy">
          <span aria-hidden="true" className="experimental-turnado__mission-icon">✦</span>
          <div className="experimental-turnado__mission-text">
            <strong>{submitted ? 'Actuación registrada' : 'Misión · Turnado'}</strong>
            <p>
              <span className="sr-only">Qué debes hacer: </span>
              {submitted ? 'El Turnado está incorporado al expediente en modo de solo lectura.' : 'Revisa las fichas de área y asigna solo las que correspondan al turno.'}
              <span className="sr-only"> Por qué importa: Las citas de Recepción guían qué áreas deben buscar la información.</span>
              {' '}
              <span className="experimental-turnado__next-action" data-testid="turnado-next-action">{nextAction}</span>
            </p>
          </div>
        </div>
        <div className="experimental-turnado__mission-right">
          <ol className="experimental-turnado__progress" aria-label="Progreso del expediente">
            <li data-state="registered"><span>✓</span>Recepción</li>
            <li data-state={submitted ? 'registered' : selected.length ? 'filed' : 'current'}><span>{submitted ? '✓' : '2'}</span>Turnado</li>
            <li data-state="pending"><span>3</span>Búsqueda</li>
          </ol>
          <span className="experimental-turnado__mission-count">{submitted ? '✓' : `${selected.length} ${selected.length === 1 ? 'área' : 'áreas'}`}</span>
        </div>
      </div>
    </section>

    <nav className="experimental-turnado__mobile-focus" role="group" aria-label="Enfocar mesa de Turnado">
      <button type="button" aria-controls="turnado-received-file" aria-pressed={mobileFocus === 'file'} onClick={() => setMobileFocus('file')}>Expediente</button>
      <button type="button" aria-controls="turnado-draft-document" aria-pressed={mobileFocus === 'document'} onClick={() => setMobileFocus('document')}>Documento</button>
      <button type="button" aria-controls="turnado-research-tools" aria-pressed={mobileFocus === 'tools'} onClick={() => setMobileFocus('tools')}>Herramientas</button>
    </nav>

    {submitted && <section className="experimental-turnado__registered" tabIndex={-1} aria-label="Documento de Turnado registrado">
      <h2>Documento de turnado registrado</h2><span className="experimental-turnado__stamp">REGISTRADO · SOLO LECTURA</span>
      <p>Actuación incorporada al expediente de práctica. Regresa a la oficina para continuar con la búsqueda en Archivo.</p>
    </section>}

    <div className="experimental-turnado__layout" data-mobile-focus={mobileFocus}>
      <div className="experimental-turnado__file-column">
        <section className="experimental-turnado__reception" id="turnado-received-file" data-focus-panel="file" aria-label="Expediente recibido desde Recepción">
          <div className="experimental-turnado__section-heading"><span>EXPEDIENTE · RECEPCIÓN REGISTRADA</span><h2>Ficha de análisis recibida</h2></div>
          <dl className="experimental-turnado__decision-summary">{receptionSummary.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
          <ol className="experimental-turnado__citations" aria-label="Citas registradas por Recepción">
            {(['OBJECT', 'PERIOD', 'FORMAT'] as const).map(id => {
              const item = receptionEvidence.find(evidenceItem => evidenceItem.id === id);
              return <li key={id}><strong>{fieldLabels[id]}{id === 'OBJECT' && <HelpTooltip {...UG_HELP_GLOSSARY.OBJETO} />}{id === 'FORMAT' && <HelpTooltip {...UG_HELP_GLOSSARY.MODALIDAD} />}</strong>{item ? <><blockquote>{stripSyntheticPrefix(item.quote)}</blockquote><small>Procedencia: {item.sourceDocument}</small></> : <span>Sin fragmento registrado</span>}</li>;
            })}
          </ol>
          <section className="experimental-turnado__pending" aria-label="Cuestiones pendientes de investigación"><h3>Pendiente de fuente verificada</h3><ul>{pendingSources.map(item => <li key={item.label}><strong>{item.label}</strong><span>{item.status}</span></li>)}</ul></section>
        </section>

        <article className={`experimental-turnado__document ug-paper-sheet${submitted ? ' is-registered' : ''}`} id="turnado-draft-document" data-focus-panel="document" data-testid="experimental-turnado-document" aria-label="Documento de Turnado">
          <span className="ug-paper-sheet__clip" aria-hidden="true" />
          <header className="ug-paper-sheet__header-row">
            <div><h2>Turnado para búsqueda</h2><p>Referencia del caso: {variant.caseDefinition.caseId}</p></div>
            <span className="ug-paper-sheet__seal">DOCUMENTO DE ENTRENAMIENTO · NO OFICIAL</span>
          </header>
          <p className="experimental-turnado__document-status">Estado: {submitted ? 'Registrado · solo lectura' : 'Borrador'}</p>
          {instructionSections}
          <footer>No es un oficio institucional, no contiene folio oficial y no transmite información.</footer>
        </article>
      </div>

      <aside className="experimental-turnado__operations" id="turnado-research-tools" data-focus-panel="tools" aria-label="Directorio de investigación y asignaciones">
        <details open className="experimental-turnado__directory"><summary>Directorio del expediente · {areas.length} áreas</summary><p>Abre una ficha para consultar ejemplos documentales del ejercicio antes de asignar el área.</p><ul>{areas.map(({ id, label }) => {
          const assigned = draft.selectedAreaIds.includes(id);
          const material = getAreaResearchMaterial(variant, id);
          return <li key={id}><details className="experimental-turnado__area-card" data-area-id={id} data-assigned={assigned}>
            <summary><strong>{label}</strong><span>{assigned ? 'En bandeja' : 'Consultar ficha'}</span></summary>
            <div className="experimental-turnado__area-detail">
              <span className="experimental-turnado__fiction-label">Material ficticio del ejercicio</span>
              <p><strong>Documentos que podrían aparecer</strong>{material.documents}</p>
              <p><strong>Posible relación con la solicitud</strong>{material.relevance}</p>
              <small>No describe atribuciones reales ni confirma que estos documentos existan.</small>
              <button type="button" className="desk-button" aria-label={`${submitted ? (assigned ? 'Registrada' : 'Sin turno') : assigned ? 'Retirar asignación' : 'Asignar área'}: ${label}`} aria-pressed={assigned} disabled={locked || submitted} onClick={() => toggleArea(id)}>{submitted ? (assigned ? 'Registrada' : 'Sin turno') : assigned ? 'Retirar asignación' : 'Asignar área'}</button>
            </div>
          </details></li>;
        })}</ul></details>
        <section className="experimental-turnado__tray" aria-label={submitted ? 'Asignaciones registradas' : 'Bandeja de asignaciones'}><h2>{submitted ? 'Asignaciones registradas' : 'Bandeja de preparación'}</h2><p>{selected.length} {selected.length === 1 ? 'área' : 'áreas'} · {submitted ? 'Solo lectura' : 'Borrador corregible'}</p>{selected.length ? <ul>{selected.map(area => <li key={area.id}><strong>{area.label}</strong>{!locked && !submitted && <button type="button" className="desk-button desk-button--quiet" aria-label={`Retirar turno: ${area.label}`} onClick={() => toggleArea(area.id)}>Retirar</button>}</li>)}</ul> : <p>Aún no hay áreas asignadas.</p>}{!submitted && <div className="experimental-turnado__register">{children}</div>}</section>
      </aside>
    </div>

    {submitted && (
      <div className="mesa1-desk-continue-bar" role="region" aria-label="Continuar expediente">
        <div className="mesa1-desk-continue-bar__copy">
          <strong>Turnado registrado en el expediente</strong>
          <span>Siguiente estación disponible: Búsqueda en Archivo</span>
        </div>
        <button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>
          Continuar a Búsqueda <span aria-hidden="true">→</span>
        </button>
      </div>
    )}

    <DecisionReviewDialog dialogRef={dialog} titleId="experimental-turnado-review-title" introduction="Revisa el documento completo y sus referencias antes de registrar." notice="Al confirmar, las áreas elegidas quedarán incorporadas al expediente de práctica." summary={[{ label: 'Áreas destinatarias', values: areaLabels }]} editNames={['asignaciones']} onEdit={() => { editing.current = true; dialog.current?.close(); root.current?.querySelector<HTMLElement>('.experimental-turnado__directory summary')?.focus(); }} onClose={() => { if (!editing.current) root.current?.querySelector<HTMLButtonElement>('.experimental-turnado__register button[type=submit]')?.focus(); editing.current = false; }} onConfirm={() => { if (ready) { confirmed.current = true; dialog.current?.close(); root.current?.querySelector('form')?.requestSubmit(); } }}>
      <section className="experimental-turnado__review-content" aria-label="Documento que se registrará">
        <header><span>DOCUMENTO DE ENTRENAMIENTO · NO OFICIAL</span><h3>Documento que se registrará</h3><p>Referencia del caso: {variant.caseDefinition.caseId}</p></header>
        {instructionSections}
        <footer>No es un oficio institucional, no contiene folio oficial y no transmite información.</footer>
      </section>
    </DecisionReviewDialog>
  </section>;
}
