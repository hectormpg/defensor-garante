import { UG_CASE_BANK } from '../domain/ugCaseBank';
import type { UGCaseBankEntry, UGCaseFolio, UGCaseMesaId, UGCaseProgressStatus } from '../domain/ugCaseBankTypes';
import type { UGCaseProgressRecord } from '../persistence/caseBankProgressStore';
import './caseBankSelector.css';

export interface CaseBankSelectorProps {
  readonly progressByFolio: Readonly<Record<UGCaseFolio, UGCaseProgressRecord>>;
  readonly onOpenCase: (entry: UGCaseBankEntry) => void;
  readonly onOpenMesa1ForCase: (entry: UGCaseBankEntry) => void;
}

const STATUS_LABELS: Readonly<Record<UGCaseProgressStatus, string>> = {
  NOT_STARTED: 'Sin iniciar',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Concluido',
};

const MESA_LABELS: Readonly<Record<UGCaseMesaId, string>> = {
  MESA1: 'Mesa 1',
  MESA2: 'Mesa 2',
  MESA3: 'Mesa 3',
};

export function CaseBankSelector({
  progressByFolio,
  onOpenCase,
  onOpenMesa1ForCase,
}: CaseBankSelectorProps): React.JSX.Element {
  const completedCount = UG_CASE_BANK.filter((entry) => progressByFolio[entry.folio]?.status === 'COMPLETED').length;

  return (
    <section
      className="ug-casebank"
      data-testid="ug-casebank-selector"
      aria-labelledby="ug-casebank-heading"
    >
      <div className="ug-casebank__header">
        <div>
          <span className="ug-casebank__eyebrow">BANCO DE EXPEDIENTES UG · HECHOS FIJOS</span>
          <h2 id="ug-casebank-heading">Selector de Expedientes Longitudinales</h2>
          <p>
            Elige un expediente con hechos procesales fijados para deducir la clasificación, deliberar en Comité UG o
            sustanciar el recurso ante la Autoridad Garante.
          </p>
        </div>
        <div className="ug-casebank__counter" data-testid="ug-casebank-counter">
          <span>EXPEDIENTES CONCLUIDOS</span>
          <strong>
            {completedCount}/{UG_CASE_BANK.length}
          </strong>
        </div>
      </div>

      <div className="ug-casebank__grid">
        {UG_CASE_BANK.map((entry) => {
          const progress = progressByFolio[entry.folio];
          const status: UGCaseProgressStatus = progress?.status ?? 'NOT_STARTED';
          const statusClass =
            status === 'COMPLETED' ? 'is-completed' : status === 'IN_PROGRESS' ? 'is-in-progress' : 'is-new';
          const actionVerb =
            status === 'COMPLETED' ? 'Revisar' : status === 'IN_PROGRESS' ? 'Continuar' : 'Abrir';
          const includesMesa1 = entry.mesasInvolved.includes('MESA1');

          return (
            <article
              key={entry.folio}
              className="ug-casebank-card"
              data-testid={`ug-case-card-${entry.folio}`}
              data-case-status={status}
            >
              <div className="ug-casebank-card__top">
                <span className="ug-casebank-card__folio">{entry.folio}</span>
                <span
                  className={`ug-casebank-card__status ${statusClass}`}
                  data-testid={`ug-case-status-${entry.folio}`}
                >
                  {STATUS_LABELS[status]}
                </span>
              </div>

              <h3>{entry.shortTitle}</h3>
              <p className="ug-casebank-card__topic">{entry.topic}</p>
              <p className="ug-casebank-card__summary">{entry.summary}</p>

              <div className="ug-casebank-card__route" aria-label={`Recorrido del expediente ${entry.folio}`}>
                <span className="ug-casebank-card__route-label">Recorrido:</span>
                <span>{entry.mesasInvolved.map((mesaId) => MESA_LABELS[mesaId]).join(' → ')}</span>
              </div>

              <ul className="ug-casebank-card__chips" aria-label={`Temas de ${entry.folio}`}>
                {entry.normativeCriteria.map((criterion) => (
                  <li key={criterion}>{criterion}</li>
                ))}
              </ul>

              {progress?.lastSummary && (
                <p className="ug-casebank-card__progress-note">{progress.lastSummary}</p>
              )}

              <div className="ug-casebank-card__actions">
                <button
                  type="button"
                  className="ug-casebank-card__primary"
                  data-testid={`open-case-${entry.folio}`}
                  onClick={() => onOpenCase(entry)}
                >
                  {actionVerb} expediente {entry.folio} →
                </button>
                {includesMesa1 && (
                  <button
                    type="button"
                    className="ug-casebank-card__secondary"
                    onClick={() => onOpenMesa1ForCase(entry)}
                  >
                    Oficina 3D (Mesa 1)
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
