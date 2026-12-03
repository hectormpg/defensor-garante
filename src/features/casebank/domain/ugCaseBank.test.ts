import { describe, expect, it } from 'vitest';
import {
  evaluateCaseBankComiteDecision,
  evaluateCaseBankMesa3Resolution,
  evaluateClaimFiltering,
  getMesa2StorageKeyForFolio,
  getMesa3StorageKeyForFolio,
  getReadableFieldLabelAcrossCaseBank,
  getUGCaseByFolio,
  UG_CASE_BANK,
} from './ugCaseBank';
import { MESA2_EXPEDIENTE_STORAGE_KEY } from '../../mesa2/persistence/mesa2ExpedienteStore';
import { MESA3_EXPEDIENTE_STORAGE_KEY } from '../../mesa3/persistence/mesa3ExpedienteStore';
import { evaluateRedactions } from '../../mesa2/domain/redactionEngine';
import { validatePruebaDeDano } from '../../mesa2/domain/pruebaDeDanoValidator';
import { evaluateAdmissibility } from '../../mesa3/domain/admissibilityEngine';
import { analyzeLongitudinalGrievance } from '../../mesa3/domain/longitudinalGrievanceAnalyzer';
import { evaluateComplianceStage } from '../../mesa3/domain/resolutionAndComplianceEngine';

const DEFAULT_VOTES = [
  { memberId: 'PRESIDENCIA' as const, vote: 'APPROVE' as const },
  { memberId: 'VOCAL_ABOGADO_GENERAL' as const, vote: 'APPROVE' as const },
  { memberId: 'VOCAL_DEFENSORIA_DDHH' as const, vote: 'APPROVE' as const },
  { memberId: 'SECRETARIA_TECNICA' as const, vote: 'VOICE_ONLY' as const },
];

describe('UGCaseBank deterministic registry and fixed-facts cases', () => {
  it('registers the 4 official UG cases preserving storage compatibility for UG-2026-0142', () => {
    expect(UG_CASE_BANK.map((c) => c.folio)).toEqual([
      'UG-2026-0142',
      'UG-2026-0215',
      'UG-2026-0308',
      'UG-2026-0419',
    ]);

    expect(getMesa2StorageKeyForFolio('UG-2026-0142')).toBe(MESA2_EXPEDIENTE_STORAGE_KEY);
    expect(getMesa3StorageKeyForFolio('UG-2026-0142')).toBe(MESA3_EXPEDIENTE_STORAGE_KEY);
    expect(getMesa2StorageKeyForFolio('UG-2026-0215')).toBe(`${MESA2_EXPEDIENTE_STORAGE_KEY}:UG-2026-0215`);
    expect(getMesa3StorageKeyForFolio('UG-2026-0419')).toBe(`${MESA3_EXPEDIENTE_STORAGE_KEY}:UG-2026-0419`);
  });

  it('UG-2026-0215 (Cero estadístico): keeps all 6 institutional regions public (0 redactions), rejects formal inexistence and accepts REVOKE + direct delivery', () => {
    const entry = getUGCaseByFolio('UG-2026-0215');
    expect(entry.mesasInvolved).toEqual(['MESA1', 'MESA2']);
    expect(entry.mesa2?.continuesToMesa3).toBe(false);
    expect(entry.mesa3).toBeUndefined();

    const mesa2 = entry.mesa2!;
    expect(mesa2.semanticRegions).toHaveLength(6);
    expect(mesa2.semanticRegions.every((r) => r.classification === 'PUBLIC_OBLIGATION')).toBe(true);

    // Intact delivery without redactions must score 6/6 (100%)
    const redaction = evaluateRedactions(mesa2.documentId, mesa2.semanticRegions, []);
    expect(redaction.hits).toBe(6);
    expect(redaction.accuracyPercent).toBe(100);
    expect(redaction.underRedactions).toBe(0);
    expect(redaction.overRedactions).toBe(0);

    // Redacting institutional contact fields constitutes over-redaction
    const overRedacted = evaluateRedactions(mesa2.documentId, mesa2.semanticRegions, [
      { fieldId: 'est_correo_institucional', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    ]);
    expect(overRedacted.overRedactions).toBe(1);

    // Wrong: confirming inexistence declaration on zero statistical result
    const rejected = evaluateCaseBankComiteDecision({
      folio: 'UG-2026-0215',
      sense: 'CONFIRM',
      selectedRemedyId: 'APPROVE_INEXISTENCE_DECLARATION',
      proposal: {
        sessionFolio: 'CT-UG-2026-0215',
        sense: 'CONFIRM',
        motivation: 'Se confirma el proyecto del área para declarar inexistencia formal respecto al cero estadístico.',
        selectedCriteria: ['Criterio sobre Cero Estadístico'],
        votes: DEFAULT_VOTES,
        context: mesa2.fixedFacts.comiteContext,
      },
    });
    expect(rejected.valid).toBe(false);
    expect(rejected.issues.length).toBeGreaterThan(0);

    // Correct: revoking inexistence declaration and ordering direct delivery
    const accepted = evaluateCaseBankComiteDecision({
      folio: 'UG-2026-0215',
      sense: 'REVOKE',
      selectedRemedyId: 'REJECT_INEXISTENCE_ORDER_DIRECT_DELIVERY',
      proposal: {
        sessionFolio: 'CT-UG-2026-0215',
        sense: 'REVOKE',
        motivation: mesa2.fixedFacts.defaultMotivationDraft,
        selectedCriteria: mesa2.fixedFacts.expectedCriteria,
        votes: DEFAULT_VOTES,
        context: mesa2.fixedFacts.comiteContext,
      },
    });
    expect(accepted.valid).toBe(true);
    expect(accepted.sealText).toBe('COMITÉ DE TRANSPARENCIA UG · REVOCADA');
  });

  it('UG-2026-0308 (Reserva prohibida por corrupción): rejects 5-year reservation despite 3/3 harm test due to absolute exception, accepts REVOKE and continues to Mesa 3', () => {
    const entry = getUGCaseByFolio('UG-2026-0308');
    expect(entry.mesasInvolved).toEqual(['MESA2', 'MESA3']);
    const mesa2 = entry.mesa2!;
    expect(mesa2.continuesToMesa3).toBe(true);

    const submitted = mesa2.fixedFacts.submittedPruebaDeDano!;
    const harmEval = validatePruebaDeDano(submitted);
    expect(harmEval.completedElements).toBe(3);
    expect(harmEval.rejectedByAbsoluteException).toBe(true);
    expect(harmEval.valid).toBe(false);

    const rejected = evaluateCaseBankComiteDecision({
      folio: 'UG-2026-0308',
      sense: 'CONFIRM',
      selectedRemedyId: 'RESERVE_FIVE_YEARS',
      proposal: {
        sessionFolio: 'CT-UG-2026-0308',
        sense: 'CONFIRM',
        motivation: 'Se confirma la reserva por cinco años solicitada por el área administrativa competente.',
        selectedCriteria: [],
        votes: DEFAULT_VOTES,
        context: mesa2.fixedFacts.comiteContext,
      },
    });
    expect(rejected.valid).toBe(false);

    const accepted = evaluateCaseBankComiteDecision({
      folio: 'UG-2026-0308',
      sense: 'REVOKE',
      selectedRemedyId: 'REVOKE_RESERVATION_ABSOLUTE_EXCEPTION_CORRUPTION',
      proposal: {
        sessionFolio: 'CT-UG-2026-0308',
        sense: 'REVOKE',
        motivation: mesa2.fixedFacts.defaultMotivationDraft,
        selectedCriteria: mesa2.fixedFacts.expectedCriteria,
        votes: DEFAULT_VOTES,
        context: mesa2.fixedFacts.comiteContext,
      },
    });
    expect(accepted.valid).toBe(true);

    const fallback = entry.mesa3!.createFallbackMesa2Snapshot();
    const analysis = analyzeLongitudinalGrievance(fallback, 'DIRECT_FALLBACK_SNAPSHOT');
    expect(analysis.hasSubstantiveDefects).toBe(true);
    expect(getReadableFieldLabelAcrossCaseBank('cor_hallazgo')).toContain('desvío');

    const compliance = evaluateComplianceStage({
      ...entry.mesa3!.complianceFixedFacts.fixedInputWhenRequired,
      resolutionSense: 'MODIFICAR',
    });
    expect(compliance.outcome).toBe('SUPERIOR_REQUIREMENT_7_DAYS');
  });

  it('UG-2026-0419 (Ampliación disfrazada y acto consentido): filters 5/22 and 4/22 IACIP claims and enforces MODIFICAR on the single valid claim', () => {
    const entry = getUGCaseByFolio('UG-2026-0419');
    expect(entry.mesasInvolved).toEqual(['MESA3']);
    const mesa3 = entry.mesa3!;
    const claims = mesa3.admissibilityFixedFacts.claims!;
    expect(claims).toHaveLength(4);
    expect(mesa3.admissibilityFixedFacts.fixedInput.businessDaysElapsed).toBe(12);

    const wrongFilter = evaluateClaimFiltering(claims, {
      c419_contratos_2025: 'ADMIT_MERITS',
      c419_padron_2025: 'EXCLUDE_IACIP_4_22',
      c419_facturas_2024: 'ADMIT_MERITS',
      c419_anexo_obra_2025: 'EXCLUDE_IACIP_4_22',
    });
    expect(wrongFilter.valid).toBe(false);
    expect(wrongFilter.issues.length).toBe(3);

    const validFilter = evaluateClaimFiltering(claims, {
      c419_contratos_2025: 'EXCLUDE_IACIP_4_22',
      c419_padron_2025: 'EXCLUDE_IACIP_4_22',
      c419_facturas_2024: 'EXCLUDE_IACIP_5_22',
      c419_anexo_obra_2025: 'ADMIT_MERITS',
    });
    expect(validFilter.valid).toBe(true);
    expect(validFilter.admittedCount).toBe(1);
    expect(validFilter.excluded522Count).toBe(1);
    expect(validFilter.excluded422Count).toBe(2);

    const adm = evaluateAdmissibility(mesa3.admissibilityFixedFacts.fixedInput);
    expect(adm.verdict).toBe('ADMIT');
    expect(adm.remainingFilingDays).toBe(3);

    const snapshot = mesa3.createFallbackMesa2Snapshot();
    const grievance = analyzeLongitudinalGrievance(snapshot, 'DIRECT_FALLBACK_SNAPSHOT');
    expect(grievance.hasSubstantiveDefects).toBe(true);

    // REVOCAR or CONFIRMAR must be rejected for UG-2026-0419; only MODIFICAR preserves the 2 consented items
    const revokeAttempt = evaluateCaseBankMesa3Resolution('UG-2026-0419', {
      resourceFolio: mesa3.resourceFolio,
      sense: 'REVOCAR',
      motivation: mesa3.resolutionRule!.defaultMotivationDraft,
      admissibility: adm,
      grievanceAnalysis: grievance,
      publicInterestTest: null,
    });
    expect(revokeAttempt.valid).toBe(false);

    const modifyAttempt = evaluateCaseBankMesa3Resolution('UG-2026-0419', {
      resourceFolio: mesa3.resourceFolio,
      sense: 'MODIFICAR',
      motivation: mesa3.resolutionRule!.defaultMotivationDraft,
      admissibility: adm,
      grievanceAnalysis: grievance,
      publicInterestTest: null,
    });
    expect(modifyAttempt.valid).toBe(true);
    expect(modifyAttempt.requiresCompliancePhase).toBe(true);

    const compliance = evaluateComplianceStage({
      ...mesa3.complianceFixedFacts.fixedInputWhenRequired,
      resolutionSense: 'MODIFICAR',
    });
    expect(compliance.outcome).toBe('COMPLIED_ARCHIVED');
  });

  it('keeps cover selector cards free of resolution spoilers and specific criterion numbers', () => {
    const spoilerPattern = /(revoca|modifica|excepci[oó]n absoluta|SO\/005\/2024|1\/16|5\/22|4\/22|SO-012-2023|longitudinal|persistido)/i;
    for (const entry of UG_CASE_BANK) {
      expect(entry.shortTitle).not.toMatch(spoilerPattern);
      expect(entry.topic).not.toMatch(spoilerPattern);
      expect(entry.summary).not.toMatch(spoilerPattern);
      for (const chip of entry.normativeCriteria) {
        expect(chip).not.toMatch(spoilerPattern);
      }
    }
  });

  it('provides official UG remision email metadata for all 4 expedientes without spoiling the diagnosis', () => {
    for (const entry of UG_CASE_BANK) {
      const { remisionEmail } = entry;
      expect(remisionEmail.folioSisai).toMatch(/^\d{15}$/);
      expect(remisionEmail.asuntoEnPrimeraPersona.startsWith('"')).toBe(true);
      expect(remisionEmail.asuntoEnPrimeraPersona.endsWith('"')).toBe(true);
      expect(remisionEmail.formaEntrega).toContain('PNT');
      expect(remisionEmail.formatosEnvio).toContain('WORD');
      expect(remisionEmail.formatosEnvio).toContain('PDF');
      expect(remisionEmail.avisoComiteCuatroDias).toContain('4 días hábiles');
      for (const art of ['34', '36', '37', '38', '39', '40', '50']) {
        expect(remisionEmail.articulosReglamento).toContain(art);
      }
      expect(remisionEmail.previsionLegal).toContain('transparencia@ugto.mx');
      expect(remisionEmail.previsionLegal).toContain('473-732-0006');
    }
  });

  it('uses a realistic 6-digit numeric NUE in UG-2026-0142 payroll receipt and official RRAIP folios', () => {
    const entry142 = getUGCaseByFolio('UG-2026-0142');
    const nueField = entry142.mesa2?.cleanDocument.fields.find((f) => f.fieldId === 'nom_empleado');
    expect(nueField?.value).toBe('104512');
    expect(nueField?.value).toMatch(/^\d{6}$/);

    expect(entry142.mesa3?.resourceFolio).toBe('AG-UG-RRAIP-014-2026');
    expect(getUGCaseByFolio('UG-2026-0308').mesa3?.resourceFolio).toBe('AG-UG-RRAIP-019-2026');
    expect(getUGCaseByFolio('UG-2026-0419').mesa3?.resourceFolio).toBe('AG-UG-RRAIP-022-2026');
  });
});
