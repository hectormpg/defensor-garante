import { useEffect, useRef, useState, type ReactNode } from 'react';
import './goldenReception.css';

const tools = ['Identificar información', 'Valorar aclaración', 'Valorar competencia', 'Revisar publicación'];
export function GoldenReceptionDesk({ children }: { readonly children: ReactNode }): React.JSX.Element {
 const [tool, setTool] = useState(0);
 const [documentOpen, setDocumentOpen] = useState(false);
 const dialog = useRef<HTMLDialogElement>(null);
 const form = useRef<HTMLFormElement | null>(null);
 const confirmed = useRef(false);
 const [confirming, setConfirming] = useState(false);
 useEffect(() => { if (confirming) dialog.current?.showModal(); }, [confirming]);
 return <div className="golden-desk" data-tool={tool} data-document={documentOpen} onSubmitCapture={(event) => {
   if (confirmed.current) { confirmed.current = false; return; }
   event.preventDefault(); event.stopPropagation(); form.current = event.target as HTMLFormElement; setConfirming(true);
 }}>
   <button className="golden-desk__document-toggle" type="button" aria-expanded={documentOpen} onClick={() => setDocumentOpen(!documentOpen)}>{documentOpen ? 'Cerrar documento' : 'Abrir solicitud y documentos'}</button>
   <nav className="golden-desk__tools" aria-label="Herramientas de recepción">{tools.map((label,index) => <button type="button" key={label} aria-pressed={tool === index} onClick={() => setTool(index)}>{label}</button>)}</nav>
   {children}
   <dialog ref={dialog} onCancel={() => setConfirming(false)} onClose={() => setConfirming(false)} aria-labelledby="golden-confirm-title">
     <h2 id="golden-confirm-title">Registrar en el expediente</h2>
     <p>Confirma el envío de tus cuatro valoraciones. En Evaluación, las decisiones registradas quedan bloqueadas y la retroalimentación aparece al finalizar.</p>
     <button type="button" autoFocus onClick={() => { dialog.current?.close(); }}>Seguir revisando</button>
     <button type="button" onClick={() => { confirmed.current = true; dialog.current?.close(); form.current?.requestSubmit(); }}>Confirmar registro</button>
   </dialog>
 </div>;
}
