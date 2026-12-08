import type { CleanDocumentRenderModel, DocumentFieldSection, SemanticRegion } from '../../mesa2/domain/semanticRegion';
import type { ComiteCaseContext, ComiteResolutionSense } from '../../mesa2/domain/comiteResolutionContract';
import type { Mesa1ToMesa2Handoff, Mesa2ToMesa3Handoff } from '../../mesa2/domain/longitudinalCase';
import type { PruebaDeDanoInput } from '../../mesa2/domain/pruebaDeDanoValidator';
import type { AdmissibilityInput, AdmissibilityVerdict } from '../../mesa3/domain/admissibilityEngine';
import type { ComplianceEvaluationInput, Mesa3ResolutionSense } from '../../mesa3/domain/resolutionAndComplianceEngine';

export type UGCaseFolio = 'UG-2026-0142' | 'UG-2026-0215' | 'UG-2026-0308' | 'UG-2026-0419';

export type UGCaseMesaId = 'MESA1' | 'MESA2' | 'MESA3';

export type UGCaseFactsMode = 'FREE_LAB' | 'FIXED_FACTS';

export type UGCaseProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface UGCaseMesa1Deliverable {
  readonly folioRecepcion: string;
  readonly unidadesTurnadas: readonly string[];
  readonly resultadoBusqueda: string;
  readonly sentidoSalida: string;
  readonly dictamen: string;
  readonly completedAt: string;
}

export interface UGCaseMesa2Deliverable {
  readonly sentidoComite: string;
  readonly accuracyPercent: number;
  readonly redactionSummary: string;
  readonly blocksAppliedCount: number;
  readonly actaSummary: string;
  readonly completedAt: string;
}

export interface UGCaseMesa3Deliverable {
  readonly admisibilidad: string;
  readonly sentidoResolucion: string;
  readonly medidasCumplimiento: string;
  readonly dictamenFinal: string;
  readonly completedAt: string;
}

export type ComiteRemedyOptionId =
  | 'CONFIRM_AREA_PROPOSAL'
  | 'PROTECT_PENDING_COMPLAINT_SO_005_2024'
  | 'REJECT_INEXISTENCE_ORDER_DIRECT_DELIVERY'
  | 'APPROVE_INEXISTENCE_DECLARATION'
  | 'RESERVE_FIVE_YEARS'
  | 'REVOKE_RESERVATION_ABSOLUTE_EXCEPTION_CORRUPTION';

export interface ComiteRemedyOption {
  readonly id: ComiteRemedyOptionId;
  readonly label: string;
  readonly description: string;
}

export interface Mesa2FixedFactsSpec {
  readonly areaReportTitle: string;
  readonly areaReportSummary: string;
  readonly factualHighlights: readonly string[];
  readonly comiteContext: ComiteCaseContext;
  readonly submittedPruebaDeDano: PruebaDeDanoInput | null;
  readonly remedyOptions: readonly ComiteRemedyOption[];
  readonly expectedSense: ComiteResolutionSense;
  readonly expectedRemedyId: ComiteRemedyOptionId;
  readonly expectedCriteria: readonly string[];
  readonly defaultMotivationDraft: string;
  readonly wrongSenseFeedback: Readonly<Partial<Record<ComiteResolutionSense, string>>>;
  readonly wrongRemedyFeedback: string;
}

export type Mesa3ClaimDisposition = 'ADMIT_MERITS' | 'EXCLUDE_IACIP_5_22' | 'EXCLUDE_IACIP_4_22';

export interface Mesa3AppealClaim {
  readonly claimId: string;
  readonly label: string;
  readonly originalRequestScope: string;
  readonly ugResponseSummary: string;
  readonly appellantArgument: string;
  readonly expectedDisposition: Mesa3ClaimDisposition;
  readonly legalFeedbackIfWrong: string;
}

export interface Mesa3AdmissibilityFixedFacts {
  readonly filingNarrative: string;
  readonly originalRequestSummary: string;
  readonly ugResponseSummary: string;
  readonly fixedInput: AdmissibilityInput;
  readonly expectedPlayerVerdict: AdmissibilityVerdict;
  readonly claims?: readonly Mesa3AppealClaim[];
}

export interface Mesa3ComplianceFixedFacts {
  readonly timelineSummary: string;
  readonly factualHighlights: readonly string[];
  readonly fixedInputWhenRequired: ComplianceEvaluationInput;
}

export interface UGCaseMesa2Config {
  readonly documentId: string;
  readonly requestNarrative: string;
  readonly pendingComplaintSummary: string;
  readonly cleanDocument: CleanDocumentRenderModel;
  readonly semanticRegions: readonly SemanticRegion[];
  readonly sectionHeadings?: Readonly<Partial<Record<DocumentFieldSection, string>>>;
  readonly defaultMesa1Handoff: Mesa1ToMesa2Handoff;
  readonly fixedFacts: Mesa2FixedFactsSpec;
  readonly continuesToMesa3: boolean;
}

export interface UGCaseResolutionRule {
  readonly requiredSenseWhenDefective?: Mesa3ResolutionSense;
  readonly wrongSenseMessage?: string;
  readonly defaultMotivationDraft: string;
  readonly filteredLitisNote?: string;
}

export interface UGCaseMesa3Config {
  readonly resourceFolio: string;
  readonly admissibilityFixedFacts: Mesa3AdmissibilityFixedFacts;
  readonly resolutionRule?: UGCaseResolutionRule;
  readonly complianceFixedFacts: Mesa3ComplianceFixedFacts;
  readonly createFallbackMesa2Snapshot: (now?: string) => Mesa2ToMesa3Handoff;
}

export interface UGRemisionEmailData {
  readonly fechaEnvio: string;
  readonly folioSisai: string;
  readonly folioInterno: string;
  readonly dirigidoA: string;
  readonly asuntoEnPrimeraPersona: string;
  readonly anexos: string;
  readonly formaEntrega: string;
  readonly fechaIngreso: string;
  readonly fechaHoraLimite: string;
  readonly formatosEnvio: string;
  readonly personaSeguimiento: string;
  readonly avisoComiteCuatroDias: string;
  readonly articulosReglamento: string;
  readonly copiaDigital: string;
  readonly previsionLegal: string;
}

export interface UGCaseBankEntry {
  readonly folio: UGCaseFolio;
  readonly shortTitle: string;
  readonly title: string;
  readonly topic: string;
  readonly summary: string;
  readonly mesasInvolved: readonly UGCaseMesaId[];
  readonly entryMesa: UGCaseMesaId;
  readonly normativeCriteria: readonly string[];
  readonly remisionEmail: UGRemisionEmailData;
  readonly mesa2?: UGCaseMesa2Config;
  readonly mesa3?: UGCaseMesa3Config;
}
