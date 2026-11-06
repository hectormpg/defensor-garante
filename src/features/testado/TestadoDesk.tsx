import { useLayoutEffect, useRef, useState } from 'react';
import { payroll } from './payroll';
import { initialState, intervene, register, undo } from './state';
import './testado.css';

const fieldById = new Map(payroll.map((field) => [field.id, field]));

export function TestadoDesk({ onBack }: { readonly onBack: () => void }): React.JSX.Element {
  const [state, setState] = useState(initialState);
  const [pen, setPen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [review, setReview] = useState(false);
  const [pageView, setPageView] = useState<'page' | 'width'>('page');
  const dialog = useRef<HTMLDialogElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const documentRef = useRef<HTMLElement>(null);
  const locked = state.record !== null;
  const marked = new Set(state.marked);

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

  const field = (id: string): React.JSX.Element => {
    const item = fieldById.get(id);
    if (!item) throw new Error(`Unknown payroll field: ${id}`);
    const isMarked = marked.has(item.id);
    return (
      <button
        className={`payroll-field${isMarked ? ' is-marked' : ''}${item.kind === 'image' ? ' is-image' : ''}`}
        data-field-id={item.id}
        type="button"
        aria-label={item.label}
        aria-pressed={isMarked}
        aria-disabled={locked || !pen}
        disabled={locked || !pen}
        onClick={() => setState((current) => intervene(current, [item.id]))}
      >
        {item.kind === 'image' ? (
          <span className="payroll-signature" aria-label="Firma ficticia de ejercicio" role="img">
            <svg viewBox="0 0 240 45" aria-hidden="true"><text x="8" y="30">{item.value}</text></svg>
          </span>
        ) : <span className="payroll-field__value">{item.value}</span>}
        <span className="payroll-field__state">{isMarked ? 'Campo intervenido · activar para mostrar' : 'Campo manipulable'}</span>
      </button>
    );
  };

  const captureFocusAfterClose = (): void => {
    setReview(false);
    reviewButton.current?.focus();
  };

  return (
    <main className="testado">
      <header className="testado-header">
        <div className="testado-brand" aria-label="Defensor Garante, módulo formativo de Testado">
          <span className="testado-brand__mark" aria-hidden="true">DG</span>
          <div><span>DEFENSOR GARANTE</span><strong>Mesa de Testado</strong></div>
        </div>
        <div className="testado-header__case">
          <span>EXPEDIENTE DE EJERCICIO</span>
          <strong>Recibo de Nómina</strong>
          <span>REC-2026-004512 · {locked ? 'Registrado · Sólo lectura' : 'En intervención · Borrador'}</span>
        </div>
        <button className="desk-button desk-button--quiet" type="button" onClick={onBack}>Volver a la mesa</button>
      </header>

      <section className="testado-context" aria-label="Alcance del ejercicio">
        <span className="testado-context__seal" aria-hidden="true">F</span>
        <p><strong>Familiarización documental.</strong> Este expediente es sintético; el registro documenta tus actuaciones y no constituye valoración jurídica ni certificación. Los cambios se conservan sólo mientras esta sesión permanezca abierta.</p>
      </section>

      <nav className="desk-toolbar" aria-label="Herramientas de Testado">
        <div className="desk-toolbar__group" aria-label="Intervención">
          <button className={`desk-tool${pen ? ' is-active' : ''}`} aria-pressed={pen} disabled={locked} onClick={() => setPen((active) => !active)} type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 4 6 6M4 20l4.3-1 10.8-10.8a2.12 2.12 0 0 0-3-3L5.3 16 4 20Z" /></svg>
            <span>Plumón</span><small>{pen ? 'Activo' : 'Inactivo'}</small>
          </button>
          <button className="desk-tool" disabled={locked || !state.history.length} onClick={() => setState(undo)} type="button" aria-label="Deshacer intervención">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-2" /></svg><span>Deshacer</span>
          </button>
          <span className="desk-toolbar__divider" aria-hidden="true" />
          <button className="desk-icon-button" type="button" aria-label="Reducir zoom" onClick={() => { setPageView('width'); setZoom((value) => Math.max(70, value - 10)); }}>−</button>
          <output className="desk-zoom" aria-live="polite">{zoom}%</output>
          <button className="desk-icon-button" type="button" aria-label="Aumentar zoom" onClick={() => { setPageView('width'); setZoom((value) => Math.min(140, value + 10)); }}>+</button>
          <button className={`desk-tool desk-tool--text${pageView === 'page' ? ' is-selected' : ''}`} type="button" aria-pressed={pageView === 'page'} aria-label="Ajustar a página" onClick={fitPage}>Ajustar página</button>
          <button className={`desk-tool desk-tool--text${pageView === 'width' ? ' is-selected' : ''}`} type="button" aria-pressed={pageView === 'width'} aria-label="Ajustar al ancho" onClick={() => { setPageView('width'); setZoom(100); }}>Ajustar ancho</button>
        </div>
        <div className="desk-toolbar__actions">
          <span className="desk-count"><strong>{state.marked.length}</strong><span>de {payroll.length} campos intervenidos</span></span>
          {!locked ? (
            <button ref={reviewButton} className="desk-button desk-button--gold" type="button" onClick={() => { setReview(true); dialog.current?.showModal(); }}>Revisar y registrar</button>
          ) : (
            <button className="desk-button desk-button--gold" type="button" onClick={() => setReview((visible) => !visible)}>{review ? 'Ocultar registro' : 'Consultar registro'}</button>
          )}
        </div>
      </nav>

      <p className="testado-live" role="status" aria-live="polite">
        {locked ? 'Actuación registrada. El documento está en solo lectura.' : pen ? 'Plumón activo: selecciona un campo dentro del recibo. Puedes activarlo por teclado o toque.' : 'Activa Plumón para intervenir. Los campos disponibles tienen un contorno punteado.'}
      </p>

      <div className="testado-workspace">
        <section className="document-stage" aria-label="Superficie de trabajo documental" ref={stageRef}>
          <div className="document-stage__label"><span>DOCUMENTO EN INTERVENCIÓN</span><span>RECIBO · PÁGINA 1 DE 1</span></div>
          <article ref={documentRef} className={`payroll-document${pageView === 'width' ? ' payroll-document--width' : ''}`} aria-label="Recibo de Nómina sintético" style={{ '--document-zoom': zoom / 100 } as React.CSSProperties}>
            <header className="payroll-document__header">
              <div className="payroll-document__institution">
                <span className="payroll-document__wordmark">UNIVERSIDAD DE GUANAJUATO</span>
                <span>DIRECCIÓN DE RECURSOS HUMANOS</span>
                <h1>RECIBO DE NÓMINA</h1>
                <p>Comprobante de percepciones y deducciones quincenales</p>
              </div>
              <div className="payroll-document__folio">
                <span>DOCUMENTO DE EJERCICIO</span>
                <strong>REC-2026-004512</strong>
                <span>2.ª quincena · mayo 2026</span>
                <span>Régimen: sueldos y salarios</span>
              </div>
            </header>

            <section className="payroll-section" aria-labelledby="payroll-person-title">
              <div className="payroll-section__heading"><h2 id="payroll-person-title">Datos de la persona servidora pública</h2><span>Plaza de estructura</span></div>
              <div className="payroll-person-grid">
                <div className="payroll-data-cell payroll-data-cell--wide"><span>Nombre</span>{field('nom_nombre')}</div>
                <div className="payroll-data-cell payroll-data-cell--wide"><span>Cargo</span>{field('nom_cargo')}</div>
                <div className="payroll-data-cell"><span>RFC</span>{field('nom_rfc')}</div>
                <div className="payroll-data-cell"><span>CURP</span>{field('nom_curp')}</div>
                <div className="payroll-data-cell"><span>Núm. empleado / usuario</span>{field('nom_empleado')}</div>
                <div className="payroll-data-cell"><span>Cuenta / CLABE</span>{field('nom_cuenta')}</div>
              </div>
            </section>

            <section className="payroll-section" aria-labelledby="payroll-pay-title">
              <div className="payroll-section__heading"><h2 id="payroll-pay-title">Percepciones y deducciones</h2><span>Importes quincenales</span></div>
              <div className="payroll-ledger">
                <div className="payroll-ledger__column"><h3>Percepciones institucionales</h3><div className="payroll-ledger__row"><span>Sueldo base</span>{field('nom_sueldo')}</div><div className="payroll-ledger__row"><span>Compensación garantizada</span>{field('nom_compensacion')}</div></div>
                <div className="payroll-ledger__column payroll-ledger__column--deductions"><h3>Deducciones y retenciones</h3><div className="payroll-ledger__row"><span>Retención fiscal (ISR)</span>{field('nom_isr')}</div><div className="payroll-ledger__row"><span>Descuento préstamo personal</span>{field('nom_prestamo')}</div></div>
              </div>
              <div className="payroll-total"><span>Percepción neta a depositar</span>{field('nom_neto')}</div>
            </section>

            <footer className="payroll-document__footer">
              <div className="payroll-signature-block"><span>Firma de la persona servidora pública</span>{field('nom_firma')}<small>Acuse de recibo digital · representación sintética</small></div>
              <div className="payroll-document__validation">{locked && <span className="validation-stamp">REGISTRO<br />FORMATIVO<br />CONFIRMADO</span>}<p>Documento para familiarización. Los campos punteados pueden manipularse; no expresan criterios jurídicos.</p></div>
            </footer>
          </article>
        </section>

        <aside className="intervention-tray" aria-label="Bandeja de intervenciones">
          <div className="intervention-tray__heading"><span>BITÁCORA DE TRABAJO</span><h2>{locked ? 'Registro formativo' : 'Mis intervenciones'}</h2><p>{state.marked.length} {state.marked.length === 1 ? 'campo intervenido' : 'campos intervenidos'} · {payroll.length - state.marked.length} visibles</p></div>
          <p className="intervention-tray__note">La herramienta registra tus acciones. No determina su corrección jurídica.</p>
          {state.marked.length > 0 ? <ul className="intervention-list">{payroll.filter((item) => marked.has(item.id)).map((item, index) => <li key={item.id}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{item.label}</strong><small>Intervención manual</small></div><span className="intervention-list__check" aria-label="Intervenido">✓</span></li>)}</ul> : <p className="intervention-tray__empty">Aún no hay campos intervenidos.<br />Activa el Plumón para empezar.</p>}
          {locked && review && <div className="registered-note" role="status"><strong>Registro confirmado</strong><span>Consulta de sólo lectura. El borrador registrado no puede modificarse.</span></div>}
          <div className="intervention-tray__foot"><span>ESTADO DEL EXPEDIENTE</span><strong>{locked ? 'REGISTRADO' : 'EN INTERVENCIÓN'}</strong></div>
        </aside>
      </div>

      <dialog ref={dialog} className="registration-dialog" aria-labelledby="testado-confirm-title" onClose={captureFocusAfterClose}>
        <div className="registration-dialog__header"><span>CIERRE DE ACTUACIÓN</span><button className="dialog-close" aria-label="Cerrar revisión" onClick={() => dialog.current?.close()} type="button">×</button></div>
        <h2 id="testado-confirm-title">Revisión previa al registro</h2>
        <p>Confirma las actuaciones anotadas en este documento. Al registrar, la sesión quedará en sólo lectura. Este acto formativo no valida su corrección jurídica.</p>
        <div className="registration-summary"><div><span>DOCUMENTO</span><strong>Recibo de Nómina · REC-2026-004512</strong></div><div><span>CAMPOS INTERVENIDOS</span><strong>{state.marked.length} de {payroll.length}</strong></div></div>
        <ul>{payroll.map((item) => <li key={item.id}><span>{item.label}</span><strong>{marked.has(item.id) ? 'Intervenido' : 'Visible'}</strong></li>)}</ul>
        <div className="registration-dialog__actions"><button className="desk-button" onClick={() => dialog.current?.close()} type="button">Seguir trabajando</button><button className="desk-button desk-button--gold" onClick={() => { setState(register); setPen(false); dialog.current?.close(); }} type="button">Confirmar registro</button></div>
      </dialog>
    </main>
  );
}
