import { useEffect } from 'react';
import type { UGCaseBankEntry, UGCaseMesaId } from '../domain/ugCaseBankTypes';
import type { UGCaseProgressRecord } from '../persistence/caseBankProgressStore';

export interface CaseExpedienteConstanciaModalProps {
  readonly entry: UGCaseBankEntry;
  readonly progress: UGCaseProgressRecord;
  readonly onClose: () => void;
}

const MESA_NAMES: Readonly<Record<UGCaseMesaId, string>> = {
  MESA1: 'Mesa 1 · Unidad de Transparencia (Recepción, Turnado, Búsqueda y Salida)',
  MESA2: 'Mesa 2 · Testado de Versión Pública y Comité de Transparencia UG',
  MESA3: 'Mesa 3 · Autoridad Garante (Admisibilidad, Fondo y Cumplimiento)',
};

export function CaseExpedienteConstanciaModal({
  entry,
  progress,
  onClose,
}: CaseExpedienteConstanciaModalProps): React.JSX.Element {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const m1 = progress.mesa1Deliverable;
  const m2 = progress.mesa2Deliverable;
  const m3 = progress.mesa3Deliverable;

  const handleExportJson = (): void => {
    const payload = {
      folio: entry.folio,
      titulo: entry.title,
      recorrido: entry.mesasInvolved,
      estado: progress.status,
      concluidoEn: progress.updatedAt,
      mesa1: m1 ?? null,
      mesa2: m2 ?? null,
      mesa3: m3 ?? null,
      resumenFinal: progress.lastSummary,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `constancia-${entry.folio}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="ug-case-constancia-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="ug-case-constancia-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ug-case-constancia-title"
        data-testid={`ug-case-constancia-modal-${entry.folio}`}
      >
        <header className="ug-case-constancia-dialog__header">
          <div>
            <span className="ug-case-constancia-dialog__eyebrow">
              AUTORIDAD GARANTE · UNIVERSIDAD DE GUANAJUATO
            </span>
            <h2 id="ug-case-constancia-title">Constancia de Expediente Concluido · {entry.folio}</h2>
            <p className="ug-case-constancia-dialog__subtitle">{entry.title}</p>
          </div>
          <button
            type="button"
            className="ug-case-constancia-dialog__close"
            data-testid="ug-case-constancia-close"
            onClick={onClose}
          >
            Cerrar
          </button>
        </header>

        <div className="ug-case-constancia-dialog__body">
          <div className="ug-case-constancia-meta">
            <div>
              <span>Folio de solicitud SISAI</span>
              <strong>{entry.remisionEmail.folioSisai}</strong>
            </div>
            <div>
              <span>Oficio interno UT</span>
              <strong>{entry.remisionEmail.folioInterno}</strong>
            </div>
            <div>
              <span>Recorrido acreditado</span>
              <strong>{entry.mesasInvolved.join(' → ')}</strong>
            </div>
            <div>
              <span>Estado procesal</span>
              <strong>{progress.status === 'COMPLETED' ? 'CONCLUIDO' : 'EN CURSO'}</strong>
            </div>
          </div>

          <div className="ug-case-constancia-stages" aria-label="Historial acumulado de resoluciones por mesa">
            {entry.mesasInvolved.includes('MESA1') && (
              <article className="ug-case-constancia-stage" data-testid="constancia-stage-mesa1">
                <h3>{MESA_NAMES.MESA1}</h3>
                {m1 ? (
                  <ul>
                    <li><strong>Recepción:</strong> {m1.folioRecepcion}</li>
                    <li><strong>Unidades turnadas:</strong> {m1.unidadesTurnadas.join(', ') || 'Área competente UG'}</li>
                    <li><strong>Resultado de búsqueda:</strong> {m1.resultadoBusqueda}</li>
                    <li><strong>Oficio / sentido de salida:</strong> {m1.sentidoSalida}</li>
                    <li><strong>Dictamen / calificación:</strong> {m1.dictamen}</li>
                  </ul>
                ) : (
                  <p>Antecedente incorporado mediante expediente remitido ({entry.mesa2?.defaultMesa1Handoff.searchOutcome ?? 'Remisión inicial'}).</p>
                )}
              </article>
            )}

            {entry.mesasInvolved.includes('MESA2') && (
              <article className="ug-case-constancia-stage" data-testid="constancia-stage-mesa2">
                <h3>{MESA_NAMES.MESA2}</h3>
                {m2 ? (
                  <ul>
                    <li><strong>Sentido del Comité UG:</strong> {m2.sentidoComite}</li>
                    <li><strong>Testado / versión pública:</strong> {m2.accuracyPercent}% ({m2.redactionSummary})</li>
                    <li><strong>Acta del Comité:</strong> {m2.actaSummary}</li>
                  </ul>
                ) : (
                  <p>{progress.lastSummary ?? 'Acuerdo del Comité de Transparencia registrado.'}</p>
                )}
              </article>
            )}

            {entry.mesasInvolved.includes('MESA3') && (
              <article className="ug-case-constancia-stage" data-testid="constancia-stage-mesa3">
                <h3>{MESA_NAMES.MESA3}</h3>
                {m3 ? (
                  <ul>
                    <li><strong>Admisibilidad:</strong> {m3.admisibilidad}</li>
                    <li><strong>Resolución de fondo:</strong> {m3.sentidoResolucion}</li>
                    <li><strong>Medidas de cumplimiento:</strong> {m3.medidasCumplimiento}</li>
                    <li><strong>Dictamen final:</strong> {m3.dictamenFinal}</li>
                  </ul>
                ) : (
                  <p>{progress.lastSummary ?? 'Resolución de Autoridad Garante pendiente o registrada.'}</p>
                )}
              </article>
            )}
          </div>
        </div>

        <footer className="ug-case-constancia-dialog__footer">
          <button
            type="button"
            className="ug-casebank-card__primary"
            onClick={() => window.print()}
          >
            Imprimir / Exportar PDF
          </button>
          <button
            type="button"
            className="ug-casebank-card__secondary"
            data-testid="ug-case-constancia-export-json"
            onClick={handleExportJson}
          >
            Exportar resumen JSON
          </button>
          <button type="button" className="ug-casebank-card__quiet" onClick={onClose}>
            Volver al tablero
          </button>
        </footer>
      </section>
    </div>
  );
}
