import { useRef, useState } from 'react';
import { payroll } from './payroll';
import { initialState, intervene, register, undo } from './state';
import './testado.css';

export function TestadoDesk({ onBack }: { readonly onBack: () => void }): React.JSX.Element {
 const [opened,setOpened]=useState(false);
 const [state,setState]=useState(initialState);
 const [pen,setPen]=useState(false);
 const [zoom,setZoom]=useState(100);
 const [review,setReview]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const reviewButton=useRef<HTMLButtonElement>(null);
 const locked=state.record !== null;
 if(!opened) return <main className="testado"><button onClick={onBack}>Volver a Defensor Garante</button><h1>Mesa de Testado</h1><p>Expediente sintético · Familiarización documental</p><h2>Recibo de Nómina</h2><p>Intervén el documento con el Plumón y revisa tus actuaciones antes de registrarlas. Puedes volver a mostrar cualquier campo antes del registro.</p><p>No se evalúa la corrección jurídica. El registro sólo se conserva mientras esta mesa esté abierta; recargar o salir lo descarta.</p><button onClick={()=>setOpened(true)}>Abrir expediente de Nómina</button></main>;
 return <main className="testado">
  <header><div><p>Defensor Garante · Testado formativo</p><h1>Recibo de Nómina</h1><p>REC-2026-004512 · {locked?'Registrado · Sólo lectura':'En intervención · Borrador'}</p></div><button onClick={onBack}>Salir de Testado</button></header>
  <p className="testado-notice">Documento sintético. Registro formativo de actuaciones, sin valoración jurídica ni certificación. No es una herramienta de eliminación segura de datos. Al salir o recargar se descarta esta sesión.</p>
  <nav aria-label="Herramientas de Testado">
   <button aria-pressed={pen} disabled={locked} onClick={()=>setPen(p=>!p)}>Plumón de Testado {pen?'activo':'inactivo'}</button>
   <button disabled={locked||!state.history.length} onClick={()=>setState(undo)}>Deshacer intervención</button>
   <button onClick={()=>setZoom(z=>Math.max(80,z-10))} aria-label="Reducir texto">A−</button>
   <span aria-live="polite">{zoom}%</span><button onClick={()=>setZoom(z=>Math.min(160,z+10))} aria-label="Ampliar texto">A+</button>
   <button onClick={()=>setZoom(100)}>Restablecer lectura</button>
  </nav>
  <p role="status">{locked?'Registro confirmado. Consulta el documento sin modificarlo.':pen?'Plumón activo: pulsa un campo para alternar su intervención. Usa Tab y Enter o Espacio con teclado.':'Activa el Plumón para intervenir. Los campos tienen borde punteado y nombre accesible.'}</p>
  <div className="testado-workspace">
   <article className="testado-paper" aria-label="Documento completo de Nómina" style={{fontSize:zoom+'%'}}>
    <header><h2>RECIBO DE NÓMINA</h2><p>Documento de ejercicio · Datos ficticios</p></header>
    <p>Folio: REC-2026-004512</p><p>Periodo: 2ª Quincena Mayo 2026 · Fecha: 31 de mayo de 2026</p>
    <dl>{payroll.map(field=><div key={field.id}><dt>{field.label}</dt><dd><button data-field-id={field.id} aria-label={field.label} aria-pressed={state.marked.includes(field.id)} disabled={locked||!pen} onClick={()=>setState(s=>intervene(s,[field.id]))}>
     {field.kind==='image' ? <span className="testado-image"><svg role="img" aria-label="Firma ficticia de ejercicio" viewBox="0 0 240 45"><text x="8" y="30" fontFamily="cursive" fontStyle="italic" fontSize="23">{field.value}</text></svg></span>:<span>{field.value}</span>}
     {state.marked.includes(field.id)&&<span className="testado-overlay">[{field.label}] · Intervenido</span>}
    </button></dd></div>)}</dl>
    <footer>Documento sintético de aprendizaje. Los bordes indican campos manipulables y no criterios jurídicos.</footer>
   </article>
   <aside aria-label="Resumen de intervenciones"><h2>{locked?'Registro de actuaciones':'Mis intervenciones'}</h2><p>{state.marked.length} campos intervenidos · {payroll.length-state.marked.length} visibles</p><ul>{payroll.filter(f=>state.marked.includes(f.id)).map(f=><li key={f.id}>{f.label}</li>)}</ul>
   <p>Ninguna selección se considera correcta o incorrecta.</p>
   {!locked&&<button ref={reviewButton} onClick={()=>{setReview(true);dialog.current?.showModal();}}>Revisar intervenciones</button>}
   {locked&&<><p>✓ Actuación registrada</p><button onClick={()=>setReview(r=>!r)}>{review?'Ocultar':'Consultar'} registro</button>{review&&<p>Campos registrados: {state.record?.marked.map(id=>payroll.find(f=>f.id===id)?.label).join(', ')||'Ninguno'}. El documento permanece en solo lectura.</p>}</>}
   </aside>
  </div>
  <dialog ref={dialog} aria-labelledby="testado-confirm-title" onClose={()=>{setReview(false);reviewButton.current?.focus();}}>
   <h2 id="testado-confirm-title">Revisión previa al registro</h2><p>Revisa las actuaciones. Confirmar bloquea esta sesión. No implica validación jurídica.</p>
   <ul>{payroll.map(f=><li key={f.id}>{f.label}: {state.marked.includes(f.id)?'Intervenido':'Visible'}</li>)}</ul>
   <button onClick={()=>dialog.current?.close()}>Seguir interviniendo</button>
   <button onClick={()=>{setState(register);setPen(false);dialog.current?.close();}}>Confirmar registro formativo</button>
  </dialog>
 </main>;
}
