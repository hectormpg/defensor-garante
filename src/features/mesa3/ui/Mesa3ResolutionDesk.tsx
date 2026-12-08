import { useMemo, useState } from 'react';
import { getReadableFieldLabelAcrossCaseBank } from '../../casebank/domain/caseBankFieldLabels';
import { evaluateCaseBankMesa3Resolution } from '../../casebank/domain/ugCaseBank';
import type { UGCaseFactsMode, UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import type { Mesa2ToMesa3Handoff } from '../../mesa2/domain/longitudinalCase';
import type { AdmissibilityEvaluationResult } from '../domain/admissibilityEngine';
import type { LongitudinalGrievanceAnalysis, SubstantiveDefectCode } from '../domain/longitudinalGrievanceAnalyzer';
import {
  validatePublicInterestTest,
  type PublicInterestTestInput,
  type PublicInterestTestResult,
} from '../domain/publicInterestTestValidator';
import {
  MESA3_RESOLUTION_SENSES,
  validateMesa3Resolution,
  type Mesa3ResolutionEvaluation,
  type Mesa3ResolutionSense,
} from '../domain/resolutionAndComplianceEngine';
import {
  assembleLegalBasisMotivation,
  evaluateLegalBasisSelection,
  getLegalBasisBlocksForStage,
} from '../../shared/domain/legalBasisBlocks';
import { getProceduralClockForCaseStage } from '../../shared/domain/proceduralClock';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { LegalBasisBlockSelector } from '../../shared/ui/LegalBasisBlockSelector';
import { ProceduralClock } from '../../shared/ui/ProceduralClock';
import { ScaleIcon } from '../../shared/ui/UgIcons';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import './mesa3Desk.css';

const DEFECT_LABELS: Readonly<Record<SubstantiveDefectCode, string>> = {
  OVER_REDACTION_PUBLIC_OBLIGATION: 'Sobretestado de obligación de transparencia',
  UNDER_REDACTION_PERSONAL_DATA_LEAK: 'Subtestado con fuga de datos personales',
  CLASSIFICATION_OR_TEMPORALITY_ERROR: 'Imprecisión de plumón o temporalidad',
  INVALID_COMITE_RESOLUTION: 'Incompatibilidad en acuerdo del Comité UG',
};

export interface Mesa3ResolutionDeskProps {
  readonly caseFolio?: UGCaseFolio;
  readonly factsMode?: UGCaseFactsMode;
  readonly filteredLitisNote?: string;
  readonly defaultMotivationDraft?: string;
  readonly handoff: Mesa2ToMesa3Handoff;
  readonly admissibility: AdmissibilityEvaluationResult;
  readonly grievanceAnalysis: LongitudinalGrievanceAnalysis;
  readonly initialSense?: Mesa3ResolutionSense;
  readonly initialMotivation?: string;
  readonly initialPublicInterest?: PublicInterestTestInput | null;
  readonly sealedResolution?: Mesa3ResolutionEvaluation | null;
  readonly onSealResolution: (input: {
    readonly motivation: string;
    readonly publicInterestInput: PublicInterestTestInput | null;
    readonly publicInterestResult: PublicInterestTestResult | null;
    readonly resolutionResult: Mesa3ResolutionEvaluation;
  }) => void;
  readonly onBackToAdmissibility: () => void;
  readonly onContinueToCompliance: () => void;
  readonly onReturnHome: () => void;
}

export function Mesa3ResolutionDesk({
  caseFolio,
  factsMode = 'FREE_LAB',
  filteredLitisNote,
  defaultMotivationDraft,
  handoff,
  admissibility,
  grievanceAnalysis,
  initialSense,
  initialMotivation,
  initialPublicInterest = null,
  sealedResolution = null,
  onSealResolution,
  onBackToAdmissibility,
  onContinueToCompliance,
  onReturnHome,
}: Mesa3ResolutionDeskProps): React.JSX.Element {
  const locked = Boolean(sealedResolution?.valid);

  const defaultSense: Mesa3ResolutionSense = initialSense ?? 'CONFIRMAR';
  const fallbackMotivationDraft =
    initialMotivation ??
    defaultMotivationDraft ??
    'Con fundamento en los artículos de transparencia y protección de datos aplicables y en suplencia de la queja, esta Autoridad Garante Universitaria analiza el expediente recibido y emite la resolución vinculante correspondiente.';
  const legalBlocks = useMemo(
    () => getLegalBasisBlocksForStage('MESA3_RESOLUTION', caseFolio ?? 'UG-2026-0142'),
    [caseFolio],
  );
  const [selectedBlockIds, setSelectedBlockIds] = useState<readonly string[]>([]);

  const [sense, setSense] = useState<Mesa3ResolutionSense>(defaultSense);
  const [motivation, setMotivation] = useState<string>(fallbackMotivationDraft);

  const [usePublicInterestTest, setUsePublicInterestTest] = useState<boolean>(Boolean(initialPublicInterest));
  const [collidingRights, setCollidingRights] = useState<string>(
    initialPublicInterest?.collidingRights ??
      'Derecho de acceso a remuneraciones públicas vs protección de datos personales en recibo de nómina',
  );
  const [suitability, setSuitability] = useState<string>(
    initialPublicInterest?.suitability ??
      'Entregar versión pública corrigiendo el sobretestado permite verificar objetivamente el ejercicio presupuestal.',
  );
  const [necessity, setNecessity] = useState<string>(
    initialPublicInterest?.necessity ??
      'No existe alternativa menos intrusiva que mantener públicos nombre y remuneración mientras se testan identificadores privados.',
  );
  const [proportionality, setProportionality] = useState<string>(
    initialPublicInterest?.proportionality ??
      'El interés público en la rendición de cuentas supera la afectación mínima al proteger íntegramente CURP, RFC y cuentas.',
  );

  const [attemptResult, setAttemptResult] = useState<Mesa3ResolutionEvaluation | null>(sealedResolution);

  const publicInterestInput: PublicInterestTestInput | null = usePublicInterestTest
    ? { collidingRights, suitability, necessity, proportionality }
    : null;

  const publicInterestResult = useMemo(
    () => (publicInterestInput ? validatePublicInterestTest(publicInterestInput) : null),
    [publicInterestInput],
  );

  const handleToggleLegalBlock = (blockId: string): void => {
    if (locked) return;
    const nextIds = selectedBlockIds.includes(blockId)
      ? selectedBlockIds.filter((id) => id !== blockId)
      : [...selectedBlockIds, blockId];
    setSelectedBlockIds(nextIds);
    setMotivation(assembleLegalBasisMotivation(legalBlocks, nextIds, fallbackMotivationDraft));
  };

  const handleEmitResolution = (): void => {
    if (locked) return;
    const resolutionInput = {
      resourceFolio: grievanceAnalysis.resourceFolio,
      sense,
      motivation,
      admissibility,
      grievanceAnalysis,
      publicInterestTest: publicInterestResult,
    };
    const baseEvaluation =
      factsMode === 'FIXED_FACTS' && caseFolio
        ? evaluateCaseBankMesa3Resolution(caseFolio, resolutionInput)
        : validateMesa3Resolution(resolutionInput);
    const blockEval = evaluateLegalBasisSelection(legalBlocks, selectedBlockIds, fallbackMotivationDraft);
    const evaluation: Mesa3ResolutionEvaluation = blockEval.hasDistractor
      ? Object.freeze({
          ...baseEvaluation,
          valid: false,
          bindingSeal: null,
          requiresCompliancePhase: false,
          issues: Object.freeze([
            ...baseEvaluation.issues,
            ...blockEval.distractorsSelected.map((block) =>
              Object.freeze({
                code: 'MISSING_MOTIVATION' as const,
                message: block.distractorFeedback ?? `Criterio improcedente seleccionado (${block.citation}).`,
              }),
            ),
          ]),
        })
      : baseEvaluation;
    setAttemptResult(evaluation);
    if (evaluation.valid) {
      onSealResolution({
        motivation,
        publicInterestInput,
        publicInterestResult,
        resolutionResult: evaluation,
      });
    }
  };

  const activeResult = sealedResolution ?? attemptResult;

  return (
    <section
      className="mesa3-desk"
      data-testid="mesa3-resolution-desk"
      aria-label="Mesa 3 · Estudio de Fondo y Resolución Vinculante"
    >
      <header className="mesa3-header">
        <div className="mesa3-brand">
          <span aria-hidden="true">AGU</span>
          <div>
            AUTORIDAD GARANTE UG
            <strong>Resolución Vinculante</strong>
          </div>
        </div>
        <div>
          <h1>Fase 2 · Estudio de Fondo y Resolución</h1>
          <p className="mesa3-header__sub">
            Recurso <strong>{grievanceAnalysis.resourceFolio}</strong> · Origen:{' '}
            {grievanceAnalysis.origin === 'MESA2_STORED'
              ? 'Expediente recibido de Mesa 1 y Mesa 2'
              : 'Expediente de referencia UG-2026-0142'}
            <HelpTooltip {...UG_HELP_GLOSSARY.RECURSO_REVISION} />
          </p>
        </div>
        <div className="mesa3-header__actions">
          <button type="button" className="mesa3-btn-quiet" onClick={onBackToAdmissibility}>
            Ver Admisibilidad
          </button>
          <button type="button" className="mesa3-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <ProceduralClock
        data={getProceduralClockForCaseStage({
          folio: caseFolio,
          stageKey: 'FONDO_AUTORIDAD_GARANTE',
        })}
        contextNote="Sustanciación y resolución ante Autoridad Garante UG"
      />

      <p className="mesa3-mission-brief">
        Contrasta las actuaciones previas con el correo de solicitud y dicta la resolución de la Autoridad Garante.
      </p>

      <div className="mesa3-workspace">
        <div className="mesa3-sheet">
          <h2>Antecedentes recibidos de Mesa 1 y Mesa 2</h2>
          <div className="mesa3-panel" data-testid="mesa3-resolution-mesa1-summary" style={{ marginBottom: '0.75rem' }}>
            <strong>Mesa 1 · {handoff.mesa1Handoff.receptionFolio ?? handoff.mesa1Handoff.sourceCaseId}:</strong>{' '}
            Turnado a {handoff.mesa1Handoff.routingAreaIds.join(', ') || 'UG'} · Búsqueda: {handoff.mesa1Handoff.searchOutcome}
            {handoff.mesa1Handoff.outputLabel ? ` · Salida: ${handoff.mesa1Handoff.outputLabel}` : ''}
            {' · '}
            <strong>Comité UG ({handoff.redactionResult.accuracyPercent}% testado):</strong> {handoff.comiteResult.sealText ?? 'Acuerdo'}
          </div>
          <div className="mesa3-metrics" data-testid="mesa3-longitudinal-metrics">
            <div className="mesa3-metric">
              <span>Subtestado en Mesa 2 (fuga personal)</span>
              <strong data-testid="mesa3-inherited-under">{grievanceAnalysis.underRedactionsCount}</strong>
            </div>
            <div className="mesa3-metric">
              <span>Sobretestado en Mesa 2 (oculta pública)</span>
              <strong data-testid="mesa3-inherited-over">{grievanceAnalysis.overRedactionsCount}</strong>
            </div>
            <div className="mesa3-metric">
              <span>Acuerdo Comité UG</span>
              <strong>{handoff.comiteResult.sealText ?? 'Sin sello'}</strong>
            </div>
            {locked ? (
              <div className="mesa3-metric" data-testid="mesa3-post-seal-suggested-sense">
                <span>Sentido técnico de referencia</span>
                <strong>{grievanceAnalysis.suggestedBackgroundSense}</strong>
              </div>
            ) : (
              <div className="mesa3-metric">
                <span>Estado del recurso</span>
                <strong>En deliberación</strong>
              </div>
            )}
          </div>

          <div className="mesa3-panel">
            <h3>Agravio del recurrente y suplencia técnica</h3>
            {filteredLitisNote && (
              <div className="mesa3-filtered-note" data-testid="mesa3-filtered-litis-note">
                <strong>Litis depurada en admisibilidad:</strong> {filteredLitisNote}
              </div>
            )}
            <p data-testid="mesa3-appellant-grievance">{grievanceAnalysis.appellantGrievance}</p>
            <h3>Informe justificado del Sujeto Obligado</h3>
            <p>{grievanceAnalysis.justifiedReportSummary}</p>

            {grievanceAnalysis.defects.length > 0 && (
              <ul className="mesa3-list" aria-label="Hallazgos de fondo en Mesa 2">
                {grievanceAnalysis.defects.map((defect) => (
                  <li key={defect.code} className="is-error">
                    <strong>{DEFECT_LABELS[defect.code]}</strong>
                    <div>{defect.summary}</div>
                    {defect.affectedFields.length > 0 && (
                      <div>
                        <small>
                          Campos afectados:{' '}
                          {defect.affectedFields.map((fieldId) => getReadableFieldLabelAcrossCaseBank(fieldId)).join(', ')}
                        </small>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mesa3-panel">
            <h3>Prueba de Interés Público (Idoneidad, Necesidad y Proporcionalidad)</h3>
            <label className="mesa3-check">
              <input
                type="checkbox"
                checked={usePublicInterestTest}
                disabled={locked}
                onChange={(event) => setUsePublicInterestTest(event.currentTarget.checked)}
              />
              Aplicar Prueba de Interés Público ante colisión de derechos
            </label>

            {usePublicInterestTest && publicInterestResult && (
              <div className="mesa3-panel" data-testid="mesa3-public-interest-builder">
                <p>
                  <strong>Principios acreditados:</strong> {publicInterestResult.completedPrinciples}/3 ·{' '}
                  {publicInterestResult.valid ? 'Prueba válida' : 'Incompleta'}
                </p>
                <label>
                  Derechos o bienes en colisión
                  <input
                    type="text"
                    disabled={locked}
                    value={collidingRights}
                    onChange={(event) => setCollidingRights(event.currentTarget.value)}
                  />
                </label>
                <label>
                  1. Idoneidad
                  <textarea
                    rows={2}
                    disabled={locked}
                    value={suitability}
                    onChange={(event) => setSuitability(event.currentTarget.value)}
                  />
                </label>
                <label>
                  2. Necesidad
                  <textarea
                    rows={2}
                    disabled={locked}
                    value={necessity}
                    onChange={(event) => setNecessity(event.currentTarget.value)}
                  />
                </label>
                <label>
                  3. Proporcionalidad
                  <textarea
                    rows={2}
                    disabled={locked}
                    value={proportionality}
                    onChange={(event) => setProportionality(event.currentTarget.value)}
                  />
                </label>
                {!publicInterestResult.valid && (
                  <div className="mesa3-alert" role="alert">
                    <ul>
                      {publicInterestResult.issues.map((issue) => (
                        <li key={issue.code}>{issue.message}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <aside className="mesa3-tray" aria-label="Resolución vinculante">
          {locked && activeResult?.bindingSeal && (
            <div className="mesa3-stamp" data-testid="mesa3-resolution-seal">
              <span>RESOLUCIÓN VINCULANTE</span>
              <strong>{activeResult.bindingSeal}</strong>
              <small>Autoridad Garante Universitaria · Notificada</small>
            </div>
          )}

          <h2>
            <ScaleIcon style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Sentido de la resolución
          </h2>
          <div className="mesa3-sense-row" role="group" aria-label="Sentido de resolución de Mesa 3">
            {MESA3_RESOLUTION_SENSES.map((option) => (
              <button
                key={option}
                type="button"
                className="mesa3-sense-btn"
                aria-pressed={sense === option}
                disabled={locked}
                onClick={() => setSense(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="mesa3-panel">
            <LegalBasisBlockSelector
              heading="Bloques de fundamento jurídico y criterios"
              blocks={legalBlocks}
              selectedIds={selectedBlockIds}
              motivationValue={motivation}
              locked={locked}
              testIdPrefix="mesa3"
              previewLabel="Vista previa editable de considerandos y resolutivos"
              onToggleBlock={handleToggleLegalBlock}
              onMotivationChange={setMotivation}
            />

            {!locked ? (
              <button type="button" className="mesa3-btn-gold" onClick={handleEmitResolution}>
                Emitir resolución vinculante
              </button>
            ) : (
              <button type="button" className="mesa3-btn-gold" onClick={onContinueToCompliance}>
                Continuar a Fase de Cumplimiento →
              </button>
            )}
          </div>

          {activeResult && !activeResult.valid && (
            <div className="mesa3-alert" role="alert" data-testid="mesa3-resolution-errors">
              <strong>Observaciones normativas que impiden resolver así:</strong>
              <ul>
                {activeResult.issues.map((issue) => (
                  <li key={`${issue.code}:${issue.message}`}>{issue.message}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
