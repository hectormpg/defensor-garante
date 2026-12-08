import { Suspense, lazy, useMemo, useState } from 'react';
import {
  getMesa2StorageKeyForFolio,
  getMesa3StorageKeyForFolio,
  getUGCaseByFolio,
} from '../../casebank/domain/ugCaseBank';
import type { UGCaseFactsMode, UGCaseFolio, UGCaseMesa3Deliverable } from '../../casebank/domain/ugCaseBankTypes';
import { createBrowserCaseBankProgressStore } from '../../casebank/persistence/caseBankProgressStore';
import { SolicitudRemisionModal } from '../../casebank/ui/SolicitudRemisionModal';
import { getMeritLabel, UG_CASE_IMPACT_EPILOGUES } from '../../training/domain/trainingProfile';
import { createBrowserTrainingStore } from '../../training/persistence/trainingStore';
import type { Mesa2ToMesa3Handoff } from '../../mesa2/domain/longitudinalCase';
import { createBrowserMesa2ExpedienteStore } from '../../mesa2/persistence/mesa2ExpedienteStore';
import {
  evaluateAdmissibility,
  type AdmissibilityInput,
} from '../domain/admissibilityEngine';
import { analyzeLongitudinalGrievance } from '../domain/longitudinalGrievanceAnalyzer';
import type { PublicInterestTestInput, PublicInterestTestResult } from '../domain/publicInterestTestValidator';
import type {
  ComplianceEvaluationInput,
  ComplianceEvaluationResult,
  Mesa3ResolutionEvaluation,
} from '../domain/resolutionAndComplianceEngine';
import {
  createBrowserMesa3ExpedienteStore,
  type Mesa3ExpedienteRecord,
} from '../persistence/mesa3ExpedienteStore';
import { Mesa3AdmissibilityDesk } from './Mesa3AdmissibilityDesk';
import { Mesa3ComplianceDesk } from './Mesa3ComplianceDesk';
import { Mesa3ResolutionDesk } from './Mesa3ResolutionDesk';
import './mesa3Desk.css';

const LazyMesa3PonenciaRoom3D = lazy(async () => {
  const mod = await import('./Mesa3PonenciaRoom3D');
  return { default: mod.Mesa3PonenciaRoom3D };
});

export interface Mesa3ExperienceProps {
  readonly caseFolio?: UGCaseFolio;
  readonly factsMode?: UGCaseFactsMode;
  readonly initialHandoff?: Mesa2ToMesa3Handoff | null;
  readonly initialViewMode?: '3D' | 'DESK';
  readonly initialMode?: 'PRACTICE' | 'EVALUATION';
  readonly onOpenFinalConstancia?: (folio: UGCaseFolio) => void;
  readonly onProgressUpdated?: () => void;
  readonly onBack: () => void;
}

const DEFAULT_ADMISSIBILITY_INPUT: AdmissibilityInput = {
  businessDaysElapsed: 10,
  missingCorrectableRequirements: false,
  preventionIssued: false,
  preventionCuredWithinFiveDays: false,
  challengesTruthfulness: false,
  isSimpleInquiry: false,
  expandsOriginalRequest: false,
  isConsentedAct: false,
  appellantWithdrew: false,
  renderedMootDuringProceeding: false,
};

function loadMesa2Source(
  mesa2StorageKey: string,
  createFallback: () => Mesa2ToMesa3Handoff,
): { readonly handoff: Mesa2ToMesa3Handoff; readonly origin: 'MESA2_STORED' | 'DIRECT_FALLBACK_SNAPSHOT' } {
  try {
    const stored = createBrowserMesa2ExpedienteStore(undefined, mesa2StorageKey).loadHandoff();
    if (stored) return { handoff: stored, origin: 'MESA2_STORED' };
  } catch {
    // Fallback below
  }
  return { handoff: createFallback(), origin: 'DIRECT_FALLBACK_SNAPSHOT' };
}

function loadMesa3Record(mesa3StorageKey: string): Mesa3ExpedienteRecord | null {
  try {
    return createBrowserMesa3ExpedienteStore(undefined, mesa3StorageKey).loadRecord();
  } catch {
    return null;
  }
}

export function Mesa3Experience({
  caseFolio = 'UG-2026-0142',
  factsMode = 'FREE_LAB',
  initialHandoff = null,
  initialViewMode = 'DESK',
  initialMode,
  onOpenFinalConstancia,
  onProgressUpdated,
  onBack,
}: Mesa3ExperienceProps): React.JSX.Element {
  const caseEntry = getUGCaseByFolio(caseFolio);
  const mesa3Config = caseEntry.mesa3 ?? getUGCaseByFolio('UG-2026-0142').mesa3!;
  const resolvedCaseEntry = caseEntry.mesa3 ? caseEntry : { ...caseEntry, mesa3: mesa3Config };
  const mesa2StorageKey = getMesa2StorageKeyForFolio(caseFolio);
  const mesa3StorageKey = getMesa3StorageKeyForFolio(caseFolio);
  const isFixedFacts = factsMode === 'FIXED_FACTS';

  const [viewMode, setViewMode] = useState<'3D' | 'DESK'>(initialViewMode);
  const resolvedInitialMode: 'PRACTICE' | 'EVALUATION' =
    initialMode ?? initialHandoff?.mesa1Handoff.sourceMode ?? 'PRACTICE';
  const [storedRecord, setStoredRecord] = useState<Mesa3ExpedienteRecord | null>(() => loadMesa3Record(mesa3StorageKey));
  const [phase, setPhase] = useState<'ADMISSIBILITY' | 'RESOLUTION' | 'COMPLIANCE'>('ADMISSIBILITY');
  const [admissibilityValidated, setAdmissibilityValidated] = useState<boolean>(
    () => !isFixedFacts || Boolean(storedRecord?.resolutionResult.valid),
  );
  const [filteredLitisSummary, setFilteredLitisSummary] = useState<string | undefined>(
    () => mesa3Config.resolutionRule?.filteredLitisNote,
  );

  const source = useMemo(() => {
    if (initialHandoff) return { handoff: initialHandoff, origin: 'MESA2_STORED' as const };
    return loadMesa2Source(mesa2StorageKey, mesa3Config.createFallbackMesa2Snapshot);
  }, [initialHandoff, mesa2StorageKey, mesa3Config]);

  const grievanceAnalysis = useMemo(
    () => analyzeLongitudinalGrievance(source.handoff, source.origin),
    [source],
  );

  const [admissibilityInput, setAdmissibilityInput] = useState<AdmissibilityInput>(
    () =>
      storedRecord?.admissibilityInput ??
      (isFixedFacts ? mesa3Config.admissibilityFixedFacts.fixedInput : DEFAULT_ADMISSIBILITY_INPUT),
  );

  const admissibilityResult = useMemo(
    () => evaluateAdmissibility(admissibilityInput),
    [admissibilityInput],
  );

  const [sealedResolution, setSealedResolution] = useState<Mesa3ResolutionEvaluation | null>(
    () => storedRecord?.resolutionResult ?? null,
  );
  const [resolutionMotivation, setResolutionMotivation] = useState<string>(
    () => storedRecord?.resolutionMotivation ?? '',
  );
  const [publicInterestInput, setPublicInterestInput] = useState<PublicInterestTestInput | null>(
    () => storedRecord?.publicInterestInput ?? null,
  );
  const [publicInterestResult, setPublicInterestResult] = useState<PublicInterestTestResult | null>(
    () => storedRecord?.publicInterestResult ?? null,
  );
  const [sealedCompliance, setSealedCompliance] = useState<ComplianceEvaluationResult | null>(
    () => storedRecord?.complianceResult ?? null,
  );
  const [complianceInput, setComplianceInput] = useState<ComplianceEvaluationInput | null>(
    () => storedRecord?.complianceInput ?? null,
  );

  const persistRecord = (nextRecord: Mesa3ExpedienteRecord): void => {
    setStoredRecord(nextRecord);
    try {
      createBrowserMesa3ExpedienteStore(undefined, mesa3StorageKey).saveRecord(nextRecord);
    } catch {
      // Safe fallback when storage unavailable
    }
  };

  const handleSealResolution = (input: {
    readonly motivation: string;
    readonly publicInterestInput: PublicInterestTestInput | null;
    readonly publicInterestResult: PublicInterestTestResult | null;
    readonly resolutionResult: Mesa3ResolutionEvaluation;
  }): void => {
    setSealedResolution(input.resolutionResult);
    setResolutionMotivation(input.motivation);
    setPublicInterestInput(input.publicInterestInput);
    setPublicInterestResult(input.publicInterestResult);

    persistRecord({
      recordVersion: 1,
      resourceFolio: grievanceAnalysis.resourceFolio,
      admissibilityInput,
      admissibilityResult,
      publicInterestInput: input.publicInterestInput,
      publicInterestResult: input.publicInterestResult,
      resolutionMotivation: input.motivation,
      resolutionResult: input.resolutionResult,
      complianceInput,
      complianceResult: sealedCompliance,
      updatedAt: new Date().toISOString(),
    });
  };

  const meritScorePercent =
    caseEntry.entryMesa === 'MESA3'
      ? 100
      : source.handoff.redactionResult.accuracyPercent;

  const handleRecordCompliance = (nextInput: ComplianceEvaluationInput, result: ComplianceEvaluationResult): void => {
    if (!sealedResolution) return;
    setComplianceInput(nextInput);
    setSealedCompliance(result);

    persistRecord({
      recordVersion: 1,
      resourceFolio: grievanceAnalysis.resourceFolio,
      admissibilityInput,
      admissibilityResult,
      publicInterestInput,
      publicInterestResult,
      resolutionMotivation,
      resolutionResult: sealedResolution,
      complianceInput: nextInput,
      complianceResult: result,
      updatedAt: new Date().toISOString(),
    });

    try {
      const completedAt = new Date().toISOString();
      const mesa3Deliverable: UGCaseMesa3Deliverable = {
        admisibilidad:
          admissibilityResult.verdict === 'ADMIT'
            ? 'Admitido a estudio de fondo'
            : admissibilityResult.verdict === 'PREVENT'
              ? 'Prevención procesal'
              : admissibilityResult.verdict === 'DISMISS_SOBRESEIMIENTO'
                ? 'Sobreseimiento'
                : 'Desechamiento',
        sentidoResolucion: sealedResolution.sense,
        medidasCumplimiento: result.outcome,
        dictamenFinal: result.sealText,
        completedAt,
      };
      createBrowserCaseBankProgressStore().markMesa3Completed(caseEntry.folio, result.sealText, mesa3Deliverable);
      const epilogue = UG_CASE_IMPACT_EPILOGUES[caseEntry.folio];
      createBrowserTrainingStore().recordCaseMerit({
        folio: caseEntry.folio,
        scorePercent: meritScorePercent,
        meritLabel: getMeritLabel(meritScorePercent),
        resolutionSummary: result.sealText,
        impactHeadline: epilogue.headline,
        impactText: epilogue.impactText,
        completedAt,
      });
      onProgressUpdated?.();
    } catch {
      // Safe fallback
    }
  };

  const handleReset = (): void => {
    try {
      createBrowserMesa3ExpedienteStore(undefined, mesa3StorageKey).clearRecord();
      createBrowserTrainingStore().clearCaseMerit(caseEntry.folio);
      if (caseEntry.entryMesa === 'MESA3') {
        createBrowserCaseBankProgressStore().resetCase(caseEntry.folio);
        onProgressUpdated?.();
      }
    } catch {
      // Ignore storage errors
    }
    setStoredRecord(null);
    setAdmissibilityInput(
      isFixedFacts ? mesa3Config.admissibilityFixedFacts.fixedInput : DEFAULT_ADMISSIBILITY_INPUT,
    );
    setAdmissibilityValidated(!isFixedFacts);
    setFilteredLitisSummary(mesa3Config.resolutionRule?.filteredLitisNote);
    setSealedResolution(null);
    setResolutionMotivation('');
    setPublicInterestInput(null);
    setPublicInterestResult(null);
    setComplianceInput(null);
    setSealedCompliance(null);
    setPhase('ADMISSIBILITY');
  };

  const accumulatedAntecedents = useMemo(() => {
    const h = source.handoff;
    const m1 = h.mesa1Handoff;
    if (h.mesa1Handoff.origin === 'DIRECT_PILOT' && caseEntry.entryMesa === 'MESA3') return null;
    const m1Part =
      m1.origin === 'MESA1_CONTINUITY'
        ? `Mesa 1 (${m1.receptionFolio ?? m1.sourceCaseId}, Turnado: ${m1.routingAreaIds.join(', ') || 'UG'}, Búsqueda: ${m1.searchOutcome}${m1.outputLabel ? `, Salida: ${m1.outputLabel}` : ''})`
        : `Mesa 1 (${m1.sourceCaseId})`;
    const m2Part = `Mesa 2 (${h.comiteResult.sealText ?? 'Acuerdo Comité'} · ${h.redactionResult.accuracyPercent}% testado)`;
    return `${m1Part} → ${m2Part}`;
  }, [caseEntry.entryMesa, source.handoff]);

  if (viewMode === '3D') {
    return (
      <Suspense
        fallback={
          <div className="mesa1-office-loading" role="status">
            Cargando Sala de Ponencia de Autoridad Garante 3D…
          </div>
        }
      >
        <LazyMesa3PonenciaRoom3D
          caseEntry={resolvedCaseEntry}
          factsMode={factsMode}
          handoff={source.handoff}
          grievanceAnalysis={grievanceAnalysis}
          admissibilityValidated={admissibilityValidated}
          filteredLitisSummary={filteredLitisSummary}
          admissibilityInput={admissibilityInput}
          admissibilityResult={admissibilityResult}
          resolutionMotivation={resolutionMotivation}
          publicInterestInput={publicInterestInput}
          sealedResolution={sealedResolution}
          complianceInput={complianceInput}
          sealedCompliance={sealedCompliance}
          meritScorePercent={meritScorePercent}
          initialMode={resolvedInitialMode}
          accumulatedAntecedents={accumulatedAntecedents}
          onAdmissibilityInputChange={setAdmissibilityInput}
          onAdmissibilityValidated={(summary) => {
            setAdmissibilityValidated(true);
            if (summary) setFilteredLitisSummary(summary);
          }}
          onSealResolution={handleSealResolution}
          onRecordCompliance={handleRecordCompliance}
          onOpenFinalConstancia={onOpenFinalConstancia ? () => onOpenFinalConstancia(caseEntry.folio) : undefined}
          onOpenDeskMode={() => setViewMode('DESK')}
          onReset={handleReset}
          onBack={onBack}
        />
      </Suspense>
    );
  }

  return (
    <main className="mesa3-shell" data-testid="mesa3-experience">
      <div className="mesa3-tabs" role="tablist" aria-label="Fases de Mesa 3 · Autoridad Garante">
        <button
          type="button"
          role="tab"
          className="mesa3-tab"
          aria-selected={phase === 'ADMISSIBILITY'}
          onClick={() => setPhase('ADMISSIBILITY')}
        >
          1. Admisibilidad ({grievanceAnalysis.resourceFolio})
        </button>
        <button
          type="button"
          role="tab"
          className="mesa3-tab"
          aria-selected={phase === 'RESOLUTION'}
          disabled={isFixedFacts && !admissibilityValidated}
          onClick={() => setPhase('RESOLUTION')}
        >
          2. Estudio de Fondo y Resolución
        </button>
        <button
          type="button"
          role="tab"
          className="mesa3-tab"
          aria-selected={phase === 'COMPLIANCE'}
          disabled={!sealedResolution?.valid}
          onClick={() => setPhase('COMPLIANCE')}
        >
          3. Cumplimiento y Apremio
        </button>
        <button
          type="button"
          className="mesa3-tab"
          data-testid="mesa3-open-3d-btn"
          onClick={() => setViewMode('3D')}
        >
          Sala 3D · Ponencia AG
        </button>
        {(sealedResolution || sealedCompliance) && (
          <button type="button" className="mesa3-tab" onClick={handleReset}>
            Reiniciar recurso {grievanceAnalysis.resourceFolio}
          </button>
        )}
      </div>

      {phase === 'ADMISSIBILITY' && (
        <Mesa3AdmissibilityDesk
          caseFolio={caseEntry.folio}
          resourceFolio={grievanceAnalysis.resourceFolio}
          factsMode={factsMode}
          fixedFacts={mesa3Config.admissibilityFixedFacts}
          admissibilityValidated={admissibilityValidated}
          onAdmissibilityValidated={(summary) => {
            setAdmissibilityValidated(true);
            if (summary) setFilteredLitisSummary(summary);
          }}
          input={admissibilityInput}
          result={admissibilityResult}
          locked={Boolean(sealedResolution?.valid)}
          onInputChange={setAdmissibilityInput}
          onContinueToResolution={() => setPhase('RESOLUTION')}
          accumulatedAntecedents={accumulatedAntecedents}
          onReturnHome={onBack}
        />
      )}

      {phase === 'RESOLUTION' && (
        <Mesa3ResolutionDesk
          caseFolio={caseEntry.folio}
          factsMode={factsMode}
          filteredLitisNote={filteredLitisSummary}
          defaultMotivationDraft={mesa3Config.resolutionRule?.defaultMotivationDraft}
          handoff={source.handoff}
          admissibility={admissibilityResult}
          grievanceAnalysis={grievanceAnalysis}
          initialSense={sealedResolution?.sense}
          initialMotivation={resolutionMotivation || undefined}
          initialPublicInterest={publicInterestInput}
          sealedResolution={sealedResolution}
          onSealResolution={handleSealResolution}
          onBackToAdmissibility={() => setPhase('ADMISSIBILITY')}
          onContinueToCompliance={() => setPhase('COMPLIANCE')}
          onReturnHome={onBack}
        />
      )}

      {phase === 'COMPLIANCE' && sealedResolution?.valid && (
        <Mesa3ComplianceDesk
          caseFolio={caseEntry.folio}
          meritScorePercent={meritScorePercent}
          resourceFolio={grievanceAnalysis.resourceFolio}
          resolutionSense={sealedResolution.sense}
          factsMode={factsMode}
          fixedFacts={mesa3Config.complianceFixedFacts}
          initialComplianceInput={complianceInput}
          sealedCompliance={sealedCompliance}
          onRecordCompliance={handleRecordCompliance}
          onBackToResolution={() => setPhase('RESOLUTION')}
          onOpenFinalConstancia={onOpenFinalConstancia ? () => onOpenFinalConstancia(caseEntry.folio) : undefined}
          onReturnHome={onBack}
        />
      )}
      <SolicitudRemisionModal folio={caseEntry.folio} email={caseEntry.remisionEmail} />
    </main>
  );
}
