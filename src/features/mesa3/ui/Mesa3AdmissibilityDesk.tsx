import {
  MAX_FILING_BUSINESS_DAYS,
  PREVENTION_BUSINESS_DAYS,
  type AdmissibilityEvaluationResult,
  type AdmissibilityInput,
} from '../domain/admissibilityEngine';
import './mesa3Desk.css';

export interface Mesa3AdmissibilityDeskProps {
  readonly resourceFolio: string;
  readonly input: AdmissibilityInput;
  readonly result: AdmissibilityEvaluationResult;
  readonly locked: boolean;
  readonly onInputChange: (next: AdmissibilityInput) => void;
  readonly onContinueToResolution: () => void;
  readonly onReturnHome: () => void;
}

export function Mesa3AdmissibilityDesk({
  resourceFolio,
  input,
  result,
  locked,
  onInputChange,
  onContinueToResolution,
  onReturnHome,
}: Mesa3AdmissibilityDeskProps): React.JSX.Element {
  const clockPercent = Math.min(
    100,
    Math.round((Math.max(0, input.businessDaysElapsed) / MAX_FILING_BUSINESS_DAYS) * 100),
  );
  const isLate = input.businessDaysElapsed > MAX_FILING_BUSINESS_DAYS || input.businessDaysElapsed < 0;

  const update = (patch: Partial<AdmissibilityInput>): void => {
    if (locked) return;
    onInputChange({ ...input, ...patch });
  };

  const verdictLabel =
    result.verdict === 'ADMIT'
      ? 'ADMITIDO A ESTUDIO DE FONDO'
      : result.verdict === 'PREVENT'
        ? `PREVENCIÓN (${PREVENTION_BUSINESS_DAYS} DÍAS HÁBILES)`
        : result.verdict === 'DISMISS_SOBRESEIMIENTO'
          ? 'SOBRESEIMIENTO PROCEDENTE'
          : 'DESECHAMIENTO POR IMPROCEDENCIA';

  return (
    <section
      className="mesa3-desk"
      data-testid="mesa3-admissibility-desk"
      aria-label="Mesa 3 · Admisibilidad del Recurso de Revisión"
    >
      <header className="mesa3-header">
        <div className="mesa3-brand">
          <span aria-hidden="true">AGU</span>
          <div>
            AUTORIDAD GARANTE UG
            <strong>Creada en mayo de 2026</strong>
          </div>
        </div>
        <div>
          <h1>Fase 1 · Admisibilidad y Cómputo de Plazos</h1>
          <p className="mesa3-header__sub">
            Recurso de Revisión <strong>{resourceFolio}</strong> · Plazo legal: {MAX_FILING_BUSINESS_DAYS} días hábiles
          </p>
        </div>
        <div className="mesa3-header__actions">
          <button type="button" className="mesa3-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <p className="mesa3-mission">
        <strong>Control de procedencia:</strong> Verifica el reloj de {MAX_FILING_BUSINESS_DAYS} días hábiles, la
        existencia de requisitos subsanables (prevención de {PREVENTION_BUSINESS_DAYS} días hábiles) y las causales de
        improcedencia o sobreseimiento antes de turnar al estudio de fondo.
      </p>

      <div className="mesa3-workspace">
        <div className="mesa3-sheet">
          <h2>Reloj procesal de interposición (15 días hábiles)</h2>
          <div className="mesa3-clock" data-testid="mesa3-filing-clock">
            <label>
              Días hábiles transcurridos desde la notificación de respuesta
              <input
                type="number"
                min={0}
                max={45}
                aria-label="Días hábiles transcurridos"
                disabled={locked}
                value={input.businessDaysElapsed}
                onChange={(event) => update({ businessDaysElapsed: Number(event.currentTarget.value) })}
              />
            </label>
            <div className="mesa3-clock__bar" aria-hidden="true">
              <div
                className={`mesa3-clock__fill${isLate ? ' is-late' : ''}`}
                style={{ width: `${clockPercent}%` }}
              />
            </div>
            <small>
              {isLate
                ? `Extemporáneo: excede el término de ${MAX_FILING_BUSINESS_DAYS} días hábiles.`
                : `En tiempo (${input.businessDaysElapsed}/${MAX_FILING_BUSINESS_DAYS} días · restan ${result.remainingFilingDays}).`}
            </small>
          </div>

          <div className="mesa3-panel">
            <h3>Prevención por requisitos subsanables ({PREVENTION_BUSINESS_DAYS} días hábiles)</h3>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.missingCorrectableRequirements}
                disabled={locked}
                onChange={(event) => update({ missingCorrectableRequirements: event.currentTarget.checked })}
              />
              Faltan requisitos formales subsanables en el escrito de recurso
            </label>
            {input.missingCorrectableRequirements && (
              <>
                <label className="mesa3-check">
                  <input
                    type="checkbox"
                    checked={input.preventionIssued}
                    disabled={locked}
                    onChange={(event) => update({ preventionIssued: event.currentTarget.checked })}
                  />
                  Se notificó acuerdo de prevención por {PREVENTION_BUSINESS_DAYS} días hábiles
                </label>
                {input.preventionIssued && (
                  <label className="mesa3-check">
                    <input
                      type="checkbox"
                      checked={input.preventionCuredWithinFiveDays}
                      disabled={locked}
                      onChange={(event) => update({ preventionCuredWithinFiveDays: event.currentTarget.checked })}
                    />
                    La persona recurrente desahogó la prevención en tiempo (≤ {PREVENTION_BUSINESS_DAYS} días)
                  </label>
                )}
              </>
            )}
          </div>

          <div className="mesa3-panel">
            <h3>Filtro de causales de improcedencia (Desechamiento)</h3>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.expandsOriginalRequest}
                disabled={locked}
                onChange={(event) => update({ expandsOriginalRequest: event.currentTarget.checked })}
              />
              Pretende ampliar la solicitud original en vía de recurso (Criterio 5/22 IACIP)
            </label>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.isConsentedAct}
                disabled={locked}
                onChange={(event) => update({ isConsentedAct: event.currentTarget.checked })}
              />
              Impugna acto consentido tácita o expresamente (Criterio 4/22 IACIP)
            </label>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.challengesTruthfulness}
                disabled={locked}
                onChange={(event) => update({ challengesTruthfulness: event.currentTarget.checked })}
              />
              Impugna exclusivamente la veracidad de la información entregada
            </label>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.isSimpleInquiry}
                disabled={locked}
                onChange={(event) => update({ isSimpleInquiry: event.currentTarget.checked })}
              />
              Constituye una simple consulta u opinión sin litis de acceso documental
            </label>
          </div>

          <div className="mesa3-panel">
            <h3>Causales de sobreseimiento</h3>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.appellantWithdrew}
                disabled={locked}
                onChange={(event) => update({ appellantWithdrew: event.currentTarget.checked })}
              />
              Desistimiento expreso de la persona recurrente
            </label>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={input.renderedMootDuringProceeding}
                disabled={locked}
                onChange={(event) => update({ renderedMootDuringProceeding: event.currentTarget.checked })}
              />
              Modificación o entrega durante la sustanciación que deja sin materia el recurso
            </label>
          </div>
        </div>

        <aside className="mesa3-tray" aria-label="Dictamen de admisibilidad">
          <div className="mesa3-stamp" data-testid="mesa3-admissibility-badge">
            <span>ACUERDO INICIAL</span>
            <strong>{verdictLabel}</strong>
            <small>Autoridad Garante Universitaria · Mayo 2026</small>
          </div>

          <h2>Dictamen de admisibilidad</h2>
          <p data-testid="mesa3-admissibility-verdict">
            <strong>Estatus procesal:</strong> {verdictLabel}
          </p>

          {result.findings.length > 0 ? (
            <ul className="mesa3-list" aria-label="Causales detectadas">
              {result.findings.map((item) => (
                <li key={item.code} className="is-error">
                  <strong>[{item.criterion}]</strong>
                  <div>{item.message}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mesa3-panel">
              <p>
                No existen causales de improcedencia ni sobreseimiento; el recurso se encuentra en tiempo y forma para
                entrar al <strong>Estudio de Fondo y Resolución</strong>.
              </p>
            </div>
          )}

          <button type="button" className="mesa3-btn-gold" onClick={onContinueToResolution}>
            Ir a Estudio de Fondo y Resolución →
          </button>
        </aside>
      </div>
    </section>
  );
}
