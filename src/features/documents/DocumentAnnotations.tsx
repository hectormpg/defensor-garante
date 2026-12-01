import { useEffect, useState, type RefObject } from 'react';

export interface DocumentAnnotation {
 readonly id: number;
 readonly quote: string;
 readonly location: string;
 readonly note: string;
 readonly relation: string;
 readonly start: number;
 readonly end: number;
}

interface HighlightRegistryLike {
 set: (name: string, highlight: unknown) => void;
 delete: (name: string) => void;
}

interface HighlightWindow extends Window {
 readonly Highlight?: new (...ranges: Range[]) => unknown;
 readonly CSS?: { readonly highlights?: HighlightRegistryLike };
}

const ANNOTATION_LOCATE_EVENT = 'dg:locate-annotation';
const relations = ['Identificación', 'Aclaración', 'Competencia', 'Publicación'];

function getLocation(range: Range, root: HTMLElement | null): string {
 const element = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
  ? range.commonAncestorContainer as Element
  : range.commonAncestorContainer.parentElement;
 const documentTitle = element?.closest('.mesa1-task__document')?.querySelector('h3')?.textContent?.trim();
 if (documentTitle) return documentTitle;
 return root?.querySelector('h2')?.textContent?.trim() ?? 'Solicitud';
}

export function restoreAnnotationRange(root: HTMLElement, annotation: Pick<DocumentAnnotation, 'start' | 'end' | 'quote'>): Range | null {
 const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
 let offset = 0;
 let start: { node: Node; offset: number } | null = null;
 let node: Node | null;
 while ((node = walker.nextNode())) {
  const length = node.textContent?.length ?? 0;
  if (!start && annotation.start >= offset && annotation.start < offset + length) start = { node, offset: annotation.start - offset };
  if (start && annotation.end <= offset + length) {
   const range = document.createRange();
   range.setStart(start.node, start.offset); range.setEnd(node, annotation.end - offset);
   return range.toString() === annotation.quote ? range : null;
  }
  offset += length;
 }
 return null;
}

export function DocumentAnnotations({ documentRoot, locked = false, allowLocateWhenLocked = false, value, onChange, onLocate }: {
 readonly allowLocateWhenLocked?: boolean;
 readonly documentRoot: RefObject<HTMLElement | null>; readonly locked?: boolean;
 readonly value?: readonly DocumentAnnotation[];
 readonly onChange?: (annotations: readonly DocumentAnnotation[]) => void;
 readonly onLocate?: (range: Range) => void;
}): React.JSX.Element {
 const [selection, setSelection] = useState<{ readonly quote: string; readonly location: string; readonly range: Range } | null>(null);
 const [note, setNote] = useState('');
 const [relation, setRelation] = useState('');
 const [localAnnotations, setLocalAnnotations] = useState<readonly DocumentAnnotation[]>([]);
 const annotations = value ?? localAnnotations;
 const setAnnotations = (update: (current: readonly DocumentAnnotation[]) => readonly DocumentAnnotation[]): void => {
  const next = update(annotations);
  if (onChange) onChange(next); else setLocalAnnotations(next);
 };
 const [supportsHighlight, setSupportsHighlight] = useState(false);

 useEffect(() => {
  const updateSelection = (): void => {
   const selected = window.getSelection();
   const range = selected?.rangeCount ? selected.getRangeAt(0) : null;
   const quote = range?.toString() ?? '';
   if (!range || range.collapsed || !quote.trim() || !documentRoot.current?.contains(range.commonAncestorContainer)) return;
   const element = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE ? range.commonAncestorContainer as Element : range.commonAncestorContainer.parentElement;
   if (element?.closest('.golden-annotations')) return;
   setSelection({ quote, location: getLocation(range, documentRoot.current), range: range.cloneRange() });
  };
  document.addEventListener('selectionchange', updateSelection);
  return () => document.removeEventListener('selectionchange', updateSelection);
 }, [documentRoot]);

 useEffect(() => {
  const highlightWindow = window as HighlightWindow;
  const registry = highlightWindow.CSS?.highlights;
  const HighlightConstructor = highlightWindow.Highlight;
  setSupportsHighlight(Boolean(registry && HighlightConstructor));
  if (registry && HighlightConstructor) {
   if (annotations.length && documentRoot.current) registry.set('dg-manual-annotation', new HighlightConstructor(...annotations.flatMap(annotation => {
    const range = restoreAnnotationRange(documentRoot.current!, annotation); return range ? [range] : [];
   })));
   else registry.delete('dg-manual-annotation');
  }
  return () => registry?.delete('dg-manual-annotation');
 }, [annotations]);

 const addAnnotation = (): void => {
  if (locked || !selection || !note.trim()) return;
  const prefix = document.createRange();
  prefix.selectNodeContents(documentRoot.current!);
  prefix.setEnd(selection.range.startContainer, selection.range.startOffset);
  const start = prefix.toString().length;
  setAnnotations((current) => [...current, { id: Math.max(0, ...current.map(item => item.id)) + 1, quote: selection.quote, location: selection.location, start, end: start + selection.quote.length, note: note.trim(), relation }]);
  setSelection(null);
  setNote('');
  setRelation('');
  window.getSelection()?.removeAllRanges();
 };

 return <section className="golden-annotations" aria-label="Bandeja de evidencias personales">
  <h2>Notas personales</h2>
  <p>{value ? 'Estas citas y notas son tuyas y se conservan durante este intento de Práctica, incluso al volver a la oficina. No se guardan al recargar ni se agregan a la decisión registrada.' : 'Estas citas y notas son tuyas y sólo se conservan mientras esta recepción está abierta. No se agregan a la decisión registrada.'}</p>
  {supportsHighlight ? <p role="status">Las marcas se muestran sobre el documento original.</p> : <p role="status">No hay resaltado del navegador disponible; la cita y su ubicación se conservan aquí y puedes volver a seleccionarla.</p>}
  {annotations.length > 0 ? <ul aria-label="Mis anotaciones">
   {annotations.map(({ id, quote, location, note: annotationNote, relation: relatedTool }) => <li key={id}>
    <blockquote>{quote}</blockquote>
    <p className="golden-annotations__location">Ubicación: {location}</p>
    <label htmlFor={`golden-annotation-${id}`}>Mi nota</label>
    <textarea id={`golden-annotation-${id}`} value={annotationNote} disabled={locked} onChange={(event) => setAnnotations((current) => current.map((item) => item.id === id ? { ...item, note: event.target.value } : item))} rows={2} />
    <label htmlFor={`golden-annotation-relation-${id}`}>Valoración relacionada</label>
    <select id={`golden-annotation-relation-${id}`} value={relatedTool} disabled={locked} onChange={(event) => setAnnotations((current) => current.map((item) => item.id === id ? { ...item, relation: event.target.value } : item))}>
     <option value="">Sin relacionar</option>
     {relations.map((item, index) => <option key={item} value={String(index)}>{item}</option>)}
    </select>
    {relatedTool && <p>Apoyo personal para: {relations[Number(relatedTool)]}</p>}
    <div className="golden-annotations__actions">
     <button type="button" aria-label={`Volver al fragmento: ${quote}`} disabled={locked && !allowLocateWhenLocked} onClick={() => {
      const annotation = annotations.find(item => item.id === id);
      const range = annotation && documentRoot.current ? restoreAnnotationRange(documentRoot.current, annotation) : null;
      if (range) { if (onLocate) onLocate(range); else window.dispatchEvent(new CustomEvent(ANNOTATION_LOCATE_EVENT, { detail: { range } })); }
     }}>Volver al fragmento</button>
     <button type="button" aria-label={`Quitar anotación: ${quote}`} disabled={locked} onClick={() => setAnnotations((current) => current.filter((item) => item.id !== id))}>Quitar anotación</button>
    </div>
   </li>)}
  </ul> : <p>Todavía no hay fragmentos guardados.</p>}
  {!(locked && allowLocateWhenLocked) && <><h3>Agregar una nota</h3>
  {selection && <p className="golden-annotations__selection" role="status"><strong>Fragmento seleccionado:</strong> “{selection.quote}” <span>Ubicación: {selection.location}</span></p>}
  <label htmlFor="golden-annotation-note">Nota propia sobre el fragmento seleccionado</label>
  <textarea id="golden-annotation-note" value={note} disabled={locked} onChange={(event) => setNote(event.target.value)} rows={2} />
  <label htmlFor="golden-annotation-relation">Relacionar nota con valoración</label>
  <select id="golden-annotation-relation" aria-label="Relacionar nota con valoración" value={relation} disabled={locked} onChange={(event) => setRelation(event.target.value)}>
   <option value="">Sin relacionar</option>
   {relations.map((item, index) => <option key={item} value={String(index)}>{item}</option>)}
  </select>
  <button type="button" disabled={locked || !selection || !note.trim()} onClick={addAnnotation}>Anotar fragmento seleccionado</button></>}
 </section>;
}
