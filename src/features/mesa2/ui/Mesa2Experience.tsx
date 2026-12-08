import { Suspense, lazy, useState } from 'react';
import { getMesa2StorageKeyForFolio, getUGCaseByFolio } from '../../casebank/domain/ugCaseBank';
import type { UGCaseFactsMode, UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import { createBrowserCaseBankProgressStore } from '../../casebank/persistence/caseBankProgressStore';
import { SolicitudRemisionModal } from '../../casebank/ui/SolicitudRemisionModal';
import { getMeritLabel, UG_CASE_IMPACT_EPILOGUES } from '../../training/domain/trainingProfile';
import { createBrowserTrainingStore } from '../../training/persistence/trainingStore';
import type { ComiteResolutionEvaluation, ComiteSessionProposal } from '../domain/comiteResolutionContract';
import {
  buildMesa2ToMesa3Handoff,
  type Mesa1ToMesa2Handoff,
  type Mesa2ToMesa3Handoff,
} from '../domain/longitudinalCase';
import type { PruebaDeDanoInput, PruebaDeDanoValidationResult } from '../domain/pruebaDeDanoValidator';
import {
  evaluateRedactions,
  type PlayerRedactionMark,
  type RedactionEvaluationResult,
} from '../domain/redactionEngine';
import { createBrowserMesa2ExpedienteStore } from '../persistence/mesa2ExpedienteStore';
import { Mesa2ComiteDesk } from './Mesa2ComiteDesk';
import { Mesa2TestadoDesk } from './Mesa2TestadoDesk';
import './mesa2Desk.css';

const LazyMesa2ComiteRoom3D = lazy(async () => {
  const mod = await import('./Mesa2ComiteRoom3D');
  return { default: mod.Mesa2ComiteRoom3D };
});

export interface Mesa2ExperienceProps {
  readonly caseFolio?: UGCaseFolio;
  readonly factsMode?: UGCaseFactsMode;
  readonly initialHandoff?: Mesa1ToMesa2Handoff | null;
  readonly initialViewMode?: '3D' | 'DESK';
  readonly onContinueToMesa3?: (handoff: Mesa2ToMesa3Handoff) => void;
  readonly onProgressUpdated?: () => void;
  readonly onBack: () => void;
}

function loadStoredExpediente(storageKey: string): Mesa2ToMesa3Handoff | null {
  try {
    return createBrowserMesa2ExpedienteStore(undefined, storageKey).loadHandoff();
  } catch {
    return null;
  }
}

export function Mesa2Experience({
  caseFolio = 'UG-2026-0142',
  factsMode = 'FREE_LAB',
  initialHandoff = null,
  initialViewMode = 'DESK',
  onContinueToMesa3,
  onProgressUpdated,
  onBack,
}: Mesa2ExperienceProps): React.JSX.Element {
  const caseEntry = getUGCaseByFolio(caseFolio);
  const mesa2Config = caseEntry.mesa2 ?? getUGCaseByFolio('UG-2026-0142').mesa2!;
  const resolvedCaseEntry = caseEntry.mesa2 ? caseEntry : { ...caseEntry, mesa2: mesa2Config };
  const storageKey = getMesa2StorageKeyForFolio(caseFolio);

  const [viewMode, setViewMode] = useState<'3D' | 'DESK'>(initialViewMode);
  const [stored] = useState<Mesa2ToMesa3Handoff | null>(() => loadStoredExpediente(storageKey));
  const [phase, setPhase] = useState<'TESTADO' | 'COMITE'>('TESTADO');
  const [mesa1Handoff, setMesa1Handoff] = useState<Mesa1ToMesa2Handoff>(
    () => initialHandoff ?? stored?.mesa1Handoff ?? mesa2Config.defaultMesa1Handoff,
  );
  const [marks, setMarks] = useState<readonly PlayerRedactionMark[]>(() => stored?.lockedMarks ?? []);
  const [redactionResult, setRedactionResult] = useState<RedactionEvaluationResult | null>(
    () => stored?.redactionResult ?? null,
  );
  const [sealedHandoff, setSealedHandoff] = useState<Mesa2ToMesa3Handoff | null>(() => stored);

  const testadoLocked = redactionResult !== null;

  const handleConfirmRedactions = (): void => {
    if (testadoLocked) return;
    const evaluated = evaluateRedactions(
      mesa2Config.documentId,
      mesa2Config.semanticRegions,
      marks,
    );
    setRedactionResult(evaluated);
  };

  const handleSealComiteAgreement = (input: {
    readonly proposal: ComiteSessionProposal;
    readonly comiteResult: ComiteResolutionEvaluation;
    readonly pruebaDeDanoInput: PruebaDeDanoInput | null;
    readonly pruebaDeDanoResult: PruebaDeDanoValidationResult | null;
  }): void => {
    if (!redactionResult) return;
    const nextHandoff = buildMesa2ToMesa3Handoff({
      expedienteFolio: caseEntry.folio,
      mesa1Handoff,
      documentId: mesa2Config.documentId,
      lockedMarks: marks,
      redactionResult,
      pruebaDeDanoInput: input.pruebaDeDanoInput,
      pruebaDeDanoResult: input.pruebaDeDanoResult,
      comiteProposal: input.proposal,
      comiteResult: input.comiteResult,
      sealedAt: new Date().toISOString(),
    });
    setSealedHandoff(nextHandoff);
    try {
      createBrowserMesa2ExpedienteStore(undefined, storageKey).saveHandoff(nextHandoff);
      const summaryText = `${input.comiteResult.sealText ?? 'Acuerdo sellado'} · ${redactionResult.accuracyPercent}% testado`;
      createBrowserCaseBankProgressStore().markMesa2Completed(
        caseEntry.folio,
        summaryText,
      );
      if (!mesa2Config.continuesToMesa3) {
        const epilogue = UG_CASE_IMPACT_EPILOGUES[caseEntry.folio];
        createBrowserTrainingStore().recordCaseMerit({
          folio: caseEntry.folio,
          scorePercent: redactionResult.accuracyPercent,
          meritLabel: getMeritLabel(redactionResult.accuracyPercent),
          resolutionSummary: summaryText,
          impactHeadline: epilogue.headline,
          impactText: epilogue.impactText,
          completedAt: nextHandoff.sealedAt,
        });
      }
      onProgressUpdated?.();
    } catch {
      // Safe fallback when storage is unavailable
    }
  };

  const handleResetPilot = (): void => {
    try {
      createBrowserMesa2ExpedienteStore(undefined, storageKey).clearHandoff();
      createBrowserCaseBankProgressStore().resetCase(caseEntry.folio);
      createBrowserTrainingStore().clearCaseMerit(caseEntry.folio);
      onProgressUpdated?.();
    } catch {
      // Ignore storage failures
    }
    setMesa1Handoff(initialHandoff ?? mesa2Config.defaultMesa1Handoff);
    setMarks([]);
    setRedactionResult(null);
    setSealedHandoff(null);
    setPhase('TESTADO');
  };

  if (viewMode === '3D') {
    return (
      <Suspense
        fallback={
          <div className="mesa1-office-loading" role="status">
            Cargando Sala de Sesión del Comité de Transparencia 3D…
          </div>
        }
      >
        <LazyMesa2ComiteRoom3D
          caseEntry={resolvedCaseEntry}
          factsMode={factsMode}
          mesa1Handoff={mesa1Handoff}
          marks={marks}
          redactionResult={redactionResult}
          sealedHandoff={sealedHandoff}
          initialComiteProposal={sealedHandoff?.comiteProposal ?? null}
          initialPruebaDeDanoInput={sealedHandoff?.pruebaDeDanoInput ?? null}
          onMarksChange={setMarks}
          onConfirmRedactions={handleConfirmRedactions}
          onSealAgreement={handleSealComiteAgreement}
          onContinueToMesa3={mesa2Config.continuesToMesa3 ? onContinueToMesa3 : undefined}
          onOpenDeskMode={() => setViewMode('DESK')}
          onReset={handleResetPilot}
          onBack={onBack}
        />
      </Suspense>
    );
  }

  return (
    <main className="mesa2-shell" data-testid="mesa2-experience">
      <div className="mesa2-tabs" role="tablist" aria-label="Fases de Mesa 2">
        <button
          type="button"
          role="tab"
          className="mesa2-tab"
          aria-selected={phase === 'TESTADO'}
          onClick={() => setPhase('TESTADO')}
        >
          1. Análisis documental y Testado ({caseEntry.folio})
        </button>
        <button
          type="button"
          role="tab"
          className="mesa2-tab"
          aria-selected={phase === 'COMITE'}
          disabled={!redactionResult}
          onClick={() => setPhase('COMITE')}
        >
          2. Sesión del Comité de Transparencia UG
        </button>
        <button
          type="button"
          className="mesa2-tab"
          data-testid="mesa2-open-3d-btn"
          onClick={() => setViewMode('3D')}
        >
          Sala 3D · Comité UG
        </button>
        {(redactionResult || sealedHandoff) && (
          <button type="button" className="mesa2-tab" onClick={handleResetPilot}>
            Reiniciar expediente {caseEntry.folio}
          </button>
        )}
      </div>

      {phase === 'TESTADO' || !redactionResult ? (
        <Mesa2TestadoDesk
          expedienteFolio={caseEntry.folio}
          requestNarrative={mesa2Config.requestNarrative}
          cleanDocument={mesa2Config.cleanDocument}
          sectionHeadings={mesa2Config.sectionHeadings}
          mesa1Handoff={mesa1Handoff}
          marks={marks}
          evaluationResult={redactionResult}
          locked={testadoLocked}
          onMarksChange={setMarks}
          onConfirmRedactions={handleConfirmRedactions}
          onContinueToComite={() => setPhase('COMITE')}
          onReturnHome={onBack}
        />
      ) : (
        <Mesa2ComiteDesk
          expedienteFolio={caseEntry.folio}
          caseFolio={caseEntry.folio}
          factsMode={factsMode}
          fixedFacts={mesa2Config.fixedFacts}
          continuesToMesa3={mesa2Config.continuesToMesa3}
          pendingComplaintSummary={mesa2Config.pendingComplaintSummary}
          redactionResult={redactionResult}
          initialComiteProposal={sealedHandoff?.comiteProposal ?? null}
          initialPruebaDeDanoInput={sealedHandoff?.pruebaDeDanoInput ?? null}
          sealedEvaluation={sealedHandoff?.comiteResult ?? null}
          onSealAgreement={handleSealComiteAgreement}
          onBackToTestado={() => setPhase('TESTADO')}
          onContinueToMesa3={
            mesa2Config.continuesToMesa3 && onContinueToMesa3 && sealedHandoff
              ? () => onContinueToMesa3(sealedHandoff)
              : undefined
          }
          onReturnHome={onBack}
        />
      )}
      <SolicitudRemisionModal folio={caseEntry.folio} email={caseEntry.remisionEmail} />
    </main>
  );
}
