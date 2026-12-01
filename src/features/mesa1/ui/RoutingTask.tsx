import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { AreaId } from '../content/caseVariants/structuredOptions';
import { orderMesa1CaseOptions } from '../content/caseVariants/structuredOptions';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { TaskWorkspace } from './TaskWorkspace';
import { isSearchEvidenceDocument } from './isSearchEvidenceDocument';
import { RoutingDocumentDesk } from './RoutingDocumentDesk';
import { ExperimentalTurnadoDesk } from './ExperimentalTurnadoDesk';
import { RECEPTION_PENDING_SOURCES, type ReceptionEvidenceItem } from './ReceptionEvidenceWorkbench';
import type { ReactNode } from 'react';

export interface RoutingDraft { readonly selectedAreaIds: readonly AreaId[]; }
export interface RoutingTaskProps {
  readonly documentary?: boolean;
  readonly receptionDecision?: Mesa1Decision;
  readonly experimentalWorkbench?: boolean;
  readonly receptionEvidence?: readonly ReceptionEvidenceItem[];
  readonly practiceFeedback?: ReactNode;
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly draft: RoutingDraft; readonly locked: boolean;
  readonly submitted?: boolean; readonly showSearchEvidence?: boolean;
  readonly onDraftChange: (draft: RoutingDraft) => void; readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void; readonly now?: () => string; readonly seed?: number;
}
export function isRoutingDraftValid(draft: RoutingDraft): boolean { return draft.selectedAreaIds.length > 0; }
export function RoutingTask(props: RoutingTaskProps): React.JSX.Element {
  const { variant, draft, locked, onDraftChange, onSubmitDecision, now } = props;
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault(); if (locked || !isRoutingDraftValid(draft)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({
      decisionId: `${variant.caseDefinition.caseId}:routing:${Date.parse(timestamp)}`, caseId: variant.caseDefinition.caseId,
      decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING',
      selectedValue: { selectedAreaIds: [...new Set(draft.selectedAreaIds)].sort() }, timestamp, submissionState: 'ACTIVE',
    }));
  };
  const form = <form onSubmit={submit}><button type="submit" disabled={locked || !isRoutingDraftValid(draft)}>{props.experimentalWorkbench ? 'Revisar y registrar turno' : 'Registrar turnado'}</button></form>;
  if (props.experimentalWorkbench) return <ExperimentalTurnadoDesk variant={variant} mode={props.mode} seed={props.seed} receptionDecision={props.receptionDecision} receptionEvidence={props.receptionEvidence ?? []} pendingSources={RECEPTION_PENDING_SOURCES} draft={draft} locked={locked} submitted={props.submitted} onDraftChange={onDraftChange} onReturnToOffice={props.onReturnToOffice}>{form}</ExperimentalTurnadoDesk>;
  if (props.documentary) return <RoutingDocumentDesk {...props}>{form}</RoutingDocumentDesk>;
  return <TaskWorkspace pointId="AREA_DIRECTORY" title="Identificar áreas para turnado" caseTitle={variant.caseDefinition.title} caseContextLabel={props.mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente activo'} caseId={variant.caseDefinition.caseId} draft={draft} onReturnToOffice={props.onReturnToOffice}>
    <article className="mesa1-task__case" aria-label="Hechos para valorar el turnado"><h2>{variant.caseDefinition.title}</h2><p>{variant.caseDefinition.narrative}</p>{variant.caseDefinition.documents.filter((document) => props.showSearchEvidence !== false || !isSearchEvidenceDocument(document.documentId)).map((document) => <p key={document.documentId}>{document.title}: {document.content}</p>)}</article>
    <form className="mesa1-task__form" onSubmit={submit}><fieldset className="mesa1-task__choices"><legend>Áreas a las que turnarías la solicitud</legend><p className="mesa1-task__note">Selecciona todas las opciones que consideres aplicables.</p><div className="mesa1-choice-grid">{orderMesa1CaseOptions(variant.options.areas, props.seed ?? 0, variant.caseDefinition.caseId, 'areas').map(({ id, label, description }) => {
      const selected = draft.selectedAreaIds.includes(id);
      return <button key={id} type="button" className={`mesa1-choice${selected ? ' is-selected' : ''}`} aria-pressed={selected} disabled={locked} onClick={() => onDraftChange({ selectedAreaIds: selected ? draft.selectedAreaIds.filter((item) => item !== id) : [...draft.selectedAreaIds, id] })}><strong>{label}</strong>{description && <span>{description}</span>}</button>;
    })}</div></fieldset><p className="mesa1-task__note">Las tarjetas seleccionadas son un borrador; el turnado se registra solo al confirmar al final.</p>{props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" disabled={locked || !isRoutingDraftValid(draft)}>Registrar turnado</button>}</form>
  </TaskWorkspace>;
}
