import { useEffect, useRef, type ReactNode } from 'react';
import type { RoutingTaskProps } from './RoutingTask';
import { orderMesa1CaseOptions } from '../content/caseVariants/structuredOptions';
import { DocumentViewport, DocumentViewControls, useDocumentViewport } from '../../documents/DocumentViewport';
import { DecisionReviewDialog } from '../../documents/DecisionReviewDialog';
import { isSearchEvidenceDocument } from './isSearchEvidenceDocument';
import './receptionDocumentDesk.css';
import './routingDocumentDesk.css';

export function RoutingDocumentDesk({ children, ...props }: RoutingTaskProps & { readonly children: ReactNode }): React.JSX.Element {
 const {variant,draft,locked,submitted,mode,onDraftChange,onReturnToOffice}=props;
 const view=useDocumentViewport();
 const root=useRef<HTMLElement>(null);
 const directory=useRef<HTMLDetailsElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const confirmed=useRef(false);
 const editing=useRef(false);
 const areas=orderMesa1CaseOptions(variant.options.areas,props.seed??0,variant.caseDefinition.caseId,'areas');
 const selected=areas.filter(area=>draft.selectedAreaIds.includes(area.id));
 const ready=selected.length>0&&!locked;
 const prior=props.receptionDecision?.selectedValue as {requestedInformationIds?:readonly string[];clarificationAssessment?:string;competence?:string;alreadyPublic?:string}|undefined;
 const reception=[
  {label:'Información solicitada',value:variant.requestedInformationOptions.filter(item=>prior?.requestedInformationIds?.includes(item.id)).map(item=>item.label).join('; ')},
  {label:'Aclaración',value:variant.options.clarification.find(item=>item.id===prior?.clarificationAssessment)?.label},
  {label:'Competencia',value:variant.options.competence.find(item=>item.id===prior?.competence)?.label},
  {label:'Publicación',value:variant.options.publication.find(item=>item.id===prior?.alreadyPublic)?.label},
 ];
 const locateDirectory=()=>{if(directory.current){directory.current.open=true;directory.current.querySelector<HTMLElement>('summary')?.focus();directory.current.scrollIntoView({block:'start'});}};
 const locateTray=()=>{const tray=root.current?.querySelector<HTMLElement>('.routing-tray');if(tray){tray.focus();tray.scrollIntoView({block:'center'});}};
 useEffect(()=>{if(submitted)root.current?.querySelector<HTMLElement>('.routing-receipt')?.focus();},[submitted]);
 return <section ref={root} className="reception-desk mesa1-task routing-desk" data-testid="routing-document-desk" data-point-id="AREA_DIRECTORY" aria-label="Identificar áreas para turnado" onSubmitCapture={event=>{
  if(confirmed.current){confirmed.current=false;return;}
  event.preventDefault();event.stopPropagation();
  if(ready){dialog.current?.showModal();dialog.current?.focus();}
 }}>
  <header className="reception-desk__header"><div className="reception-desk__brand"><span aria-hidden="true">DG</span><div>DEFENSOR GARANTE<strong>Mesa 1 · Turnado</strong></div></div><div><h1>Directorio y Turnado</h1><p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>{mode==='EVALUATION'?'Expediente activo':'Expediente de práctica'} <strong>{variant.caseDefinition.title}</strong></p></div><button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}>Volver a la oficina</button></header>
  <nav className="routing-tools" aria-label="Herramientas de Turnado"><DocumentViewControls view={view}/><button type="button" className="desk-tool" onClick={locateDirectory}>Abrir directorio</button><button type="button" className="desk-tool" onClick={locateTray}>Consultar bandeja · {selected.length}</button><span>{submitted?'Registrado · Solo lectura':'Turnos preparados · Borrador'}</span></nav>
  <p className="reception-desk__instruction">Turnado sintético dentro del expediente. No se envía información a una unidad administrativa real.</p>
  {submitted&&<section className="reception-desk__receipt routing-receipt" tabIndex={-1}><h2>Turnado registrado</h2><p role="status" data-decision-point-id="mesa1-area-routing">{mode==='EVALUATION'?'Respuesta registrada':'Decisión registrada en el expediente de práctica.'}</p><p>Consulta de solo lectura. El registro no indica la corrección de las selecciones.</p></section>}
  <div className="routing-workspace">
   <div><DocumentViewport stageRef={view.stageRef} label="EXPEDIENTE EN CONSULTA" pageLabel="SOLICITUD Y ANTECEDENTES"><article ref={view.documentRef} className={`reception-document mesa1-task__case${view.pageView === 'width' ? ' reception-document--width' : ''}`} aria-label="Hechos para valorar el turnado" style={{'--document-zoom':view.zoom/100} as React.CSSProperties}><header><span>UNIDAD DE TRANSPARENCIA</span><h2>{variant.caseDefinition.title}</h2></header><h3>Solicitud recibida</h3><p>{variant.caseDefinition.narrative}</p>{variant.caseDefinition.documents.filter(document=>props.showSearchEvidence!==false||!isSearchEvidenceDocument(document.documentId)).map(document=><section className="mesa1-task__document" key={document.documentId}><h3>{document.title}</h3><p>{document.content}</p></section>)}<section aria-label="Actuaciones previas de Recepción"><h3>Actuaciones previas de Recepción</h3>{prior?<dl className="routing-prior">{reception.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value??'Sin dato registrado'}</dd></div>)}</dl>:<p>Aún no hay una actuación de Recepción registrada para este expediente.</p>}</section></article></DocumentViewport>
   <details ref={directory} open className="routing-directory"><summary>Directorio institucional · {areas.length} áreas</summary><p>Examina las opciones del expediente y prepara los turnos que consideres aplicables.</p><ul aria-label="Áreas del expediente">{areas.map(({id,label,description})=>{const assigned=draft.selectedAreaIds.includes(id);return <li key={id}><div><h3>{label}</h3>{mode==='PRACTICE'&&description&&<p>{description}</p>}</div><button type="button" className="desk-button" aria-label={label+(mode==='PRACTICE'&&description?' '+description:'')} aria-pressed={assigned} disabled={locked} onClick={()=>onDraftChange({selectedAreaIds:assigned?draft.selectedAreaIds.filter(item=>item!==id):[...draft.selectedAreaIds,id]})}>{assigned?'Preparado':'Preparar turno'}</button></li>;})}</ul></details></div>
   <aside className="routing-tray" tabIndex={-1} aria-label={submitted?'Actuación de Turnado':'Bandeja de turnos preparados'}><h2>{submitted?'Turnos registrados':'Turnos preparados'}</h2><p>{selected.length} {selected.length===1?'asignación':'asignaciones'} · {submitted?'Solo lectura':'Borrador modificable'}</p>{selected.length?<ul aria-label={submitted?'Turnos registrados':'Turnos preparados'}>{selected.map(({id,label})=><li key={id}><strong>{label}</strong>{!locked&&<button type="button" className="desk-button desk-button--quiet" aria-label={`Retirar turno: ${label}`} onClick={()=>onDraftChange({selectedAreaIds:draft.selectedAreaIds.filter(item=>item!==id)})}>Retirar</button>}</li>)}</ul>:<p>No hay turnos preparados. Utiliza el directorio para agregar áreas.</p>}{!submitted&&children}{submitted&&<button type="button" className="desk-button" onClick={onReturnToOffice}>Regresar a la oficina</button>}</aside>
  </div>
  {props.practiceFeedback&&<details className="routing-feedback"><summary>Consultar retroalimentación de Práctica</summary>{props.practiceFeedback}</details>}
  <DecisionReviewDialog dialogRef={dialog} titleId="routing-confirm-title" introduction="Revisa las áreas y asignaciones de tu borrador. El resumen no indica si son correctas." notice={mode==='EVALUATION'?'En Evaluación, el registro es irreversible. La retroalimentación se presenta al finalizar. Este turno es sintético y no se envía a una unidad real.':'Confirma el registro de los turnos preparados. Este turno es sintético y no se envía a una unidad real.'} summary={[{label:'Áreas seleccionadas',values:selected.map(area=>area.label)}]} editNames={['turnos']} onEdit={()=>{editing.current=true;dialog.current?.close();locateDirectory();}} onClose={()=>{if(!editing.current)root.current?.querySelector<HTMLButtonElement>('button[type=submit]')?.focus();editing.current=false;}} onConfirm={()=>{if(ready){confirmed.current=true;dialog.current?.close();root.current?.querySelector('form')?.requestSubmit();}}}/>
 </section>;
}
