import type { RefObject } from 'react';

export interface DecisionSummaryItem {
  readonly label: string;
  readonly values: readonly string[];
}

export function DecisionReviewDialog({ dialogRef, summary, editNames, onEdit, onConfirm, onClose }: {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly summary: readonly DecisionSummaryItem[];
  readonly editNames: readonly string[];
  readonly onEdit: (index: number) => void;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}): React.JSX.Element {
  return <dialog ref={dialogRef} className="document-review" tabIndex={-1} aria-labelledby="reception-confirm-title" onClose={onClose}>
    <h2 id="reception-confirm-title">Revisar y registrar</h2>
    <p>Comprueba tus cuatro valoraciones antes de registrar. Este resumen muestra tus selecciones, no su corrección.</p>
    <ol aria-label="Resumen de valoraciones">{summary.map(({ label, values }, index) => <li key={label}>
      <div><strong>{label}</strong>{values.length ? <ul>{values.map(value => <li key={value}>{value}</li>)}</ul> : <p>Pendiente</p>}</div>
      <button type="button" className="desk-button desk-button--quiet" aria-label={`Editar ${editNames[index]}`} onClick={() => onEdit(index)}>Editar</button>
    </li>)}</ol>
    <p>Se registrará la actuación con las reglas existentes del expediente. Las citas y notas personales no forman parte de la decisión.</p>
    <div className="document-review__actions">
      <button type="button" className="desk-button" onClick={() => dialogRef.current?.close()}>Seguir revisando</button>
      <button type="button" className="desk-button desk-button--gold" onClick={onConfirm}>Confirmar registro</button>
    </div>
  </dialog>;
}
