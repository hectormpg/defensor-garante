import { useEffect, useRef, useState, type ReactNode } from 'react';
import './goldenReception.css';

const tools = ['Identificar información', 'Valorar aclaración', 'Valorar competencia', 'Revisar publicación'];
const spaces = ['Documento', 'Herramientas', 'Notas', 'Revisión'] as const;
type Space = typeof spaces[number];
const toolNames = ['Identificación', 'Aclaración', 'Competencia', 'Publicación'];

export interface ReceptionDecisionSummaryItem {
 readonly label: string;
 readonly values: readonly string[];
}

export function GoldenReceptionDesk({ children, caseLabel = '', summary = [], mode = 'PRACTICE', submitted = false, canRegister = false }: {
 readonly children: ReactNode;
 readonly caseLabel?: string;
 readonly summary?: readonly ReceptionDecisionSummaryItem[];
 readonly mode?: 'PRACTICE' | 'EVALUATION';
 readonly submitted?: boolean;
 readonly canRegister?: boolean;
}): React.JSX.Element {
 const [tool, setTool] = useState(0);
 const [space, setSpace] = useState<Space>('Documento');
 const dialog = useRef<HTMLDialogElement>(null);
 const root = useRef<HTMLDivElement>(null);
 const form = useRef<HTMLFormElement | null>(null);
 const registerButton = useRef<HTMLButtonElement>(null);
 const toolsButton = useRef<HTMLButtonElement>(null);
 const confirmed = useRef(false);
 const [confirming, setConfirming] = useState(false);
 useEffect(() => { form.current = root.current?.querySelector('form') ?? null; }, []);
 const draftComplete = canRegister;
 const statusForTool = (index: number): string => submitted ? 'Registrada' : draftComplete ? 'Lista para revisión' : summary[index]?.values.length ? 'Con selección' : 'Pendiente';
 useEffect(() => {
  if (confirming && dialog.current && !dialog.current.open) { dialog.current.showModal(); dialog.current.focus(); }
 }, [confirming]);
 useEffect(() => {
  if (space === 'Herramientas') toolsButton.current?.focus();
 }, [space]);
 useEffect(() => {
  const locate = (event: Event): void => {
   const range = (event as CustomEvent<{ range?: Range }>).detail?.range;
   if (!range) return;
   setSpace('Documento');
   window.requestAnimationFrame(() => {
    const article = root.current?.querySelector<HTMLElement>('.mesa1-task__case');
    if (!article?.contains(range.commonAncestorContainer)) return;
    const node = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE ? range.commonAncestorContainer as Element : range.commonAncestorContainer.parentElement;
    const target = (node?.closest('p, section') ?? node) as HTMLElement | null | undefined;
    target?.setAttribute('tabindex', '-1');
    target?.setAttribute('data-annotation-focus', 'true');
    target?.focus({ preventScroll: true });
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    target?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    window.setTimeout(() => { target?.removeAttribute('data-annotation-focus'); target?.removeAttribute('tabindex'); }, 1600);
   });
  };
  window.addEventListener('dg:locate-annotation', locate);
  return () => window.removeEventListener('dg:locate-annotation', locate);
 }, []);

 const spaceKey = space === 'Documento' ? 'document' : space === 'Herramientas' ? 'tools' : space === 'Notas' ? 'notes' : 'review';
 return <div ref={root} className="golden-desk" data-tool={tool} data-space={spaceKey} data-status={submitted ? 'registered' : draftComplete ? 'ready' : 'draft'} onSubmitCapture={(event) => {
  if (confirmed.current) { confirmed.current = false; return; }
  event.preventDefault(); event.stopPropagation(); form.current = event.target as HTMLFormElement; setConfirming(true);
 }}>
  <div className="golden-desk__file-context"><strong>Expediente activo</strong><span>{caseLabel}</span></div>
  <nav className="golden-desk__spaces" aria-label="Espacios de trabajo de recepción">{spaces.map((label) => <button type="button" key={label} aria-pressed={space === label} onClick={() => setSpace(label)}>{label}</button>)}</nav>
  <button className="golden-desk__document-link" type="button" onClick={() => setSpace('Documento')}>Consultar expediente</button>
  <nav className="golden-desk__tools" aria-label="Herramientas de recepción">{tools.map((label,index) => <button type="button" key={label} ref={tool === index ? toolsButton : undefined} aria-pressed={tool === index} aria-label={`${label}: ${statusForTool(index)}`} onClick={() => setTool(index)}><span>{label}</span><small>{statusForTool(index)}</small></button>)}</nav>
  {children}
  <section className="golden-desk__review" aria-label="Revisión de valoraciones">
   <h2>Revisar decisiones</h2>
   <p>Comprueba las cuatro valoraciones. Las selecciones muestran el avance del trabajo, no si son correctas.</p>
   <ol>{summary.map(({ label, values }, index) => <li key={label}>
    <div><strong>{label}</strong><span className="golden-desk__item-status">{statusForTool(index)}</span>{values.length ? <ul>{values.map((value) => <li key={value}>{value}</li>)}</ul> : <p>Pendiente</p>}</div>
    <button type="button" aria-label={`Editar ${toolNames[index]?.toLowerCase()}`} onClick={() => { setTool(index); setSpace('Herramientas'); }}>Editar</button>
   </li>)}</ol>
   <button ref={registerButton} type="button" disabled={!draftComplete || submitted} onClick={() => form.current?.requestSubmit()}>Revisar y registrar</button>
  </section>
  <dialog ref={dialog} tabIndex={-1} onCancel={() => setConfirming(false)} onClose={() => { setConfirming(false); if (!submitted) registerButton.current?.focus(); }} aria-labelledby="golden-confirm-title">
   <h2 id="golden-confirm-title">Revisar y registrar</h2>
   <section className="golden-desk__summary" aria-label="Resumen de valoraciones">
    <h3>Resumen de valoraciones</h3>
    <p>Revisa tus selecciones. Este resumen no indica si son correctas.</p>
    <ol>{summary.map(({ label, values }, index) => <li key={label}>
     <div><strong>{label}</strong>{values.length ? <ul>{values.map((value) => <li key={value}>{value}</li>)}</ul> : <p>Pendiente</p>}</div>
     <button type="button" aria-label={`Editar ${['identificación', 'aclaración', 'competencia', 'publicación'][index]}`} onClick={() => { dialog.current?.close(); setTool(index); setSpace('Herramientas'); }}>Editar</button>
    </li>)}</ol>
   </section>
   <p>{mode === 'EVALUATION' ? 'En Evaluación, registrar es irreversible: tus decisiones quedarán bloqueadas y la retroalimentación aparecerá al finalizar.' : 'Confirma el registro de tus cuatro valoraciones.'}</p>
   <button type="button" onClick={() => { dialog.current?.close(); }}>Seguir revisando</button>
   <button type="button" onClick={() => { confirmed.current = true; dialog.current?.close(); form.current?.requestSubmit(); }}>Confirmar registro</button>
  </dialog>
 </div>;
}
