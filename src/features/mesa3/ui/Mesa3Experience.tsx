import { useMemo, useState } from 'react';
import type { Mesa2ToMesa3Handoff } from '../../mesa2/domain/longitudinalCase';
import { createBrowserMesa2ExpedienteStore } from '../../mesa2/persistence/mesa2ExpedienteStore';
import {
  evaluateAdmissibility,
  type AdmissibilityInput,
} from '../domain/admissibilityEngine';
import {
  analyzeLongitudinalGrievance,
  createFallbackUG20260142Mesa2Snapshot,
} from '../domain/longitudinalGrievanceAnalyzer';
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

export interface Mesa3ExperienceProps {
  readonly initialHandoff?: Mesa2ToMesa3Handoff | null;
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

function loadMesa2Source(): { readonly handoff: Mesa2ToMesa3Handoff; readonly origin: 'MESA2_STORED' | 'DIRECT_FALLBACK_SNAPSHOT' } {
  try {
    const stored = createBrowserMesa2ExpedienteStore().loadHandoff();
    if (stored) return { handoff: stored, origin: 'MESA2_STORED' };
  } catch {
    // Fallback below
  }
  return { handoff: createFallbackUG20260142Mesa2Snapshot(), origin: 'DIRECT_FALLBACK_SNAPSHOT' };
}

function loadMesa3Record(): Mesa3ExpedienteRecord | null {
  try {
    return createBrowserMesa3ExpedienteStore().loadRecord();
  } catch {
    return null;
  }
}

export function Mesa3Experience({ initialHandoff = null, onBack }: Mesa3ExperienceProps): React.JSX.Element {
  const [storedRecord, setStoredRecord] = useState<Mesa3ExpedienteRecord | null>(() => loadMesa3Record());
  const [phase, setPhase] = useState<'ADMISSIBILITY' | 'RESOLUTION' | 'COMPLIANCE'>('ADMISSIBILITY');

  const source = useMemo(() => {
    if (initialHandoff) return { handoff: initialHandoff, origin: 'MESA2_STORED' as const };
    return loadMesa2Source();
  }, [initialHandoff]);

  const grievanceAnalysis = useMemo(
    () => analyzeLongitudinalGrievance(source.handoff, source.origin),
    [source],
  );

  const [admissibilityInput, setAdmissibilityInput] = useState<AdmissibilityInput>(
    () => storedRecord?.admissibilityInput ?? DEFAULT_ADMISSIBILITY_INPUT,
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
      createBrowserMesa3ExpedienteStore().saveRecord(nextRecord);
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
  };

  const handleReset = (): void => {
    try {
      createBrowserMesa3ExpedienteStore().clearRecord();
    } catch {
      // Ignore storage errors
    }
    setStoredRecord(null);
    setAdmissibilityInput(DEFAULT_ADMISSIBILITY_INPUT);
    setSealedResolution(null);
    setResolutionMotivation('');
    setPublicInterestInput(null);
    setPublicInterestResult(null);
    setComplianceInput(null);
    setSealedCompliance(null);
    setPhase('ADMISSIBILITY');
  };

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
        {(sealedResolution || sealedCompliance) && (
          <button type="button" className="mesa3-tab" onClick={handleReset}>
            Reiniciar recurso {grievanceAnalysis.resourceFolio}
          </button>
        )}
      </div>

      {phase === 'ADMISSIBILITY' && (
        <Mesa3AdmissibilityDesk
          resourceFolio={grievanceAnalysis.resourceFolio}
          input={admissibilityInput}
          result={admissibilityResult}
          locked={Boolean(sealedResolution?.valid)}
          onInputChange={setAdmissibilityInput}
          onContinueToResolution={() => setPhase('RESOLUTION')}
          onReturnHome={onBack}
        />
      )}

      {phase === 'RESOLUTION' && (
        <Mesa3ResolutionDesk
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
          resourceFolio={grievanceAnalysis.resourceFolio}
          resolutionSense={sealedResolution.sense}
          initialComplianceInput={complianceInput}
          sealedCompliance={sealedCompliance}
          onRecordCompliance={handleRecordCompliance}
          onBackToResolution={() => setPhase('RESOLUTION')}
          onReturnHome={onBack}
        />
      )}
    </main>
  );
}
