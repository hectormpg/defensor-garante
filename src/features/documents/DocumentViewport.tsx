import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import './documentViewport.css';

/** Shared viewport behaviour extracted from the approved Testado desk. */
export function useDocumentViewport() {
  const [zoom, setZoom] = useState(100);
  const [pageView, setPageView] = useState<'page' | 'width'>('page');
  const stageRef = useRef<HTMLElement>(null);
  const documentRef = useRef<HTMLElement>(null);
  const fitPage = (): void => {
    const documentElement = documentRef.current;
    const stage = stageRef.current;
    if (!documentElement || !stage) return;
    const minimumScale = window.matchMedia('(max-width: 700px)').matches ? 100 : 90;
    const currentScale = Number.parseFloat(window.getComputedStyle(documentElement).zoom || '1');
    const naturalHeight = documentElement.getBoundingClientRect().height / currentScale;
    const room = Math.max(360, window.innerHeight - stage.getBoundingClientRect().top - 28);
    setZoom(Math.max(minimumScale, Math.min(100, Math.floor((room / naturalHeight) * 100))));
    setPageView('page');
  };
  useLayoutEffect(() => {
    if (pageView === 'page') fitPage();
    const handleResize = (): void => { if (pageView === 'page') fitPage(); };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [pageView]);
  return { zoom, setZoom, pageView, setPageView, stageRef, documentRef, fitPage };
}

export function DocumentViewport({ stageRef, label, pageLabel, children }: {
  readonly stageRef: RefObject<HTMLElement | null>;
  readonly label: string;
  readonly pageLabel: string;
  readonly children: ReactNode;
}): React.JSX.Element {
  return <section className="document-stage" aria-label="Superficie de trabajo documental" ref={stageRef}>
    <div className="document-stage__label"><span>{label}</span><span>{pageLabel}</span></div>
    {children}
  </section>;
}

export function DocumentViewControls({ view }: { readonly view: ReturnType<typeof useDocumentViewport> }): React.JSX.Element {
  return <>
    <button className="desk-icon-button" type="button" aria-label="Reducir zoom" onClick={() => { view.setPageView('width'); view.setZoom(value => Math.max(70, value - 10)); }}>−</button>
    <output className="desk-zoom" aria-live="polite">{view.zoom}%</output>
    <button className="desk-icon-button" type="button" aria-label="Aumentar zoom" onClick={() => { view.setPageView('width'); view.setZoom(value => Math.min(140, value + 10)); }}>+</button>
    <button className={`desk-tool desk-tool--text${view.pageView === 'page' ? ' is-selected' : ''}`} type="button" aria-pressed={view.pageView === 'page'} aria-label="Ajustar a página" onClick={view.fitPage}>Ajustar página</button>
    <button className={`desk-tool desk-tool--text${view.pageView === 'width' ? ' is-selected' : ''}`} type="button" aria-pressed={view.pageView === 'width'} aria-label="Ajustar al ancho" onClick={() => { view.setPageView('width'); view.setZoom(100); }}>Ajustar ancho</button>
  </>;
}
