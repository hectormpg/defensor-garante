import { useRef, useState } from 'react';
import { DocumentViewport, useDocumentViewport } from './DocumentViewport';
import { hasSyntheticPrefix, stripSyntheticPrefix } from '../mesa1/ui/documentPresentation';

export interface EvidenceText {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly provenance: string;
  readonly descriptionOnly?: boolean;
}

export interface EvidenceReaderState {
  readonly openedId?: string;
  readonly comparisonId: string | null;
  readonly consultedIds: readonly string[];
}

/** A reader for already-visible texts. Availability is decided by the calling activity. */
export function EvidenceReader({ documents, children, state: retainedState, onStateChange, valuationActionLabel = 'Preparar valoración' }: { readonly documents: readonly EvidenceText[]; readonly children: React.ReactNode; readonly state?: EvidenceReaderState; readonly onStateChange?: (state: EvidenceReaderState) => void; readonly valuationActionLabel?: string }): React.JSX.Element {
  const view = useDocumentViewport();
  const [localState, setLocalState] = useState<EvidenceReaderState>(() => ({ openedId: documents[0]?.id, comparisonId: null, consultedIds: documents[0] ? [documents[0].id] : [] }));
  const state = retainedState ?? localState;
  const update = (next: EvidenceReaderState): void => { setLocalState(next); onStateChange?.(next); };
  const consulted = new Set(state.consultedIds);
  const index = useRef<HTMLElement>(null);
  const paper = documents.find(document => document.id === state.openedId) ?? documents[0];
  const compared = documents.find(document => document.id === state.comparisonId && document.id !== paper?.id);
  const inspect = (id: string): void => {
    update({ ...state, openedId: id, consultedIds: [...new Set([...state.consultedIds, id])] });
  };
  const locate = (element: HTMLElement | null): void => { element?.focus({ preventScroll: true }); element?.scrollIntoView({ block: 'start' }); };
  const renderText = (document: EvidenceText, primary: boolean) => {
    const cleanContent = stripSyntheticPrefix(document.content);
    const showSeal = hasSyntheticPrefix(document.content);
    return <article key={document.id} ref={primary ? view.documentRef : undefined} tabIndex={-1} className={`reception-document mesa1-task__case evidence-reader__paper ug-paper-sheet${view.pageView === 'width' ? ' reception-document--width' : ''}`} aria-label={primary ? 'Documento abierto' : 'Documento para comparar'} data-document-id={document.id} style={{ '--document-zoom': view.zoom / 100 } as React.CSSProperties}>
      <span className="ug-paper-sheet__clip" aria-hidden="true" />
      <header className="ug-paper-sheet__header-row">
        <div><span>{document.provenance}</span><h2>{document.title}</h2></div>
        {showSeal && <span className="ug-paper-sheet__seal">MATERIAL FICTICIO DE PRÁCTICA<span className="sr-only"> · SIN VALIDEZ OFICIAL</span></span>}
      </header>
      {document.descriptionOnly && <p className="evidence-reader__notice">Descripción incorporada al expediente. Se muestra únicamente el texto disponible.</p>}
      <p className="evidence-reader__text">{cleanContent}</p>
    </article>;
  };
  return <>
    <nav className="search-tools" aria-label="Herramientas de investigación">
      <div className="search-tools__actions"><button type="button" className="desk-tool" onClick={() => locate(index.current)}>Documentos</button><button type="button" className="desk-tool" onClick={() => locate(view.documentRef.current)}>Leer documento</button><button type="button" className="desk-tool" onClick={() => { const tray = index.current?.closest('.search-workspace')?.querySelector<HTMLElement>('.search-valuation'); locate(tray ?? null); }}>{valuationActionLabel}</button></div>
      <output aria-live="polite">{documents.filter(document => !consulted.has(document.id)).length} {documents.filter(document => !consulted.has(document.id)).length === 1 ? 'pendiente' : 'pendientes'} de consulta · {documents.length} textos disponibles</output>
    </nav>
    <div className="search-workspace">
      <div className="search-documents">
        <section ref={index} className="evidence-reader__index" tabIndex={-1} aria-label="Documentos disponibles">
          <div className="evidence-reader__index-head">
            <h2>Documentos disponibles</h2>
            <p>Selecciona un documento para leerlo o compáralo en paralelo.</p>
          </div>
          <ul>{documents.map(document => <li key={document.id}>
            <button type="button" className="evidence-reader__open" aria-pressed={document.id === paper?.id} onClick={() => inspect(document.id)}>{document.title}</button>
            <div className="evidence-reader__index-meta">
              <span>{consulted.has(document.id) ? 'Consultado' : 'Sin consultar'}</span>
              <button type="button" className="desk-button desk-button--quiet" aria-label={`Comparar: ${document.title}`} disabled={document.id === paper?.id} aria-pressed={state.comparisonId === document.id} onClick={() => update({ ...state, comparisonId: document.id, consultedIds: [...new Set([...state.consultedIds, document.id])] })}>Comparar</button>
            </div>
          </li>)}</ul>
        </section>
        <DocumentViewport stageRef={view.stageRef} label="EXPEDIENTE EN CONSULTA" pageLabel={compared ? 'COMPARACIÓN DOCUMENTAL' : 'TEXTO DEL EXPEDIENTE'}>
          <div className={`evidence-reader__papers${compared ? ' is-comparing' : ''}`}>{paper && renderText(paper, true)}{compared && renderText(compared, false)}</div>
        </DocumentViewport>
        {compared && <button type="button" className="desk-button" onClick={() => update({ ...state, comparisonId: null })}>Cerrar comparación</button>}
      </div>
      <div className="search-operations">
        {children}
      </div>
    </div>
  </>;
}
