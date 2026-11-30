import { useRef, useState } from 'react';
import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { deriveRequestSummary, orderMesa1CaseOptions, type ClarificationAssessment, type CompetenceAssessment, type PublicationAssessment, type RequestedInformationId } from '../content/caseVariants/structuredOptions';
import { CaseFacts } from './CaseFacts';
import { TaskWorkspace } from './TaskWorkspace';
import { isSearchEvidenceDocument } from './isSearchEvidenceDocument';
import { DocumentAnnotations } from './DocumentAnnotations';
import { ReceptionDocumentDesk } from './ReceptionDocumentDesk';
import { NOMINA_FULL_PROCESS_PRACTICE_ID } from '../content/caseVariants/nominaFullProcessPractice';
import type { ReceptionEvidenceItem, ReceptionWorkbenchLevel } from './ReceptionEvidenceWorkbench';
import type { DocumentAnnotation } from '../../documents/DocumentAnnotations';

export type TriageCompetence = '' | CompetenceAssessment;
export type PublicInformationAssessment = '' | PublicationAssessment;
export interface RequestTriageDraft {
  readonly requestedInformationIds: readonly RequestedInformationId[];
  readonly clarificationAssessment: ClarificationAssessment | '';
  readonly competence: TriageCompetence;
  readonly alreadyPublic: PublicInformationAssessment;
}
export interface RequestTriageTaskProps {
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly draft: RequestTriageDraft; readonly locked: boolean;
  readonly submitted?: boolean; readonly showSearchEvidence?: boolean;
  readonly onDraftChange: (draft: RequestTriageDraft) => void; readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onRequestGuidance: () => void; readonly onReturnToOffice: () => void; readonly guidance?: string; readonly now?: () => string; readonly seed?: number;
  readonly documentary?: boolean;
  readonly registered?: boolean;
  readonly documentAnnotations?: readonly DocumentAnnotation[];
  readonly onDocumentAnnotationsChange?: (annotations: readonly DocumentAnnotation[]) => void;
  readonly introductoryCue?: 'FIRST_MISSION' | 'REGISTERED_NEXT';
  readonly experimentalWorkbench?: boolean;
  readonly receptionEvidence?: readonly ReceptionEvidenceItem[];
  readonly onReceptionEvidenceChange?: (items: readonly ReceptionEvidenceItem[]) => void;
  readonly receptionWorkbenchLevel?: ReceptionWorkbenchLevel;
  readonly onReceptionWorkbenchLevelChange?: (level: ReceptionWorkbenchLevel) => void;
}
export function isRequestTriageDraftValid(draft: RequestTriageDraft): boolean {
  return draft.requestedInformationIds.length > 0 && draft.clarificationAssessment !== '' && draft.competence !== '' && draft.alreadyPublic !== '';
}
function canonical(ids: readonly string[]): readonly string[] { return Object.freeze([...new Set(ids)].sort()); }
function CompletionStatus({ label, answered }: { readonly label: string; readonly answered: boolean }): React.JSX.Element {
  return <span className={`mesa1-task__completion${answered ? ' is-answered' : ' is-pending'}`} aria-label={`${label}: ${answered ? 'respondido' : 'pendiente'}`} aria-live="polite"><span aria-hidden="true">{answered ? '✓' : '○'}</span>{answered ? 'Respondido' : 'Pendiente'}</span>;
}
function createTriageDecision({ variant, draft, now }: RequestTriageTaskProps): Mesa1Decision {
  const timestamp = (now ?? (() => new Date().toISOString()))();
  return createMesa1Decision({
    decisionId: `${variant.caseDefinition.caseId}:triage:${Date.parse(timestamp)}`, caseId: variant.caseDefinition.caseId,
    decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
    selectedValue: {
      requestedInformationIds: canonical(draft.requestedInformationIds),
      requestSummary: deriveRequestSummary(draft.requestedInformationIds, variant.requestedInformationOptions),
      clarificationAssessment: draft.clarificationAssessment,
      clarificationNeeded: draft.clarificationAssessment === 'CLARIFICATION_NEEDED',
      competence: draft.competence, alreadyPublic: draft.alreadyPublic,
    }, timestamp, submissionState: 'ACTIVE',
  });
}
export function ChoiceGroup<Id extends string>({ label, options, value, multiple = false, disabled, onChange }: {
  label: string; options: readonly { readonly id: Id; readonly label: string; readonly description?: string }[];
  value: readonly Id[] | Id | ''; multiple?: boolean; disabled: boolean; onChange: (value: readonly Id[] | Id) => void;
}): React.JSX.Element {
  const selected = Array.isArray(value) ? value : [value].filter(Boolean);
  const answered = Array.isArray(value) ? value.length > 0 : value !== '';
  return <fieldset className="mesa1-task__choices"><legend>{label}<CompletionStatus label={label} answered={answered} /></legend>{multiple && <p className="mesa1-task__note">Selecciona todas las opciones que consideres aplicables.</p>}<div className="mesa1-choice-grid">
    {options.map((option) => {
      const pressed = selected.includes(option.id);
      return <button key={option.id} type="button" className={`mesa1-choice${pressed ? ' is-selected' : ''}`} aria-pressed={pressed} disabled={disabled} onClick={() => {
        if (multiple) { const current = value as readonly Id[]; onChange(pressed ? current.filter((id) => id !== option.id) : [...current, option.id]); }
        else onChange(option.id);
      }}><strong>{option.label}</strong>{option.description && <span>{option.description}</span>}</button>;
    })}
  </div></fieldset>;
}
function RequestTriageDocument({ variant, locked, showSearchEvidence }: { readonly variant: Mesa1CaseVariant; readonly locked: boolean; readonly showSearchEvidence: boolean }): React.JSX.Element {
  const documentRoot = useRef<HTMLElement>(null);
  return <article ref={documentRoot} className="mesa1-task__case" aria-label="Solicitud y hechos del expediente"><h2>{variant.caseDefinition.title}</h2><p>{variant.caseDefinition.narrative}</p><CaseFacts facts={variant.caseDefinition.facts} />{variant.caseDefinition.documents.filter((document) => showSearchEvidence || !isSearchEvidenceDocument(document.documentId)).map((document) => <section className="mesa1-task__document" key={document.documentId}><h3>{document.title}</h3><p>{document.content}</p></section>)}{variant.variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1' && <DocumentAnnotations documentRoot={documentRoot} locked={locked} />}</article>;
}
function summarizeDecision(variant: Mesa1CaseVariant, draft: RequestTriageDraft) {
  return [
    { label: 'Información solicitada', values: variant.requestedInformationOptions.filter(({ id }) => draft.requestedInformationIds.includes(id)).map(({ label }) => label) },
    { label: 'Aclaración', values: variant.options.clarification.filter(({ id }) => id === draft.clarificationAssessment).map(({ label }) => label) },
    { label: 'Competencia', values: variant.options.competence.filter(({ id }) => id === draft.competence).map(({ label }) => label) },
    { label: 'Publicación', values: variant.options.publication.filter(({ id }) => id === draft.alreadyPublic).map(({ label }) => label) },
  ];
}

function submitTriageDecision(props: RequestTriageTaskProps, event: React.FormEvent<HTMLFormElement>): void {
  event.preventDefault();
  if (!props.locked && isRequestTriageDraftValid(props.draft)) props.onSubmitDecision(createTriageDecision(props));
}

export function RequestTriageTask(props: RequestTriageTaskProps): React.JSX.Element {
  const progressive = props.documentary && props.mode === 'PRACTICE' && props.variant.variantId === 'NOMINA_DIRECT_ROUTING_V1' && props.introductoryCue === 'FIRST_MISSION';
  if (progressive) return <IntroductoryRequestTriageTask {...props} />;

  const { variant, mode, draft } = props;
  const documentary = props.documentary && mode === 'PRACTICE' && (variant.variantId === 'NOMINA_DIRECT_ROUTING_V1' || variant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID);
  const summary = summarizeDecision(variant, draft);
  const form = <form className="mesa1-task__form" onSubmit={(event) => submitTriageDecision(props, event)}>
    <ChoiceGroup label="¿Qué información se solicita?" options={orderMesa1CaseOptions(variant.requestedInformationOptions, props.seed ?? 0, variant.caseDefinition.caseId, 'request')} value={draft.requestedInformationIds} multiple disabled={props.locked} onChange={(requestedInformationIds) => props.onDraftChange({ ...draft, requestedInformationIds: requestedInformationIds as readonly RequestedInformationId[] })} />
    <ChoiceGroup label="Valoración de aclaración" options={orderMesa1CaseOptions(variant.options.clarification, props.seed ?? 0, variant.caseDefinition.caseId, 'clarification')} value={draft.clarificationAssessment} disabled={props.locked} onChange={(clarificationAssessment) => props.onDraftChange({ ...draft, clarificationAssessment: clarificationAssessment as ClarificationAssessment })} />
    <ChoiceGroup label="Valoración de competencia" options={orderMesa1CaseOptions(variant.options.competence, props.seed ?? 0, variant.caseDefinition.caseId, 'competence')} value={draft.competence} disabled={props.locked} onChange={(competence) => props.onDraftChange({ ...draft, competence: competence as TriageCompetence })} />
    <ChoiceGroup label="¿La información ya está publicada?" options={orderMesa1CaseOptions(variant.options.publication, props.seed ?? 0, variant.caseDefinition.caseId, 'publication')} value={draft.alreadyPublic} disabled={props.locked} onChange={(alreadyPublic) => props.onDraftChange({ ...draft, alreadyPublic: alreadyPublic as PublicationAssessment })} />
    {variant.variantId !== 'SERVICIOS_CONTRATO_GOLDEN_V1' && <p className="mesa1-task__note">Las tarjetas seleccionadas son un borrador; la decisión se registra solo al confirmar al final.</p>}
    {mode === 'PRACTICE' && !props.experimentalWorkbench && <div className="mesa1-task__guidance"><button type="button" disabled={props.locked} onClick={props.onRequestGuidance}>Solicitar pista</button>{props.guidance && <p role="status">{props.guidance}</p>}</div>}
    {variant.variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1' ? null : props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" disabled={props.locked || !isRequestTriageDraftValid(draft)}>Registrar decisión</button>}
  </form>;

  if (documentary) return <ReceptionDocumentDesk registered={props.registered} introductoryCue={props.introductoryCue} experimentalWorkbench={props.experimentalWorkbench} receptionEvidence={props.receptionEvidence ?? []} onReceptionEvidenceChange={props.onReceptionEvidenceChange ?? (() => undefined)} receptionWorkbenchLevel={props.receptionWorkbenchLevel ?? 'FAMILIARIZATION'} onReceptionWorkbenchLevelChange={props.onReceptionWorkbenchLevelChange ?? (() => undefined)} variant={variant} summary={summary} canRegister={isRequestTriageDraftValid(draft)} locked={props.locked} annotations={props.documentAnnotations ?? []} onAnnotationsChange={props.onDocumentAnnotationsChange ?? (() => undefined)} onReturnToOffice={props.onReturnToOffice}>{form}</ReceptionDocumentDesk>;
  return <TaskWorkspace pointId="INBOX" title="Comprender la solicitud" caseTitle={variant.caseDefinition.title} caseContextLabel={mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente activo'} caseId={variant.caseDefinition.caseId} decisionSummary={summary} mode={mode} submitted={props.submitted} canRegister={isRequestTriageDraftValid(draft)} draft={draft} onReturnToOffice={props.onReturnToOffice}>
    <RequestTriageDocument variant={variant} locked={props.locked} showSearchEvidence={props.showSearchEvidence !== false} />
    {form}
  </TaskWorkspace>;
}

function IntroductoryRequestTriageTask(props: RequestTriageTaskProps): React.JSX.Element {
  const { variant, draft } = props;
  const [activeValuationIndex, setActiveValuationIndex] = useState<number | null>(null);
  const [committedValuations, setCommittedValuations] = useState<ReadonlySet<number>>(() => new Set());
  const summary = summarizeDecision(variant, draft);
  const update = (changes: Partial<RequestTriageDraft>, index: number): void => {
    props.onDraftChange({ ...draft, ...changes });
    setCommittedValuations((current) => {
      if (!current.has(index)) return current;
      const next = new Set(current);
      next.delete(index);
      return next;
    });
  };
  const nextValuationIndex = summary.findIndex((_, index) => !committedValuations.has(index));
  const canRegister = isRequestTriageDraftValid(draft) && committedValuations.size === summary.length;
  const options = (index: number) => {
    if (index === 0) return <ChoiceGroup label="¿Qué información se solicita?" options={orderMesa1CaseOptions(variant.requestedInformationOptions, props.seed ?? 0, variant.caseDefinition.caseId, 'request')} value={draft.requestedInformationIds} multiple disabled={props.locked} onChange={(requestedInformationIds) => update({ requestedInformationIds: requestedInformationIds as readonly RequestedInformationId[] }, 0)} />;
    if (index === 1) return <ChoiceGroup label="Valoración de aclaración" options={orderMesa1CaseOptions(variant.options.clarification, props.seed ?? 0, variant.caseDefinition.caseId, 'clarification')} value={draft.clarificationAssessment} disabled={props.locked} onChange={(clarificationAssessment) => update({ clarificationAssessment: clarificationAssessment as ClarificationAssessment }, 1)} />;
    if (index === 2) return <ChoiceGroup label="Valoración de competencia" options={orderMesa1CaseOptions(variant.options.competence, props.seed ?? 0, variant.caseDefinition.caseId, 'competence')} value={draft.competence} disabled={props.locked} onChange={(competence) => update({ competence: competence as TriageCompetence }, 2)} />;
    return <ChoiceGroup label="¿La información ya está publicada?" options={orderMesa1CaseOptions(variant.options.publication, props.seed ?? 0, variant.caseDefinition.caseId, 'publication')} value={draft.alreadyPublic} disabled={props.locked} onChange={(alreadyPublic) => update({ alreadyPublic: alreadyPublic as PublicationAssessment }, 3)} />;
  };
  const form = <form className="mesa1-task__form" onSubmit={(event) => {
    event.preventDefault();
    if (!props.locked && canRegister) props.onSubmitDecision(createTriageDecision(props));
  }}>
    {activeValuationIndex === null ? <p className="mesa1-task__note">Selecciona un pasaje del documento para abrir la siguiente valoración.</p> : <section className="reception-desk__active-valuation" aria-label={`Preparar ${summary[activeValuationIndex]?.label.toLowerCase()}`}>
      <p className="reception-desk__active-step">Valoración {activeValuationIndex + 1} de 4</p>
      {options(activeValuationIndex)}
      <button type="button" className="desk-button desk-button--gold" disabled={!summary[activeValuationIndex]?.values.length} onClick={() => { setCommittedValuations((current) => new Set(current).add(activeValuationIndex)); setActiveValuationIndex(null); }}>Asentar valoración</button>
      <button type="button" className="desk-button desk-button--quiet" onClick={() => setActiveValuationIndex(null)}>Dejar para después</button>
    </section>}
  </form>;
  return <ReceptionDocumentDesk registered={props.registered} introductoryCue={props.introductoryCue} variant={variant} summary={summary} canRegister={canRegister} locked={props.locked} annotations={props.documentAnnotations ?? []} onAnnotationsChange={props.onDocumentAnnotationsChange ?? (() => undefined)} onReturnToOffice={props.onReturnToOffice} activeValuationIndex={activeValuationIndex} nextValuationIndex={nextValuationIndex < 0 ? null : nextValuationIndex} committedValuations={committedValuations} onBeginValuation={setActiveValuationIndex}>{form}</ReceptionDocumentDesk>;
}
