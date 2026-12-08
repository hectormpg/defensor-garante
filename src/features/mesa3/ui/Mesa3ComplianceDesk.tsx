import { useState } from 'react';
import type { Mesa3ComplianceFixedFacts, UGCaseFactsMode, UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import {
  APPELLANT_VIEW_DAYS,
  COMPLIANCE_EXECUTION_DAYS,
  COMPLIANCE_REPORT_DAYS,
  evaluateComplianceStage,
  SUPERIOR_REQUIREMENT_DAYS,
  type ComplianceEvaluationInput,
  type ComplianceEvaluationResult,
  type ComplianceStatusOutcome,
  type Mesa3ResolutionSense,
} from '../domain/resolutionAndComplianceEngine';
import { getProceduralClockForCaseStage } from '../../shared/domain/proceduralClock';
import { ProceduralClock } from '../../shared/ui/ProceduralClock';
import { ClockIcon } from '../../shared/ui/UgIcons';
import { CaseImpactEpilogue } from '../../training/ui/CaseImpactEpilogue';
import './mesa3Desk.css';

const COMPLIANCE_OUTCOME_LABELS: Readonly<Record<ComplianceStatusOutcome, string>> = {
  NO_COMPLIANCE_REQUIRED: 'Sin actuaciones de cumplimiento requeridas',
  AWAITING_EXECUTION_10_DAYS: `En plazo de cumplimiento (${COMPLIANCE_EXECUTION_DAYS} días hábiles)`,
  AWAITING_APPELLANT_VIEW_5_DAYS: `Pendiente vista al recurrente (${APPELLANT_VIEW_DAYS} días hábiles)`,
  COMPLIED_ARCHIVED: 'Cumplimiento verificado · Expediente archivado',
  SUPERIOR_REQUIREMENT_7_DAYS: `Requerimiento al superior jerárquico (${SUPERIOR_REQUIREMENT_DAYS} días hábiles)`,
  COERCIVE_MEASURES_AND_OIC_NOTICE: 'Medidas de apremio y vista al Órgano Interno de Control',
};

const FIXED_COMPLIANCE_OPTIONS: readonly ComplianceStatusOutcome[] = [
  'NO_COMPLIANCE_REQUIRED',
  'AWAITING_EXECUTION_10_DAYS',
  'AWAITING_APPELLANT_VIEW_5_DAYS',
  'COMPLIED_ARCHIVED',
  'SUPERIOR_REQUIREMENT_7_DAYS',
  'COERCIVE_MEASURES_AND_OIC_NOTICE',
];

export interface Mesa3ComplianceDeskProps {
  readonly caseFolio?: UGCaseFolio;
  readonly meritScorePercent?: number;
  readonly resourceFolio: string;
  readonly resolutionSense: Mesa3ResolutionSense;
  readonly factsMode?: UGCaseFactsMode;
  readonly fixedFacts?: Mesa3ComplianceFixedFacts;
  readonly initialComplianceInput?: ComplianceEvaluationInput | null;
  readonly sealedCompliance?: ComplianceEvaluationResult | null;
  readonly onRecordCompliance: (input: ComplianceEvaluationInput, result: ComplianceEvaluationResult) => void;
  readonly onBackToResolution: () => void;
  readonly onOpenFinalConstancia?: () => void;
  readonly onReturnHome: () => void;
}

export function Mesa3ComplianceDesk({
  caseFolio,
  meritScorePercent = 100,
  resourceFolio,
  resolutionSense,
  factsMode = 'FREE_LAB',
  fixedFacts,
  initialComplianceInput = null,
  sealedCompliance = null,
  onRecordCompliance,
  onBackToResolution,
  onOpenFinalConstancia,
  onReturnHome,
}: Mesa3ComplianceDeskProps): React.JSX.Element {
  const locked = Boolean(sealedCompliance);
  const isFixedFacts = factsMode === 'FIXED_FACTS' && Boolean(fixedFacts);

  const [daysSinceNotification, setDaysSinceNotification] = useState<number>(
    initialComplianceInput?.daysSinceNotification ?? 8,
  );
  const [reportSubmittedDays, setReportSubmittedDays] = useState<string>(
    initialComplianceInput?.reportSubmittedDays === null || initialComplianceInput?.reportSubmittedDays === undefined
      ? '2'
      : String(initialComplianceInput.reportSubmittedDays),
  );
  const [deliveredCompliantVersion, setDeliveredCompliantVersion] = useState<boolean>(
    initialComplianceInput?.deliveredCompliantVersion ?? true,
  );
  const [appellantViewNoticeIssued, setAppellantViewNoticeIssued] = useState<boolean>(
    initialComplianceInput?.appellantViewNoticeIssued ?? true,
  );
  const [superiorRequirementIssued, setSuperiorRequirementIssued] = useState<boolean>(
    initialComplianceInput?.superiorRequirementIssued ?? false,
  );
  const [nonCompliancePersistsAfterSuperior, setNonCompliancePersistsAfterSuperior] = useState<boolean>(
    initialComplianceInput?.nonCompliancePersistsAfterSuperiorSevenDays ?? false,
  );

  const [selectedOutcome, setSelectedOutcome] = useState<ComplianceStatusOutcome | null>(
    sealedCompliance?.outcome ?? null,
  );
  const [fixedError, setFixedError] = useState<string | null>(null);

  const buildInput = (): ComplianceEvaluationInput => ({
    resolutionSense,
    daysSinceNotification,
    reportSubmittedDays: reportSubmittedDays.trim() === '' ? null : Number(reportSubmittedDays),
    deliveredCompliantVersion,
    appellantViewNoticeIssued,
    superiorRequirementIssued,
    nonCompliancePersistsAfterSuperiorSevenDays: nonCompliancePersistsAfterSuperior,
  });

  const fixedEvaluationInput: ComplianceEvaluationInput | null =
    isFixedFacts && fixedFacts
      ? {
          ...fixedFacts.fixedInputWhenRequired,
          resolutionSense,
        }
      : null;

  const expectedFixedEvaluation = fixedEvaluationInput ? evaluateComplianceStage(fixedEvaluationInput) : null;

  const liveEvaluation =
    sealedCompliance ?? (isFixedFacts ? null : evaluateComplianceStage(buildInput()));

  const handleSealFixedCompliance = (): void => {
    if (!fixedEvaluationInput || !expectedFixedEvaluation || locked) return;
    if (!selectedOutcome) {
      setFixedError('Selecciona la determinación de cumplimiento que corresponde conforme a los plazos UG.');
      return;
    }
    if (selectedOutcome !== expectedFixedEvaluation.outcome) {
      setFixedError(
        `No corresponde a los hechos acreditados de ejecución. Revisa los plazos (10d cumplimiento, 3d informe, 5d vista, 7d superior): ${expectedFixedEvaluation.detail}`,
      );
      return;
    }
    setFixedError(null);
    onRecordCompliance(fixedEvaluationInput, expectedFixedEvaluation);
  };

  return (
    <section
      className="mesa3-desk"
      data-testid="mesa3-compliance-desk"
      aria-label="Mesa 3 · Cumplimiento y Ejecución UG"
    >
      <header className="mesa3-header">
        <div className="mesa3-brand">
          <span aria-hidden="true">AGU</span>
          <div>
            AUTORIDAD GARANTE UG
            <strong>Ejecución y Apremio</strong>
          </div>
        </div>
        <div>
          <h1>Fase 3 · Verificación de Cumplimiento</h1>
          <p className="mesa3-header__sub">
            Recurso <strong>{resourceFolio}</strong> · Sentido resuelto: <strong>{resolutionSense}</strong>
          </p>
        </div>
        <div className="mesa3-header__actions">
          <button type="button" className="mesa3-btn-quiet" onClick={onBackToResolution}>
            Ver Resolución
          </button>
          <button type="button" className="mesa3-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <ProceduralClock
        data={getProceduralClockForCaseStage({
          folio: caseFolio,
          stageKey: 'CUMPLIMIENTO_10_DIAS',
          overrideCurrentDay:
            isFixedFacts && fixedEvaluationInput
              ? fixedEvaluationInput.daysSinceNotification
              : daysSinceNotification,
        })}
        contextNote="Plazo ordinario de ejecución"
      />

      <p className="mesa3-mission-brief">
        Verifica los plazos oficiales UG ({COMPLIANCE_EXECUTION_DAYS} días cumplimiento, {COMPLIANCE_REPORT_DAYS} informe,{' '}
        {APPELLANT_VIEW_DAYS} vista, {SUPERIOR_REQUIREMENT_DAYS} superior) y registra el acuerdo.
      </p>

      <div className="mesa3-workspace">
        <div className="mesa3-sheet">
          <h2>
            <ClockIcon style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Cronograma legal de ejecución
          </h2>
          <div className="mesa3-timeline" aria-label="Plazos legales de cumplimiento UG">
            <div className="mesa3-deadline-card">
              <strong>{COMPLIANCE_EXECUTION_DAYS} d</strong>
              <span>Cumplimiento</span>
            </div>
            <div className="mesa3-deadline-card">
              <strong>{COMPLIANCE_REPORT_DAYS} d</strong>
              <span>Rendir informe</span>
            </div>
            <div className="mesa3-deadline-card">
              <strong>{APPELLANT_VIEW_DAYS} d</strong>
              <span>Vista recurrente</span>
            </div>
            <div className="mesa3-deadline-card">
              <strong>{SUPERIOR_REQUIREMENT_DAYS} d</strong>
              <span>Superior / apremio</span>
            </div>
          </div>

          {isFixedFacts && fixedFacts ? (
            <div className="mesa3-panel" data-testid="mesa3-fixed-facts-compliance">
              <h3>Constancia de hechos de cumplimiento (Solo lectura)</h3>
              {resolutionSense !== 'MODIFICAR' && resolutionSense !== 'REVOCAR' ? (
                <p>
                  La resolución fue emitida en sentido <strong>{resolutionSense}</strong>, por lo que no impone
                  actuaciones materiales de ejecución al sujeto obligado.
                </p>
              ) : (
                <>
                  <p>{fixedFacts.timelineSummary}</p>
                  <ul className="mesa3-readonly-facts" aria-label="Hechos acreditados de ejecución">
                    {fixedFacts.factualHighlights.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ) : (
            <div className="mesa3-panel">
              <h3>Actuaciones de cumplimiento recibidas</h3>
              <label>
                Días hábiles transcurridos desde notificación de la resolución
                <input
                  type="number"
                  min={0}
                  max={45}
                  aria-label="Días desde notificación"
                  disabled={locked}
                  value={daysSinceNotification}
                  onChange={(event) => setDaysSinceNotification(Number(event.currentTarget.value))}
                />
              </label>

              <label>
                Día en que el sujeto obligado rindió informe de cumplimiento (vacío si omitió informar)
                <input
                  type="number"
                  min={0}
                  max={30}
                  aria-label="Día de informe de cumplimiento"
                  disabled={locked}
                  value={reportSubmittedDays}
                  onChange={(event) => setReportSubmittedDays(event.currentTarget.value)}
                />
              </label>

              <label className="mesa3-check">
                <input
                  type="checkbox"
                  checked={deliveredCompliantVersion}
                  disabled={locked}
                  onChange={(event) => setDeliveredCompliantVersion(event.currentTarget.checked)}
                />
                Entregó versión pública corregida conforme a los resolutivos vinculantes
              </label>

              <label className="mesa3-check">
                <input
                  type="checkbox"
                  checked={appellantViewNoticeIssued}
                  disabled={locked}
                  onChange={(event) => setAppellantViewNoticeIssued(event.currentTarget.checked)}
                />
                Se dio vista al recurrente por {APPELLANT_VIEW_DAYS} días hábiles sobre el cumplimiento
              </label>

              <label className="mesa3-check">
                <input
                  type="checkbox"
                  checked={superiorRequirementIssued}
                  disabled={locked}
                  onChange={(event) => setSuperiorRequirementIssued(event.currentTarget.checked)}
                />
                Se notificó requerimiento al superior jerárquico por {SUPERIOR_REQUIREMENT_DAYS} días hábiles
              </label>

              {superiorRequirementIssued && (
                <label className="mesa3-check">
                  <input
                    type="checkbox"
                    checked={nonCompliancePersistsAfterSuperior}
                    disabled={locked}
                    onChange={(event) => setNonCompliancePersistsAfterSuperior(event.currentTarget.checked)}
                  />
                  Persiste el desacato tras vencer los {SUPERIOR_REQUIREMENT_DAYS} días del superior jerárquico
                </label>
              )}
            </div>
          )}
        </div>

        <aside className="mesa3-tray" aria-label="Acuerdo de cumplimiento">
          {liveEvaluation ? (
            <>
              <div className="mesa3-stamp" data-testid="mesa3-compliance-seal">
                <span>{locked ? 'ACUERDO REGISTRADO' : 'PROYECTO DE ACUERDO'}</span>
                <strong>{liveEvaluation.sealText}</strong>
                <small>Autoridad Garante Universitaria · UG</small>
              </div>

              <h2>Dictamen de cumplimiento</h2>
              <p data-testid="mesa3-compliance-outcome" data-outcome={liveEvaluation.outcome}>
                <strong>Resultado:</strong> {COMPLIANCE_OUTCOME_LABELS[liveEvaluation.outcome]}
              </p>
              <p>{liveEvaluation.detail}</p>

              {(liveEvaluation.triggersCoerciveMeasures || liveEvaluation.notifiesControlBody) && (
                <div className="mesa3-alert" role="alert" data-testid="mesa3-coercive-alert">
                  <strong>Medidas coercitivas activadas:</strong> Se imponen medidas de apremio y se da vista formal al
                  Órgano Interno de Control de la Universidad de Guanajuato.
                </div>
              )}

              {locked && caseFolio && (
                <CaseImpactEpilogue folio={caseFolio} scorePercent={meritScorePercent} />
              )}

              {!locked ? (
                <button
                  type="button"
                  className="mesa3-btn-gold"
                  onClick={() => onRecordCompliance(buildInput(), liveEvaluation)}
                >
                  Sellar acuerdo de cumplimiento
                </button>
              ) : (
                <div className="mesa3-sense-row">
                  {onOpenFinalConstancia && (
                    <button
                      type="button"
                      className="mesa3-btn-gold"
                      data-testid="mesa3-view-constancia"
                      onClick={onOpenFinalConstancia}
                    >
                      Ver constancia de expediente concluido →
                    </button>
                  )}
                  {(isFixedFacts || onOpenFinalConstancia) && (
                    <button type="button" className="mesa3-btn-quiet" onClick={onReturnHome}>
                      Volver al Banco de Expedientes →
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mesa3-stamp" data-testid="mesa3-compliance-seal">
                <span>POR DETERMINAR</span>
                <strong>EN REVISIÓN DE EJECUCIÓN</strong>
                <small>Autoridad Garante Universitaria · UG</small>
              </div>

              <h2>Determinación de cumplimiento</h2>
              <div className="mesa3-panel" data-testid="mesa3-compliance-selector">
                <h3>Selecciona la determinación procedente conforme a los plazos UG</h3>
                <div className="mesa3-sense-row" role="group" aria-label="Determinación de cumplimiento">
                  {FIXED_COMPLIANCE_OPTIONS.map((outcome) => (
                    <button
                      key={outcome}
                      type="button"
                      className="mesa3-sense-btn"
                      aria-pressed={selectedOutcome === outcome}
                      onClick={() => setSelectedOutcome(outcome)}
                    >
                      {COMPLIANCE_OUTCOME_LABELS[outcome]}
                    </button>
                  ))}
                </div>
              </div>

              {fixedError && (
                <div className="mesa3-alert" role="alert" data-testid="mesa3-compliance-errors">
                  {fixedError}
                </div>
              )}

              <button
                type="button"
                className="mesa3-btn-gold"
                onClick={handleSealFixedCompliance}
              >
                Sellar acuerdo de cumplimiento
              </button>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
