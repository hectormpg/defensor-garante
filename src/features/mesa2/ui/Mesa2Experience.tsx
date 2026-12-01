import { useState } from 'react';
import {
  PILOT_CASE_UG_2026_0142_FOLIO,
  PILOT_PAYROLL_DOCUMENT_ID,
  PILOT_UG_2026_0142_CASE,
  PILOT_UG_2026_0142_SEMANTIC_REGIONS,
} from '../content/pilotCaseUG20260142';
import type { ComiteResolutionEvaluation, ComiteSessionProposal } from '../domain/comiteResolutionContract';
import {
  buildMesa2ToMesa3Handoff,
  createDirectPilotHandoff,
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

export interface Mesa2ExperienceProps {
  readonly initialHandoff?: Mesa1ToMesa2Handoff | null;
  readonly onContinueToMesa3?: (handoff: Mesa2ToMesa3Handoff) => void;
  readonly onBack: () => void;
}

function loadStoredExpediente(): Mesa2ToMesa3Handoff | null {
  try {
    return createBrowserMesa2ExpedienteStore().loadHandoff();
  } catch {
    return null;
  }
}

export function Mesa2Experience({ initialHandoff = null, onContinueToMesa3, onBack }: Mesa2ExperienceProps): React.JSX.Element {
  const [stored] = useState<Mesa2ToMesa3Handoff | null>(() => loadStoredExpediente());
  const [phase, setPhase] = useState<'TESTADO' | 'COMITE'>('TESTADO');
  const [mesa1Handoff, setMesa1Handoff] = useState<Mesa1ToMesa2Handoff>(
    () => initialHandoff ?? stored?.mesa1Handoff ?? createDirectPilotHandoff(),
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
      PILOT_PAYROLL_DOCUMENT_ID,
      PILOT_UG_2026_0142_SEMANTIC_REGIONS,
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
      expedienteFolio: PILOT_CASE_UG_2026_0142_FOLIO,
      mesa1Handoff,
      documentId: PILOT_PAYROLL_DOCUMENT_ID,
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
      createBrowserMesa2ExpedienteStore().saveHandoff(nextHandoff);
    } catch {
      // Safe fallback when storage is unavailable
    }
  };

  const handleResetPilot = (): void => {
    try {
      createBrowserMesa2ExpedienteStore().clearHandoff();
    } catch {
      // Ignore storage failures
    }
    setMesa1Handoff(initialHandoff ?? createDirectPilotHandoff());
    setMarks([]);
    setRedactionResult(null);
    setSealedHandoff(null);
    setPhase('TESTADO');
  };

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
          1. Análisis documental y Testado ({PILOT_CASE_UG_2026_0142_FOLIO})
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
        {(redactionResult || sealedHandoff) && (
          <button type="button" className="mesa2-tab" onClick={handleResetPilot}>
            Reiniciar expediente {PILOT_CASE_UG_2026_0142_FOLIO}
          </button>
        )}
      </div>

      {phase === 'TESTADO' || !redactionResult ? (
        <Mesa2TestadoDesk
          expedienteFolio={PILOT_UG_2026_0142_CASE.expedienteFolio}
          requestNarrative={PILOT_UG_2026_0142_CASE.requestNarrative}
          cleanDocument={PILOT_UG_2026_0142_CASE.cleanDocument}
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
          expedienteFolio={PILOT_UG_2026_0142_CASE.expedienteFolio}
          pendingComplaintSummary={PILOT_UG_2026_0142_CASE.pendingComplaintSummary}
          redactionResult={redactionResult}
          initialComiteProposal={sealedHandoff?.comiteProposal ?? null}
          initialPruebaDeDanoInput={sealedHandoff?.pruebaDeDanoInput ?? null}
          sealedEvaluation={sealedHandoff?.comiteResult ?? null}
          onSealAgreement={handleSealComiteAgreement}
          onBackToTestado={() => setPhase('TESTADO')}
          onContinueToMesa3={
            onContinueToMesa3 && sealedHandoff ? () => onContinueToMesa3(sealedHandoff) : undefined
          }
          onReturnHome={onBack}
        />
      )}
    </main>
  );
}
