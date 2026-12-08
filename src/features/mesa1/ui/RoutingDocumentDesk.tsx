import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { RoutingTaskProps } from './RoutingTask';
import { orderMesa1CaseOptions } from '../content/caseVariants/structuredOptions';
import { DocumentViewport, useDocumentViewport } from '../../documents/DocumentViewport';
import { DecisionReviewDialog } from '../../documents/DecisionReviewDialog';
import { isSearchEvidenceDocument } from './isSearchEvidenceDocument';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import { getUGDisplayAreaLabel } from './ugAreaDisplayLabels';
import { UG_COMMON_AREAS } from '../../training/domain/trainingProfile';
import { hasSyntheticPrefix, stripSyntheticPrefix } from './documentPresentation';
import './receptionDocumentDesk.css';
import './routingDocumentDesk.css';
import './mesa1DeskChassis.css';

const DEFAULT_UG_CATALOG_AREAS: readonly string[] = Object.freeze([
  'Oficina de la Abogada General',
  'Secretaría General',
  'Dirección de Infraestructura y Sustentabilidad Universitaria',
  'División de Derecho, Política y Gobierno (Campus Guanajuato)',
  'Patronato de la Universidad de Guanajuato',
]);

function normalizeSearchText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

function readStoredCatalogAreas(storageKey: string): readonly string[] {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return [];
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function writeStoredCatalogAreas(storageKey: string, items: readonly string[]): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (items.length === 0) window.sessionStorage.removeItem(storageKey);
    else window.sessionStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Ignore storage write errors in restricted contexts
  }
}

export function RoutingDocumentDesk({ children, ...props }: RoutingTaskProps & { readonly children: ReactNode }): React.JSX.Element {
 const {variant,draft,locked,submitted,mode,onDraftChange,onReturnToOffice}=props;
 const view=useDocumentViewport();
 const root=useRef<HTMLElement>(null);
 const directory=useRef<HTMLDetailsElement>(null);
 const toolbar=useRef<HTMLElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const confirmed=useRef(false);
 const editing=useRef(false);
 const areas=orderMesa1CaseOptions(variant.options.areas,props.seed??0,variant.caseDefinition.caseId,'areas').map(area=>({...area,label:getUGDisplayAreaLabel(area.id,area.label)}));
 const selected=areas.filter(area=>draft.selectedAreaIds.includes(area.id));
 const ready=selected.length>0&&!locked;
 const prior=props.receptionDecision?.selectedValue as {requestedInformationIds?:readonly string[];clarificationAssessment?:string;competence?:string;alreadyPublic?:string}|undefined;
 const reception=[
  {label:'Información solicitada',value:variant.requestedInformationOptions.filter(item=>prior?.requestedInformationIds?.includes(item.id)).map(item=>item.label).join('; ')},
  {label:'Aclaración',value:variant.options.clarification.find(item=>item.id===prior?.clarificationAssessment)?.label},
  {label:'Competencia',value:variant.options.competence.find(item=>item.id===prior?.competence)?.label},
  {label:'Publicación',value:variant.options.publication.find(item=>item.id===prior?.alreadyPublic)?.label},
 ];
 const [catalogQuery, setCatalogQuery] = useState('');
 const catalogStorageKey = `dg:turnado-ug-catalog:${variant.caseDefinition.caseId}:${mode}:${props.seed ?? 0}`;
 const [selectedCatalogAreas, setSelectedCatalogAreas] = useState<readonly string[]>(() => readStoredCatalogAreas(catalogStorageKey));
 useEffect(() => {
  setSelectedCatalogAreas(readStoredCatalogAreas(catalogStorageKey));
 }, [catalogStorageKey]);
 const toggleCatalogArea = (unitName: string): void => {
  if (locked) return;
  setSelectedCatalogAreas(current => {
   const next = current.includes(unitName) ? current.filter(item => item !== unitName) : [...current, unitName];
   writeStoredCatalogAreas(catalogStorageKey, next);
   return next;
  });
 };
 const totalSelectedCount = selected.length + selectedCatalogAreas.length;
 const caseAreaLabels = useMemo(() => new Set(areas.map(area => normalizeSearchText(area.label))), [areas]);
 const visibleUgCatalog = useMemo(() => {
  const query = normalizeSearchText(catalogQuery.trim());
  if (!query) return DEFAULT_UG_CATALOG_AREAS.filter(area => !caseAreaLabels.has(normalizeSearchText(area)));
  return UG_COMMON_AREAS.filter(area => !caseAreaLabels.has(normalizeSearchText(area)) && normalizeSearchText(area).includes(query));
 }, [catalogQuery, caseAreaLabels]);
 const locateDirectory=()=>{if(directory.current){directory.current.open=true;const summary=directory.current.querySelector<HTMLElement>('summary');summary?.focus({preventScroll:true});summary?.scrollIntoView({block:'nearest'});}};
 const locateDocument=()=>{view.documentRef.current?.focus({preventScroll:true});view.documentRef.current?.scrollIntoView({block:'start'});};
 useEffect(()=>{const element=toolbar.current;if(!element)return;const measure=()=>root.current?.style.setProperty('--routing-tools-height',`${element.getBoundingClientRect().height}px`);measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect();},[]);
 const locateTray=()=>{const tray=root.current?.querySelector<HTMLElement>('.routing-tray');if(tray){tray.focus({preventScroll:true});tray.scrollIntoView({block:'nearest'});}};
 useEffect(()=>{if(submitted)root.current?.querySelector<HTMLElement>('.routing-receipt')?.focus();},[submitted]);
 return <section ref={root} className="reception-desk mesa1-task routing-desk" data-testid="routing-document-desk" data-point-id="AREA_DIRECTORY" aria-label="Identificar áreas para turnado" onSubmitCapture={event=>{
  if(confirmed.current){confirmed.current=false;return;}
  event.preventDefault();event.stopPropagation();
  if(ready){dialog.current?.showModal();dialog.current?.focus();}
 }}>
  <header className="reception-desk__header"><div className="reception-desk__brand"><span aria-hidden="true">DG</span><div>DEFENSOR GARANTE<strong>Mesa 1 · Turnado</strong></div></div><div><h1>Directorio y Turnado</h1><p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>{mode==='EVALUATION'?'Expediente activo':'Expediente de práctica'} <strong>{variant.caseDefinition.title}</strong> <HelpTooltip {...UG_HELP_GLOSSARY.TURNADO} /></p></div><button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}><span aria-hidden="true">← </span>Volver a la oficina</button></header>
  <p className="reception-desk__instruction">Selecciona las áreas competentes en el directorio y confirma el turno.</p>
  <nav ref={toolbar} className="routing-tools" aria-label="Herramientas de Turnado"><div className="routing-tools__navigation"><button type="button" className="desk-tool" onClick={locateDirectory}>Abrir directorio</button><button type="button" className="desk-tool" aria-label="Consultar expediente" onClick={locateDocument}>Expediente</button><button type="button" className="desk-tool" aria-label={`Consultar bandeja · ${totalSelectedCount}`} onClick={locateTray}>Bandeja · {totalSelectedCount}</button><output className="routing-assignment-status" aria-live="polite">{totalSelectedCount} {submitted?'registrada':'preparada'}{totalSelectedCount===1?'':'s'} · {submitted?'Solo lectura':'Borrador'}</output></div></nav>
  {submitted&&<section className="reception-desk__receipt routing-receipt" tabIndex={-1}><h2>Turnado registrado</h2><p role="status" data-decision-point-id="mesa1-area-routing">{mode==='EVALUATION'?'Respuesta registrada':'Decisión registrada en el expediente de práctica.'}</p><p>Los turnos quedaron asentados en el expediente. Puedes regresar a la oficina para continuar en Archivo.</p></section>}
  <div className="routing-workspace">
   <div className="routing-documents"><DocumentViewport stageRef={view.stageRef} label="EXPEDIENTE EN CONSULTA" pageLabel="SOLICITUD Y ANTECEDENTES"><article ref={view.documentRef} tabIndex={-1} className="reception-document reception-document--width mesa1-task__case ug-paper-sheet" aria-label="Hechos para valorar el turnado"><span className="ug-paper-sheet__clip" aria-hidden="true" /><header className="ug-paper-sheet__header-row"><div><span>UNIDAD DE TRANSPARENCIA</span><h2>{variant.caseDefinition.title}</h2></div>{hasSyntheticPrefix(variant.caseDefinition.narrative) && <span className="ug-paper-sheet__seal">MATERIAL FICTICIO DE PRÁCTICA<span className="sr-only"> · SIN VALIDEZ OFICIAL</span></span>}</header><h3>Solicitud recibida</h3><p>{stripSyntheticPrefix(variant.caseDefinition.narrative)}</p>{variant.caseDefinition.documents.filter(document=>props.showSearchEvidence!==false||!isSearchEvidenceDocument(document.documentId)).map(document=><section className="mesa1-task__document" key={document.documentId}><h3>{document.title}</h3><p>{stripSyntheticPrefix(document.content)}</p></section>)}<section aria-label="Actuaciones previas de Recepción"><h3>Actuaciones previas de Recepción</h3>{prior?<dl className="routing-prior">{reception.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value??'Sin dato registrado'}</dd></div>)}</dl>:<p>Aún no hay una actuación de Recepción registrada para este expediente.</p>}</section></article></DocumentViewport></div>
   <div className="routing-operations" aria-label="Operaciones de Turnado">
   <details ref={directory} open className="routing-directory"><summary>Directorio institucional · {areas.length} áreas</summary><p>Examina las opciones del expediente y prepara los turnos que consideres aplicables.</p><ul aria-label="Áreas del expediente">{areas.map(({id,label,description})=>{const assigned=draft.selectedAreaIds.includes(id);const state=assigned?(submitted?'Registrada':'Preparada'):(submitted?'Sin turno':'Disponible');return <li key={id} data-state={state}><div><h3>{label}</h3><span className="routing-area-state">{state}</span>{mode==='PRACTICE'&&description&&<p>{description}</p>}</div><button type="button" className="desk-button" aria-label={label+(mode==='PRACTICE'&&description?' '+description:'')} aria-pressed={assigned} disabled={locked} onClick={()=>onDraftChange({selectedAreaIds:assigned?draft.selectedAreaIds.filter(item=>item!==id):[...draft.selectedAreaIds,id]})}>{submitted?(assigned?'Registrada':'Sin turno'):assigned?'Retirar turno':'Preparar turno'}</button></li>;})}</ul>
   <section className="routing-directory__catalog" aria-label="Catálogo oficial de unidades UG">
     <div className="routing-directory__catalog-head">
       <div>
         <strong>Catálogo oficial UG · {UG_COMMON_AREAS.length} unidades con Enlace</strong>
         <span>{catalogQuery.trim() ? `${visibleUgCatalog.length} coincidencia${visibleUgCatalog.length === 1 ? '' : 's'}` : `Vista rápida (${visibleUgCatalog.length} de ${UG_COMMON_AREAS.length}) · consulta orgánica`}</span>
       </div>
       <input type="search" className="routing-directory__search" aria-label="Buscar unidad en catálogo oficial UG" placeholder="Filtrar unidades de la UG..." value={catalogQuery} onChange={event => setCatalogQuery(event.target.value)} />
     </div>
     {visibleUgCatalog.length ? (
       <ul className="routing-directory__catalog-list" aria-label="Unidades del catálogo oficial UG">
         {visibleUgCatalog.map(unitName => {
           const assigned = selectedCatalogAreas.includes(unitName);
           const buttonText = submitted ? (assigned ? 'Registrada' : 'Sin turno') : (assigned ? 'Retirar turno' : 'Preparar turno');
           const ariaLabel = submitted ? `${unitName} (${buttonText})` : `${assigned ? 'Retirar turno' : 'Preparar turno'}: ${unitName}`;
           return (
             <li key={unitName} data-selected={assigned}>
               <span>{unitName}</span>
               <button
                 type="button"
                 className={`desk-button routing-directory__catalog-btn${assigned ? ' is-selected' : ''}`}
                 aria-label={ariaLabel}
                 aria-pressed={assigned}
                 disabled={locked}
                 onClick={() => toggleCatalogArea(unitName)}
               >
                 {buttonText}
               </button>
             </li>
           );
         })}
       </ul>
     ) : <p className="routing-directory__catalog-empty">Ninguna unidad coincide con «{catalogQuery.trim()}».</p>}
   </section>
   </details>
   <aside className="routing-tray" tabIndex={-1} aria-label={submitted?'Actuación de Turnado':'Bandeja de turnos preparados'}>{submitted&&<div className="mesa1-desk-stamp" aria-hidden="true"><span>ACTUACIÓN</span><strong>REGISTRADA</strong><small>Solo lectura</small></div>}<h2>{submitted?'Turnos registrados':'Turnos preparados'}</h2><p>{totalSelectedCount} {totalSelectedCount===1?'asignación':'asignaciones'} · {submitted?'Solo lectura':'Borrador modificable'}</p>{totalSelectedCount?<ul aria-label={submitted?'Turnos registrados':'Turnos preparados'}>{selected.map(({id,label})=><li key={id}><strong>{label}</strong>{!locked&&<button type="button" className="desk-button desk-button--quiet" aria-label={`Retirar turno: ${label}`} onClick={()=>onDraftChange({selectedAreaIds:draft.selectedAreaIds.filter(item=>item!==id)})}>Retirar</button>}</li>)}{selectedCatalogAreas.map(unitName=><li key={`ug:${unitName}`}><div><strong>{unitName}</strong><span className="routing-tray__catalog-tag">Catálogo UG</span></div>{!locked&&<button type="button" className="desk-button desk-button--quiet" aria-label={`Retirar turno: ${unitName}`} onClick={()=>toggleCatalogArea(unitName)}>Retirar</button>}</li>)}</ul>:<p>No hay turnos preparados. Utiliza el directorio para agregar áreas.</p>}{!submitted&&selected.length===0&&selectedCatalogAreas.length>0&&<p className="routing-tray__catalog-hint">Selecciona también al menos un área del expediente arriba para habilitar el registro.</p>}{!submitted&&children}{submitted&&<button type="button" className="desk-button desk-button--quiet routing-tray__secondary-return" onClick={onReturnToOffice}>Regresar a la oficina</button>}</aside></div>
  </div>
  {props.practiceFeedback&&<details className="routing-feedback"><summary>Consultar retroalimentación de Práctica</summary>{props.practiceFeedback}</details>}
  {submitted&&<div className="mesa1-desk-continue-bar" role="region" aria-label="Continuar expediente"><div className="mesa1-desk-continue-bar__copy"><strong>Turnado registrado en el expediente</strong><span>Siguiente estación disponible: Búsqueda</span></div><button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>Continuar a Búsqueda <span aria-hidden="true">→</span></button></div>}
  <DecisionReviewDialog dialogRef={dialog} titleId="routing-confirm-title" introduction="Revisa las áreas y asignaciones de tu borrador. El resumen no indica si son correctas." notice={mode==='EVALUATION'?'En Evaluación, el registro es irreversible. La retroalimentación se presenta al finalizar.':'Confirma el registro de los turnos preparados en el expediente.'} summary={[{label:'Áreas seleccionadas',values:[...selected.map(area=>area.label),...selectedCatalogAreas]}]} editNames={['turnos']} onEdit={()=>{editing.current=true;dialog.current?.close();locateDirectory();}} onClose={()=>{if(!editing.current)root.current?.querySelector<HTMLButtonElement>('button[type=submit]')?.focus();editing.current=false;}} onConfirm={()=>{if(ready){confirmed.current=true;dialog.current?.close();root.current?.querySelector('form')?.requestSubmit();}}}/>
 </section>;
}
