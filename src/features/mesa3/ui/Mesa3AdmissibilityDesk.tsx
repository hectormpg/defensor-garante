import { useState } from 'react';
import { evaluateClaimFiltering } from '../../casebank/domain/ugCaseBank';
import type {
  Mesa3AdmissibilityFixedFacts,
  Mesa3ClaimDisposition,
  UGCaseFactsMode,
  UGCaseFolio,
} from '../../casebank/domain/ugCaseBankTypes';
import {
  MAX_FILING_BUSINESS_DAYS,
  PREVENTION_BUSINESS_DAYS,
  type AdmissibilityEvaluationResult,
  type AdmissibilityInput,
  type AdmissibilityVerdict,
} from '../domain/admissibilityEngine';
import { getProceduralClockForCaseStage } from '../../shared/domain/proceduralClock';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { ProceduralClock } from '../../shared/ui/ProceduralClock';
import { ClockIcon } from '../../shared/ui/UgIcons';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import './mesa3Desk.css';

export interface Mesa3AdmissibilityDeskProps {
  readonly caseFolio?: UGCaseFolio;
  readonly resourceFolio: string;
  readonly factsMode?: UGCaseFactsMode;
  readonly fixedFacts?: Mesa3AdmissibilityFixedFacts;
  readonly admissibilityValidated?: boolean;
  readonly onAdmissibilityValidated?: (filteredSummary?: string) => void;
  readonly input: AdmissibilityInput;
  readonly result: AdmissibilityEvaluationResult;
  readonly locked: boolean;
  readonly onInputChange: (next: AdmissibilityInput) => void;
  readonly onContinueToResolution: () => void;
  readonly accumulatedAntecedents?: string | null;
  readonly onReturnHome: () => void;
}

const VERDICT_OPTIONS: readonly { readonly id: AdmissibilityVerdict; readonly label: string }[] = [
  { id: 'ADMIT', label: 'Admitir a estudio de fondo' },
  { id: 'PREVENT', label: `Prevenir por ${PREVENTION_BUSINESS_DAYS} días hábiles` },
  { id: 'DISMISS_IMPROCEDENCIA', label: 'Desechar por improcedencia' },
  { id: 'DISMISS_SOBRESEIMIENTO', label: 'Sobreseer' },
];

const CLAIM_DISPOSITION_OPTIONS: readonly { readonly id: Mesa3ClaimDisposition; readonly label: string }[] = [
  { id: 'ADMIT_MERITS', label: 'Admitir a fondo' },
  { id: 'EXCLUDE_IACIP_5_22', label: 'Desechar · Ampliación (Criterio 5/22 IACIP)' },
  { id: 'EXCLUDE_IACIP_4_22', label: 'Excluir · Acto consentido (Criterio 4/22 IACIP)' },
];

export function Mesa3AdmissibilityDesk({
  caseFolio,
  resourceFolio,
  factsMode = 'FREE_LAB',
  fixedFacts,
  admissibilityValidated = true,
  onAdmissibilityValidated,
  input,
  result,
  locked,
  onInputChange,
  onContinueToResolution,
  accumulatedAntecedents = null,
  onReturnHome,
}: Mesa3AdmissibilityDeskProps): React.JSX.Element {
  const isFixedFacts = factsMode === 'FIXED_FACTS' && Boolean(fixedFacts);
  const [selectedVerdict, setSelectedVerdict] = useState<AdmissibilityVerdict | null>(
    admissibilityValidated ? fixedFacts?.expectedPlayerVerdict ?? null : null,
  );
  const [claimSelections, setClaimSelections] = useState<Partial<Record<string, Mesa3ClaimDisposition>>>({});
  const [fixedValidationErrors, setFixedValidationErrors] = useState<readonly string[]>([]);

  const clockPercent = Math.min(
    100,
    Math.round((Math.max(0, input.businessDaysElapsed) / MAX_FILING_BUSINESS_DAYS) * 100),
  );
  const isLate = input.businessDaysElapsed > MAX_FILING_BUSINESS_DAYS || input.businessDaysElapsed < 0;

  const update = (patch: Partial<AdmissibilityInput>): void => {
    if (locked || isFixedFacts) return;
    onInputChange({ ...input, ...patch });
  };

  const verdictLabel =
    result.verdict === 'ADMIT'
      ? fixedFacts?.claims?.length
        ? 'ADMISIÓN PARCIAL DEL AGRAVIO VÁLIDO'
        : 'ADMITIDO A ESTUDIO DE FONDO'
      : result.verdict === 'PREVENT'
        ? `PREVENCIÓN (${PREVENTION_BUSINESS_DAYS} DÍAS HÁBILES)`
        : result.verdict === 'DISMISS_SOBRESEIMIENTO'
          ? 'SOBRESEIMIENTO PROCEDENTE'
          : 'DESECHAMIENTO POR IMPROCEDENCIA';

  const handleValidateFixedAdmissibility = (): void => {
    if (!fixedFacts) return;
    const errors: string[] = [];

    if (fixedFacts.claims && fixedFacts.claims.length > 0) {
      const missingCount = fixedFacts.claims.filter((c) => !claimSelections[c.claimId]).length;
      if (missingCount > 0) {
        errors.push(`Clasifica las ${fixedFacts.claims.length} pretensiones del recurso antes de emitir el acuerdo inicial (faltan ${missingCount}).`);
      } else {
        const filtering = evaluateClaimFiltering(fixedFacts.claims, claimSelections);
        for (const issue of filtering.issues) {
          errors.push(issue.message);
        }
      }
      if (errors.length === 0) {
        setFixedValidationErrors([]);
        onAdmissibilityValidated?.(
          'Depuración validada: 2 puntos excluidos por acto consentido (Criterio 4/22 IACIP), 1 por ampliación (Criterio 5/22 IACIP) y 1 agravio admitido al fondo.',
        );
        return;
      }
      setFixedValidationErrors(errors);
      return;
    }

    if (!selectedVerdict) {
      errors.push('Selecciona el acuerdo inicial de admisibilidad procedente.');
    } else if (selectedVerdict !== fixedFacts.expectedPlayerVerdict) {
      errors.push(
        `El recurso fue interpuesto en el día ${fixedFacts.fixedInput.businessDaysElapsed} de ${MAX_FILING_BUSINESS_DAYS} hábiles sin causales de improcedencia, prevención ni sobreseimiento; procede Admitir a estudio de fondo.`,
      );
    }

    if (errors.length === 0) {
      setFixedValidationErrors([]);
      onAdmissibilityValidated?.();
    } else {
      setFixedValidationErrors(errors);
    }
  };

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
            <strong>Control de Admisibilidad</strong>
          </div>
        </div>
        <div>
          <h1>Fase 1 · Admisibilidad y Cómputo de Plazos</h1>
          <p className="mesa3-header__sub">
            Recurso de Revisión <strong>{resourceFolio}</strong> · Plazo legal: {MAX_FILING_BUSINESS_DAYS} días hábiles
            <HelpTooltip {...UG_HELP_GLOSSARY.RECURSO_REVISION} />
          </p>
        </div>
        <div className="mesa3-header__actions">
          <button type="button" className="mesa3-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <ProceduralClock
        data={getProceduralClockForCaseStage({
          folio: caseFolio,
          stageKey: 'RECURSO_15_DIAS',
          overrideCurrentDay: input.businessDaysElapsed,
        })}
        contextNote="Cómputo legal de interposición"
      />

      {accumulatedAntecedents && (
        <section className="mesa3-panel" data-testid="mesa3-accumulated-antecedents" aria-label="Antecedentes acumulados Mesa 1 y Mesa 2">
          <strong>Expediente acumulado (Mesa 1 → Mesa 2):</strong> {accumulatedAntecedents}
        </section>
      )}

      <p className="mesa3-mission-brief">
        Revisa el plazo de {MAX_FILING_BUSINESS_DAYS} días hábiles y verifica si el recurso procede antes de pasar al estudio de fondo.
      </p>

      {isFixedFacts && fixedFacts ? (
        <div className="mesa3-workspace" data-testid="mesa3-fixed-facts-admissibility">
          <div className="mesa3-sheet">
            <h2>
              <ClockIcon style={{ marginRight: 6, verticalAlign: '-2px' }} />
              Reloj procesal de interposición ({MAX_FILING_BUSINESS_DAYS} días hábiles)
            </h2>
            <div className="mesa3-clock" data-testid="mesa3-filing-clock">
              <p className="mesa3-clock__readonly">
                <strong>Cómputo acreditado en autos:</strong> Día hábil <strong>{input.businessDaysElapsed}</strong> de{' '}
                {MAX_FILING_BUSINESS_DAYS} (restan {result.remainingFilingDays} días hábiles)
              </p>
              <div className="mesa3-clock__bar" aria-hidden="true">
                <div
                  className={`mesa3-clock__fill${isLate ? ' is-late' : ''}`}
                  style={{ width: `${clockPercent}%` }}
                />
              </div>
              <small>
                {isLate
                  ? `Extemporáneo: excede el término de ${MAX_FILING_BUSINESS_DAYS} días hábiles.`
                  : `En tiempo (${input.businessDaysElapsed}/${MAX_FILING_BUSINESS_DAYS} días hábiles).`}
              </small>
            </div>

            <div className="mesa3-panel">
              <h3>Constancia documental del recurso (Solo lectura)</h3>
              <p>
                <strong>Solicitud original:</strong> {fixedFacts.originalRequestSummary}
              </p>
              <p>
                <strong>Respuesta de la UG:</strong> {fixedFacts.ugResponseSummary}
              </p>
              <p>
                <strong>Escrito de interposición:</strong> {fixedFacts.filingNarrative}
              </p>
            </div>

            {fixedFacts.claims && fixedFacts.claims.length > 0 && (
              <div className="mesa3-panel" data-testid="mesa3-claim-filter">
                <h3>Depuración de pretensiones (Criterios 5/22 y 4/22 IACIP)</h3>
                <p>
                  Clasifica cada pretensión incluida en el escrito de recurso para filtrar ampliaciones y actos
                  consentidos y determinar qué agravio entra al estudio de fondo:
                </p>
                <div className="mesa3-claims-list">
                  {fixedFacts.claims.map((claim) => (
                    <article
                      key={claim.claimId}
                      className="mesa3-claim-card"
                      data-testid={`mesa3-claim-${claim.claimId}`}
                    >
                      <h4>{claim.label}</h4>
                      <p>
                        <strong>Solicitud original:</strong> {claim.originalRequestScope}
                      </p>
                      <p>
                        <strong>Respuesta UG:</strong> {claim.ugResponseSummary}
                      </p>
                      <p>
                        <strong>Planteamiento en recurso:</strong> {claim.appellantArgument}
                      </p>
                      <div className="mesa3-claim-actions" role="group" aria-label={`Clasificar ${claim.label}`}>
                        {CLAIM_DISPOSITION_OPTIONS.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            className="mesa3-sense-btn"
                            aria-pressed={claimSelections[claim.claimId] === option.id}
                            disabled={locked || admissibilityValidated}
                            onClick={() =>
                              setClaimSelections((prev) => ({
                                ...prev,
                                [claim.claimId]: option.id,
                              }))
                            }
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="mesa3-tray" aria-label="Dictamen de admisibilidad">
            <div className="mesa3-stamp" data-testid="mesa3-admissibility-badge">
              <span>{admissibilityValidated ? 'ACUERDO INICIAL SELLADO' : 'POR ACORDAR'}</span>
              <strong>{admissibilityValidated ? verdictLabel : 'PENDIENTE DE VALIDACIÓN'}</strong>
              <small>Autoridad Garante Universitaria</small>
            </div>

            <h2>Control de admisibilidad</h2>

            {fixedFacts.claims && fixedFacts.claims.length > 0 && !admissibilityValidated && (
              <div className="mesa3-panel">
                <p>
                  <strong>Pretensiones clasificadas:</strong>{' '}
                  {fixedFacts.claims.filter((c) => Boolean(claimSelections[c.claimId])).length}/{fixedFacts.claims.length}
                </p>
                <small>
                  Revisa los Criterios 4/22 y 5/22 IACIP antes de validar el acuerdo inicial.
                </small>
              </div>
            )}

            {!fixedFacts.claims?.length && !admissibilityValidated && (
              <div className="mesa3-panel" data-testid="mesa3-fixed-verdict-selector">
                <h3>Determina el acuerdo inicial procedente</h3>
                <div className="mesa3-sense-row" role="group" aria-label="Acuerdo inicial de admisibilidad">
                  {VERDICT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className="mesa3-sense-btn"
                      aria-pressed={selectedVerdict === option.id}
                      disabled={locked}
                      onClick={() => setSelectedVerdict(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {fixedValidationErrors.length > 0 && (
              <div className="mesa3-alert" role="alert" data-testid="mesa3-admissibility-errors">
                <strong>Errores jurídicos en la depuración de admisibilidad:</strong>
                <ul>
                  {fixedValidationErrors.map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            {!admissibilityValidated ? (
              <button
                type="button"
                className="mesa3-btn-gold"
                data-testid="mesa3-validate-admissibility"
                onClick={handleValidateFixedAdmissibility}
              >
                Validar acuerdo de admisibilidad
              </button>
            ) : (
              <>
                <p data-testid="mesa3-admissibility-verdict">
                  <strong>Estatus procesal:</strong> {verdictLabel}
                </p>
                <button type="button" className="mesa3-btn-gold" onClick={onContinueToResolution}>
                  Ir a Estudio de Fondo y Resolución →
                </button>
              </>
            )}
          </aside>
        </div>
      ) : (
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
            <small>Autoridad Garante Universitaria</small>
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
      )}
    </section>
  );
}
