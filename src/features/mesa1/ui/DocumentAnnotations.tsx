import { useEffect, useRef, useState, type RefObject } from 'react';

interface Annotation {
 readonly id: number;
 readonly quote: string;
 readonly note: string;
 readonly range: Range;
}

interface HighlightRegistryLike {
 set: (name: string, highlight: unknown) => void;
 delete: (name: string) => void;
}

interface HighlightWindow extends Window {
 readonly Highlight?: new (...ranges: Range[]) => unknown;
 readonly CSS?: { readonly highlights?: HighlightRegistryLike };
}

export function DocumentAnnotations({ documentRoot, locked = false }: { readonly documentRoot: RefObject<HTMLElement | null>; readonly locked?: boolean }): React.JSX.Element {
 const [selection, setSelection] = useState<{ readonly quote: string; readonly range: Range } | null>(null);
 const [note, setNote] = useState('');
 const [annotations, setAnnotations] = useState<readonly Annotation[]>([]);
 const nextAnnotationId = useRef(0);

 useEffect(() => {
  const updateSelection = (): void => {
   const selected = window.getSelection();
   const range = selected?.rangeCount ? selected.getRangeAt(0) : null;
   const quote = selected?.toString() ?? '';
   if (!range || range.collapsed || !quote.trim() || !documentRoot.current?.contains(range.commonAncestorContainer)) return;
   setSelection({ quote, range: range.cloneRange() });
  };
  document.addEventListener('selectionchange', updateSelection);
  return () => document.removeEventListener('selectionchange', updateSelection);
 }, [documentRoot]);

 useEffect(() => {
  const highlightWindow = window as HighlightWindow;
  const registry = highlightWindow.CSS?.highlights;
  const HighlightConstructor = highlightWindow.Highlight;
  if (registry && HighlightConstructor) {
   if (annotations.length) registry.set('dg-manual-annotation', new HighlightConstructor(...annotations.map(({ range }) => range)));
   else registry.delete('dg-manual-annotation');
  }
  return () => registry?.delete('dg-manual-annotation');
 }, [annotations]);

 const addAnnotation = (): void => {
  if (locked || !selection || !note.trim()) return;
  nextAnnotationId.current += 1;
  setAnnotations((current) => [...current, { id: nextAnnotationId.current, quote: selection.quote, note: note.trim(), range: selection.range }]);
  setSelection(null);
  setNote('');
  window.getSelection()?.removeAllRanges();
 };

 return <section className="golden-annotations" aria-label="Anotaciones personales">
  <h3>Análisis personal</h3>
  <p>Selecciona un fragmento del documento, escribe tu nota y márcalo para consultarlo mientras revisas el expediente.</p>
  <label htmlFor="golden-annotation-note">Nota propia sobre el fragmento</label>
  <textarea id="golden-annotation-note" value={note} disabled={locked} onChange={(event) => setNote(event.target.value)} rows={2} />
  <button type="button" disabled={locked || !selection || !note.trim()} onClick={addAnnotation}>Anotar fragmento seleccionado</button>
  {selection && <p className="golden-annotations__selection" role="status">Fragmento seleccionado: “{selection.quote}”</p>}
  {annotations.length > 0 && <ul aria-label="Mis anotaciones">
   {annotations.map(({ id, quote, note: annotationNote }) => <li key={id}>
    <blockquote>{quote}</blockquote><label htmlFor={`golden-annotation-${id}`}>Mi nota</label><textarea id={`golden-annotation-${id}`} value={annotationNote} disabled={locked} onChange={(event) => setAnnotations((current) => current.map((item) => item.id === id ? { ...item, note: event.target.value } : item))} rows={2} />
    <button type="button" aria-label={`Quitar anotación: ${quote}`} disabled={locked} onClick={() => setAnnotations((current) => current.filter((item) => item.id !== id))}>Quitar marca</button>
   </li>)}
  </ul>}
 </section>;
}
