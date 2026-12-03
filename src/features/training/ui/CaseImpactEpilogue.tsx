import type { UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import { getMeritLabel, UG_CASE_IMPACT_EPILOGUES } from '../domain/trainingProfile';
import './caseImpactEpilogue.css';

export interface CaseImpactEpilogueProps {
  readonly folio: UGCaseFolio;
  readonly scorePercent: number;
}

export function CaseImpactEpilogue({
  folio,
  scorePercent,
}: CaseImpactEpilogueProps): React.JSX.Element {
  const epilogue = UG_CASE_IMPACT_EPILOGUES[folio];
  const meritLabel = getMeritLabel(scorePercent);

  return (
    <aside
      className="ug-impact-epilogue"
      data-testid="case-impact-epilogue"
      aria-label={`Impacto institucional de ${folio}`}
    >
      <div className="ug-impact-epilogue__head">
        <span className="ug-impact-epilogue__eyebrow">IMPACTO EN LA UG · {folio}</span>
        <span className="ug-impact-epilogue__merit" data-testid="case-impact-merit">
          {meritLabel} · {scorePercent}%
        </span>
      </div>
      <h4>{epilogue.headline}</h4>
      <p>{epilogue.impactText}</p>
    </aside>
  );
}
