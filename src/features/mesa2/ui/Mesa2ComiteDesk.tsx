import { useMemo, useState } from 'react';
import { evaluateCaseBankComiteDecision } from '../../casebank/domain/ugCaseBank';
import type {
  ComiteRemedyOptionId,
  Mesa2FixedFactsSpec,
  UGCaseFactsMode,
  UGCaseFolio,
} from '../../casebank/domain/ugCaseBankTypes';
import {
  UG_COMITE_TRANSPARENCIA_COMPOSITION,
  validateComiteResolution,
  type ComiteMemberId,
  type ComiteMemberVote,
  type ComiteResolutionEvaluation,
  type ComiteResolutionSense,
  type ComiteSessionProposal,
  type ComiteVoteChoice,
} from '../domain/comiteResolutionContract';
import { validatePruebaDeDano, type PruebaDeDanoInput, type PruebaDeDanoValidationResult } from '../domain/pruebaDeDanoValidator';
import type { RedactionEvaluationResult } from '../domain/redactionEngine';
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
import { CaseImpactEpilogue } from '../../training/ui/CaseImpactEpilogue';
import './mesa2Desk.css';

export interface Mesa2ComiteDeskProps {
  readonly expedienteFolio: string;
  readonly caseFolio?: UGCaseFolio;
  readonly factsMode?: UGCaseFactsMode;
  readonly fixedFacts?: Mesa2FixedFactsSpec;
  readonly continuesToMesa3?: boolean;
  readonly pendingComplaintSummary?: string;
  readonly redactionResult: RedactionEvaluationResult;
  readonly initialComiteProposal?: ComiteSessionProposal | null;
  readonly initialPruebaDeDanoInput?: PruebaDeDanoInput | null;
  readonly sealedEvaluation?: ComiteResolutionEvaluation | null;
  readonly onSealAgreement: (input: {
    readonly proposal: ComiteSessionProposal;
    readonly comiteResult: ComiteResolutionEvaluation;
    readonly pruebaDeDanoInput: PruebaDeDanoInput | null;
    readonly pruebaDeDanoResult: PruebaDeDanoValidationResult | null;
  }) => void;
  readonly onBackToTestado: () => void;
  readonly onContinueToMesa3?: () => void;
  readonly onOpenFinalConstancia?: () => void;
  readonly onReturnHome: () => void;
}

const DEFAULT_VOTES: Readonly<Record<ComiteMemberId, ComiteVoteChoice>> = {
  PRESIDENCIA: 'APPROVE',
  VOCAL_ABOGADO_GENERAL: 'APPROVE',
  VOCAL_DEFENSORIA_DDHH: 'APPROVE',
  SECRETARIA_TECNICA: 'VOICE_ONLY',
};

export function Mesa2ComiteDesk({
  expedienteFolio,
  caseFolio,
  factsMode = 'FREE_LAB',
  fixedFacts,
  continuesToMesa3 = true,
  redactionResult,
  initialComiteProposal = null,
  initialPruebaDeDanoInput = null,
  sealedEvaluation = null,
  onSealAgreement,
  onBackToTestado,
  onContinueToMesa3,
  onOpenFinalConstancia,
  onReturnHome,
}: Mesa2ComiteDeskProps): React.JSX.Element {
  const locked = Boolean(sealedEvaluation?.valid);
  const isFixedFacts = factsMode === 'FIXED_FACTS' && Boolean(fixedFacts);

  const [sense, setSense] = useState<ComiteResolutionSense>(
    initialComiteProposal?.sense ?? (isFixedFacts ? 'CONFIRM' : 'MODIFY'),
  );
  const [selectedRemedyId, setSelectedRemedyId] = useState<ComiteRemedyOptionId | null>(
    isFixedFacts && locked ? (fixedFacts?.expectedRemedyId ?? null) : null,
  );
  const fallbackMotivationDraft =
    initialComiteProposal?.motivation ??
    fixedFacts?.defaultMotivationDraft ??
    'El Comité de Transparencia UG determina proteger como confidencial cualquier pronunciamiento sobre existencia de denuncias administrativas en trámite sin sanción firme conforme al Criterio SO/005/2024 y ordenar la corrección de la versión pública.';
  const legalBlocks = useMemo(
    () => getLegalBasisBlocksForStage('MESA2_COMITE', caseFolio ?? 'UG-2026-0142'),
    [caseFolio],
  );
  const [selectedBlockIds, setSelectedBlockIds] = useState<readonly string[]>([]);
  const [motivation, setMotivation] = useState<string>(fallbackMotivationDraft);
  const [votes, setVotes] = useState<Record<ComiteMemberId, ComiteVoteChoice>>(() => {
    if (!initialComiteProposal) return { ...DEFAULT_VOTES };
    const next = { ...DEFAULT_VOTES };
    for (const item of initialComiteProposal.votes) {
      next[item.memberId] = item.vote;
    }
    return next;
  });

  // Contexto normativo de deliberación UG
  const [declaresInexistence, setDeclaresInexistence] = useState<boolean>(
    initialComiteProposal?.context.declaresInexistence ?? false,
  );
  const [declaresClassification, setDeclaresClassification] = useState<boolean>(
    initialComiteProposal?.context.declaresClassification ?? true,
  );
  const [isZeroStatisticalResult, setIsZeroStatisticalResult] = useState<boolean>(
    initialComiteProposal?.context.isZeroStatisticalResult ?? false,
  );
  const [involvesPendingComplaint, setInvolvesPendingComplaint] = useState<boolean>(
    initialComiteProposal?.context.involvesPendingComplaintWithoutFinalSanction ?? true,
  );
  const [confirmsOrDeniesPendingComplaint, setConfirmsOrDeniesPendingComplaint] = useState<boolean>(
    initialComiteProposal?.context.confirmsOrDeniesPendingComplaintExistence ?? false,
  );
  const [protectsPronouncementAsConfidential, setProtectsPronouncementAsConfidential] = useState<boolean>(
    initialComiteProposal?.context.protectsPronouncementAsConfidential ?? true,
  );

  // Constructor de Prueba de Daño opcional / requerido si hay reserva temporal
  const [includePruebaDeDano, setIncludePruebaDeDano] = useState<boolean>(Boolean(initialPruebaDeDanoInput));
  const [legalCause, setLegalCause] = useState<string>(
    initialPruebaDeDanoInput?.legalCause ?? 'Obstrucción de investigación o procedimiento administrativo en trámite',
  );
  const [realDemonstrableRisk, setRealDemonstrableRisk] = useState<string>(
    initialPruebaDeDanoInput?.realDemonstrableRisk ?? '',
  );
  const [harmExceedsPublicInterest, setHarmExceedsPublicInterest] = useState<string>(
    initialPruebaDeDanoInput?.harmExceedsPublicInterest ?? '',
  );
  const [leastRestrictiveMeans, setLeastRestrictiveMeans] = useState<string>(
    initialPruebaDeDanoInput?.leastRestrictiveMeans ?? '',
  );
  const [initialYears, setInitialYears] = useState<number>(initialPruebaDeDanoInput?.initialYears ?? 2);
  const [extensionYears, setExtensionYears] = useState<number>(initialPruebaDeDanoInput?.extensionYears ?? 0);
  const [involvesHumanRights, setInvolvesHumanRights] = useState<boolean>(
    initialPruebaDeDanoInput?.involvesGrossHumanRightsViolations ?? false,
  );
  const [involvesCorruption, setInvolvesCorruption] = useState<boolean>(
    initialPruebaDeDanoInput?.involvesAccreditedCorruptionActs ?? false,
  );

  const [validationAttempt, setValidationAttempt] = useState<ComiteResolutionEvaluation | null>(sealedEvaluation);

  const pruebaDeDanoInput: PruebaDeDanoInput | null = includePruebaDeDano
    ? {
        legalCause,
        realDemonstrableRisk,
        harmExceedsPublicInterest,
        leastRestrictiveMeans,
        initialYears,
        extensionYears,
        involvesGrossHumanRightsViolations: involvesHumanRights,
        involvesAccreditedCorruptionActs: involvesCorruption,
      }
    : null;

  const livePruebaDeDanoResult = useMemo(
    () => (pruebaDeDanoInput ? validatePruebaDeDano(pruebaDeDanoInput) : null),
    [pruebaDeDanoInput],
  );

  const handleToggleLegalBlock = (blockId: string): void => {
    if (locked) return;
    const nextIds = selectedBlockIds.includes(blockId)
      ? selectedBlockIds.filter((id) => id !== blockId)
      : [...selectedBlockIds, blockId];
    setSelectedBlockIds(nextIds);
    setMotivation(assembleLegalBasisMotivation(legalBlocks, nextIds, fallbackMotivationDraft));
  };

  const appendDistractorIssues = (result: ComiteResolutionEvaluation): ComiteResolutionEvaluation => {
    const blockEval = evaluateLegalBasisSelection(legalBlocks, selectedBlockIds, fallbackMotivationDraft);
    if (!blockEval.hasDistractor) return result;
    const distractorIssues = blockEval.distractorsSelected.map((block) =>
      Object.freeze({
        code: 'MISSING_MOTIVATION' as const,
        message: block.distractorFeedback ?? `Criterio improcedente seleccionado (${block.citation}).`,
        normativeCriterion: block.citation,
      }),
    );
    return Object.freeze({
      ...result,
      valid: false,
      sealText: null,
      issues: Object.freeze([...result.issues, ...distractorIssues]),
    });
  };

  const handleEmitAgreement = (): void => {
    if (locked) return;
    const memberVotes: readonly ComiteMemberVote[] = UG_COMITE_TRANSPARENCIA_COMPOSITION.map((member) => ({
      memberId: member.memberId,
      vote: member.hasVote ? votes[member.memberId] : 'VOICE_ONLY',
    }));

    if (isFixedFacts && fixedFacts && caseFolio) {
      const proposal: ComiteSessionProposal = {
        sessionFolio: `CT-${expedienteFolio}`,
        sense,
        motivation,
        selectedCriteria: fixedFacts.expectedCriteria,
        votes: memberVotes,
        context: fixedFacts.comiteContext,
      };

      const fixedHarmResult = fixedFacts.submittedPruebaDeDano
        ? validatePruebaDeDano(fixedFacts.submittedPruebaDeDano)
        : null;

      const rawResult = evaluateCaseBankComiteDecision({
        folio: caseFolio,
        sense,
        selectedRemedyId,
        proposal,
      });
      const result = appendDistractorIssues(rawResult);

      setValidationAttempt(result);
      if (result.valid) {
        onSealAgreement({
          proposal,
          comiteResult: result,
          pruebaDeDanoInput: fixedFacts.submittedPruebaDeDano,
          pruebaDeDanoResult: fixedHarmResult,
        });
      }
      return;
    }

    const selectedCriteria: string[] = [];
    if (involvesPendingComplaint) selectedCriteria.push('Criterio SO/005/2024');
    if (declaresInexistence || isZeroStatisticalResult) {
      selectedCriteria.push('Criterio 1/16 IACIP / SO-012-2023');
    }

    const proposal: ComiteSessionProposal = {
      sessionFolio: `CT-${expedienteFolio}`,
      sense,
      motivation,
      selectedCriteria,
      votes: memberVotes,
      context: {
        declaresInexistence,
        declaresClassification,
        isZeroStatisticalResult,
        involvesPendingComplaintWithoutFinalSanction: involvesPendingComplaint,
        confirmsOrDeniesPendingComplaintExistence: confirmsOrDeniesPendingComplaint,
        protectsPronouncementAsConfidential,
        pruebaDeDanoResult: livePruebaDeDanoResult,
      },
    };

    const result = appendDistractorIssues(validateComiteResolution(proposal));
    setValidationAttempt(result);
    if (result.valid) {
      onSealAgreement({
        proposal,
        comiteResult: result,
        pruebaDeDanoInput,
        pruebaDeDanoResult: livePruebaDeDanoResult,
      });
    }
  };

  const activeResult = sealedEvaluation ?? validationAttempt;

  return (
    <section
      className="mesa2-desk"
      data-testid="mesa2-comite-desk"
      aria-label="Mesa 2 · Sesión del Comité de Transparencia UG"
    >
      <header className="mesa2-header">
        <div className="mesa2-brand">
          <span aria-hidden="true">CT</span>
          <div>
            COMITÉ UG
            <strong>Sesión Colegiada</strong>
          </div>
        </div>
        <div>
          <h1>Comité de Transparencia de la Universidad de Guanajuato</h1>
          <p className="mesa2-header__sub">
            Expediente <strong>{expedienteFolio}</strong> · Testado: {redactionResult.accuracyPercent}% precisión (
            {redactionResult.underRedactions} subtestado · {redactionResult.overRedactions} sobretestado)
            <HelpTooltip {...UG_HELP_GLOSSARY.COMITE_TRANSPARENCIA} />
          </p>
        </div>
        <div className="mesa2-header__actions">
          <button type="button" className="mesa2-btn-quiet" onClick={onBackToTestado}>
            Ver Testado
          </button>
          <button type="button" className="mesa2-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <ProceduralClock
        data={getProceduralClockForCaseStage({
          folio: caseFolio ?? expedienteFolio,
          stageKey: 'COMITE_UG_4_DIAS',
        })}
        contextNote="Sesión colegiada ante el Comité UG"
      />

      <p className="mesa2-mission-brief">
        Revisa el informe del área y el correo de solicitud (recuerda el plazo de 4 días hábiles
        <HelpTooltip {...UG_HELP_GLOSSARY.PLAZO_4_DIAS} />), y emite el acuerdo colegiado del Comité UG.
      </p>

      <div className="mesa2-workspace">
        <div className="mesa2-panel">
          <h2>Integración colegiada oficial (UG)</h2>
          <ul className="mesa2-list" aria-label="Integrantes del Comité de Transparencia UG">
            {UG_COMITE_TRANSPARENCIA_COMPOSITION.map((member) => (
              <li key={member.memberId}>
                <div>
                  <strong>{member.roleTitle}</strong> — {member.officeName}
                  <div>
                    <small>{member.hasVote ? 'Voz y voto' : 'Voz sin voto (Secretaría Técnica)'}</small>
                  </div>
                </div>
                {member.hasVote ? (
                  <select
                    aria-label={`Voto de ${member.officeName}`}
                    disabled={locked}
                    value={votes[member.memberId]}
                    onChange={(event) =>
                      setVotes((current) => ({
                        ...current,
                        [member.memberId]: event.currentTarget.value as ComiteVoteChoice,
                      }))
                    }
                  >
                    <option value="APPROVE">A favor</option>
                    <option value="REJECT">En contra</option>
                    <option value="ABSTAIN">Abstención</option>
                  </select>
                ) : (
                  <span data-testid="ut-voice-only-badge">
                    <strong>Voz sin voto</strong>
                  </span>
                )}
              </li>
            ))}
          </ul>

          {isFixedFacts && fixedFacts ? (
            <div className="mesa2-dossier-card" data-testid="mesa2-fixed-facts-dossier">
              <h3>{fixedFacts.areaReportTitle} (Solo lectura)</h3>
              <p>{fixedFacts.areaReportSummary}</p>
              <ul className="mesa2-readonly-facts" aria-label="Hechos procesales acreditados del expediente">
                {fixedFacts.factualHighlights.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>

              {fixedFacts.submittedPruebaDeDano && (
                <div className="mesa2-panel" data-testid="mesa2-fixed-harm-test-doc">
                  <h4>
                    Prueba de Daño remitida por el área (3/3 apartados · {fixedFacts.submittedPruebaDeDano.initialYears} años)
                    <HelpTooltip {...UG_HELP_GLOSSARY.PRUEBA_DE_DANO} />
                  </h4>
                  <p>
                    <strong>Causal invocada:</strong> {fixedFacts.submittedPruebaDeDano.legalCause}
                  </p>
                  <p>
                    <strong>1. Riesgo alegado:</strong> {fixedFacts.submittedPruebaDeDano.realDemonstrableRisk}
                  </p>
                  <p>
                    <strong>2. Ponderación de perjuicio:</strong> {fixedFacts.submittedPruebaDeDano.harmExceedsPublicInterest}
                  </p>
                  <p>
                    <strong>3. Medio menos restrictivo:</strong> {fixedFacts.submittedPruebaDeDano.leastRestrictiveMeans}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <>
              <h3>
                Constructor de Prueba de Daño
                <HelpTooltip {...UG_HELP_GLOSSARY.PRUEBA_DE_DANO} />
              </h3>
              <label className="mesa2-check">
                <input
                  type="checkbox"
                  checked={includePruebaDeDano}
                  disabled={locked}
                  onChange={(event) => setIncludePruebaDeDano(event.currentTarget.checked)}
                />
                Someter clasificación de reserva temporal mediante Prueba de Daño (máx. 5 + 5 años)
              </label>

              {includePruebaDeDano && livePruebaDeDanoResult && (
                <div className="mesa2-panel" data-testid="mesa2-prueba-de-dano-builder">
                  <p>
                    <strong>Elementos acreditados:</strong> {livePruebaDeDanoResult.completedElements}/3 ·{' '}
                    {livePruebaDeDanoResult.rejectedByAbsoluteException
                      ? 'RECHAZADA POR EXCEPCIÓN ABSOLUTA'
                      : livePruebaDeDanoResult.valid
                        ? 'Prueba de Daño válida'
                        : 'Pendiente de completar'}
                  </p>

                  <label>
                    Causal legal invocada
                    <input
                      type="text"
                      disabled={locked}
                      value={legalCause}
                      onChange={(event) => setLegalCause(event.currentTarget.value)}
                    />
                  </label>

                  <label>
                    1. Riesgo real, demostrable e identificable
                    <textarea
                      rows={2}
                      disabled={locked}
                      value={realDemonstrableRisk}
                      onChange={(event) => setRealDemonstrableRisk(event.currentTarget.value)}
                    />
                  </label>

                  <label>
                    2. Perjuicio superior al interés público general
                    <textarea
                      rows={2}
                      disabled={locked}
                      value={harmExceedsPublicInterest}
                      onChange={(event) => setHarmExceedsPublicInterest(event.currentTarget.value)}
                    />
                  </label>

                  <label>
                    3. Proporcionalidad y medio menos restrictivo
                    <textarea
                      rows={2}
                      disabled={locked}
                      value={leastRestrictiveMeans}
                      onChange={(event) => setLeastRestrictiveMeans(event.currentTarget.value)}
                    />
                  </label>

                  <div className="mesa2-grid">
                    <label>
                      Plazo ordinario (1–5 años)
                      <select
                        aria-label="Plazo ordinario de reserva"
                        disabled={locked}
                        value={initialYears}
                        onChange={(event) => setInitialYears(Number(event.currentTarget.value))}
                      >
                        {[1, 2, 3, 4, 5].map((year) => (
                          <option key={year} value={year}>
                            {year} años
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Prórroga excepcional (0–5 años)
                      <select
                        aria-label="Prórroga excepcional de reserva"
                        disabled={locked}
                        value={extensionYears}
                        onChange={(event) => setExtensionYears(Number(event.currentTarget.value))}
                      >
                        {[0, 1, 2, 3, 4, 5].map((year) => (
                          <option key={year} value={year}>
                            {year} años
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="mesa2-check">
                    <input
                      type="checkbox"
                      checked={involvesHumanRights}
                      disabled={locked}
                      onChange={(event) => setInvolvesHumanRights(event.currentTarget.checked)}
                    />
                    ¿Involucra violaciones graves a derechos humanos? (Excepción absoluta)
                  </label>
                  <label className="mesa2-check">
                    <input
                      type="checkbox"
                      checked={involvesCorruption}
                      disabled={locked}
                      onChange={(event) => setInvolvesCorruption(event.currentTarget.checked)}
                    />
                    ¿Involucra actos de corrupción acreditados? (Excepción absoluta)
                  </label>

                  {!livePruebaDeDanoResult.valid && (
                    <div className="mesa2-alert" role="alert" data-testid="mesa2-prueba-de-dano-issues">
                      <strong>Validación de Prueba de Daño:</strong>
                      <ul>
                        {livePruebaDeDanoResult.issues.map((issue) => (
                          <li key={issue.code}>{issue.message}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <aside className="mesa2-tray" aria-label="Determinación del Comité UG">
          {locked && activeResult?.sealText && (
            <div className="mesa2-stamp" data-testid="mesa2-comite-seal">
              <span>ACUERDO COLEGIADO</span>
              <strong>{activeResult.sealText}</strong>
              <small>Guardado para Mesa 3 · Solo lectura</small>
            </div>
          )}

          <h2>
            <ScaleIcon style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Determinación del Comité UG
          </h2>

          <div className="mesa2-panel">
            {isFixedFacts && fixedFacts ? (
              <div data-testid="mesa2-remedy-selector">
                <h3>Determinación jurídica del Comité UG</h3>
                <div className="mesa2-remedy-list" role="radiogroup" aria-label="Determinación jurídica del Comité UG">
                  {fixedFacts.remedyOptions.map((option) => (
                    <label
                      key={option.id}
                      className={`mesa2-remedy-option${selectedRemedyId === option.id ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`mesa2-remedy-${expedienteFolio}`}
                        value={option.id}
                        checked={selectedRemedyId === option.id}
                        disabled={locked}
                        onChange={() => setSelectedRemedyId(option.id)}
                      />
                      <div>
                        <strong>{option.label}</strong>
                        <small>{option.description}</small>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <h3>Control de criterios e incompatibilidades</h3>
                <label className="mesa2-check">
                  <input
                    type="checkbox"
                    checked={declaresClassification}
                    disabled={locked}
                    onChange={(event) => setDeclaresClassification(event.currentTarget.checked)}
                  />
                  Incluye declaratoria de clasificación (confidencialidad / reserva)
                </label>
                <label className="mesa2-check">
                  <input
                    type="checkbox"
                    checked={declaresInexistence}
                    disabled={locked}
                    onChange={(event) => setDeclaresInexistence(event.currentTarget.checked)}
                  />
                  El proyecto pretende declarar inexistencia formal simultánea (Criterio 1/16 IACIP / SO-012-2023)
                </label>
                <label className="mesa2-check">
                  <input
                    type="checkbox"
                    checked={isZeroStatisticalResult}
                    disabled={locked}
                    onChange={(event) => setIsZeroStatisticalResult(event.currentTarget.checked)}
                  />
                  El dato consultado corresponde a un cero estadístico
                </label>
                <label className="mesa2-check">
                  <input
                    type="checkbox"
                    checked={involvesPendingComplaint}
                    disabled={locked}
                    onChange={(event) => setInvolvesPendingComplaint(event.currentTarget.checked)}
                  />
                  Denuncia administrativa en trámite sin sanción firme (Criterio SO/005/2024)
                </label>
                {involvesPendingComplaint && (
                  <>
                    <label className="mesa2-check">
                      <input
                        type="checkbox"
                        checked={confirmsOrDeniesPendingComplaint}
                        disabled={locked}
                        onChange={(event) => setConfirmsOrDeniesPendingComplaint(event.currentTarget.checked)}
                      />
                      El proyecto confirma o niega la existencia de la denuncia en trámite
                    </label>
                    <label className="mesa2-check">
                      <input
                        type="checkbox"
                        checked={protectsPronouncementAsConfidential}
                        disabled={locked}
                        onChange={(event) => setProtectsPronouncementAsConfidential(event.currentTarget.checked)}
                      />
                      Proteger el pronunciamiento sobre existencia/inexistencia como confidencial (Criterio SO/005/2024)
                    </label>
                  </>
                )}
              </>
            )}
          </div>

          <div className="mesa2-panel">
            <h3>Sentido de resolución</h3>
            <div className="mesa2-sense-row" role="group" aria-label="Sentido de resolución del Comité">
              {(
                [
                  { id: 'CONFIRM', label: 'Confirmar' },
                  { id: 'MODIFY', label: 'Modificar' },
                  { id: 'REVOKE', label: 'Revocar' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className="mesa2-sense-btn"
                  aria-pressed={sense === option.id}
                  disabled={locked}
                  onClick={() => setSense(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <LegalBasisBlockSelector
              heading="Bloques de fundamentación jurídica"
              blocks={legalBlocks}
              selectedIds={selectedBlockIds}
              motivationValue={motivation}
              locked={locked}
              testIdPrefix="mesa2"
              previewLabel="Vista previa editable de motivación del acuerdo"
              onToggleBlock={handleToggleLegalBlock}
              onMotivationChange={setMotivation}
            />

            {!locked && (
              <button type="button" className="mesa2-btn-gold" onClick={handleEmitAgreement}>
                Emitir acuerdo del Comité UG
              </button>
            )}
          </div>

          {activeResult && !activeResult.valid && (
            <div className="mesa2-alert" role="alert" data-testid="mesa2-comite-errors">
              <strong>Incompatibilidades normativas detectadas:</strong>
              <ul>
                {activeResult.issues.map((issue) => (
                  <li key={issue.code}>
                    <strong>[{issue.normativeCriterion}]</strong> {issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {locked && activeResult?.valid && (
            <div className="mesa2-panel" data-testid="mesa2-mesa3-handoff-summary" role="status">
              <h3>
                {continuesToMesa3
                  ? 'Acuerdo sellado y listo para Mesa 3'
                  : 'Expediente concluido en Mesa 2'}
              </h3>
              <p>
                <strong>Resolución:</strong> {activeResult.sealText} ({activeResult.votingApproveCount}/3 votos a favor; UT Secretaría Técnica en voz sin voto).
              </p>
              <p>
                <strong>Resultado del testado guardado:</strong>{' '}
                {redactionResult.underRedactions} subtestados · {redactionResult.overRedactions} sobretestados.
              </p>
              {!continuesToMesa3 && (
                <CaseImpactEpilogue
                  folio={caseFolio ?? 'UG-2026-0215'}
                  scorePercent={redactionResult.accuracyPercent}
                />
              )}
              {continuesToMesa3 && onContinueToMesa3 ? (
                <button type="button" className="mesa2-btn-gold" data-testid="mesa2-continue-to-mesa3" onClick={onContinueToMesa3}>
                  Continuar a Mesa 3 (Autoridad Garante) →
                </button>
              ) : (
                <div className="mesa2-toolbar__group">
                  {onOpenFinalConstancia && (
                    <button
                      type="button"
                      className="mesa2-btn-gold"
                      data-testid="mesa2-view-constancia"
                      onClick={onOpenFinalConstancia}
                    >
                      Ver constancia de expediente concluido →
                    </button>
                  )}
                  <button type="button" className="mesa2-btn-quiet" onClick={onReturnHome}>
                    Volver al Banco de Expedientes →
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
