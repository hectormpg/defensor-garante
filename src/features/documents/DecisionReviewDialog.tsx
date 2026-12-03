import type { ReactNode, RefObject } from 'react';

export interface DecisionSummaryItem {
  readonly label: string;
  readonly values: readonly string[];
}

export function DecisionReviewDialog({ dialogRef, summary, editNames, onEdit, onConfirm, onClose, children, introduction = 'Comprueba tus cuatro valoraciones antes de registrar. Este resumen muestra tus selecciones, no su corrección.', notice = 'Se registrará la actuación con las reglas existentes del expediente. Las citas y notas personales no forman parte de la decisión.', titleId = 'reception-confirm-title' }: {
  readonly children?: ReactNode;
  readonly introduction?: string;
  readonly notice?: string;
  readonly titleId?: string;
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly summary: readonly DecisionSummaryItem[];
  readonly editNames: readonly string[];
  readonly onEdit: (index: number) => void;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}): React.JSX.Element {
  return <dialog ref={dialogRef} className="document-review" tabIndex={-1} aria-labelledby={titleId} onClose={onClose}>
    <div className="document-review__banner" aria-hidden="true">
      <span>UNIDAD DE TRANSPARENCIA · MESA 1</span>
      <span>ACTUACIÓN EN REVISIÓN</span>
    </div>
    <h2 id={titleId}>Revisar y registrar</h2>
    <p>{introduction}</p>
    <ol aria-label="Resumen de valoraciones">{summary.map(({ label, values }, index) => <li key={label}>
      <div><strong>{label}</strong>{values.length ? <ul>{values.map(value => <li key={value}>{value}</li>)}</ul> : <p>Pendiente</p>}</div>
      <button type="button" className="desk-button desk-button--quiet" aria-label={`Editar ${editNames[index]}`} onClick={() => onEdit(index)}>Editar</button>
    </li>)}</ol>
    {children && <div className="document-review__content">{children}</div>}
    <p>{notice}</p>
    <div className="document-review__actions">
      <button type="button" className="desk-button" onClick={() => dialogRef.current?.close()}>Seguir revisando</button>
      <button type="button" className="desk-button desk-button--gold" onClick={onConfirm}>Confirmar registro</button>
    </div>
  </dialog>;
}
