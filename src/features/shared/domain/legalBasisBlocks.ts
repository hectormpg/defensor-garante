import type { UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';

export type LegalBasisStage = 'MESA2_COMITE' | 'MESA3_RESOLUTION';

export interface LegalBasisBlock {
  readonly id: string;
  readonly citation: string;
  readonly title: string;
  readonly summary: string;
  readonly motivationClause: string;
  readonly isDistractor: boolean;
  readonly distractorFeedback?: string;
}

export interface LegalBasisSelectionEvaluation {
  readonly selectedCount: number;
  readonly hasDistractor: boolean;
  readonly distractorsSelected: readonly LegalBasisBlock[];
  readonly assembledMotivation: string;
}

const MESA2_BLOCKS_BY_CASE: Readonly<Record<UGCaseFolio, readonly LegalBasisBlock[]>> = Object.freeze({
  'UG-2026-0142': Object.freeze([
    {
      id: 'm2-142-so-005',
      citation: 'Criterio SO/005/2024',
      title: 'Confidencialidad del pronunciamiento sobre denuncia en trámite',
      summary: 'Impide confirmar o negar la existencia de denuncias administrativas sin sanción firme.',
      motivationClause:
        'En acatamiento al Criterio SO/005/2024, este Comité modifica el proyecto remitido por el área y ordena proteger como confidencial cualquier pronunciamiento respecto de la existencia o inexistencia de denuncias administrativas en trámite sin resolución firme.',
      isDistractor: false,
    },
    {
      id: 'm2-142-ltaipeg-111',
      citation: 'Arts. 26 Fracc. VIII y 111 Fracc. I LTAIPEG',
      title: 'Publicidad de remuneraciones vs. protección de datos personales',
      summary: 'Mantiene visibles nombre y percepciones y protege CURP, RFC, cuentas y firma.',
      motivationClause:
        'Con fundamento en los artículos 26 fracción VIII y 111 fracción I de la LTAIPEG, se ordena la versión pública del recibo de nómina preservando nombre y percepciones públicas y testando exclusivamente los datos personales confidenciales.',
      isDistractor: false,
    },
    {
      id: 'm2-142-reg-37',
      citation: 'Arts. 36–39 Reglamento UG',
      title: 'Resolución colegiada de modificación en plazo de 4 días hábiles',
      summary: 'Faculta al Comité para modificar proyectos de respuesta sometidos por enlaces.',
      motivationClause:
        'Conforme a los artículos 36 al 39 del Reglamento de Transparencia de la UG, este Comité ejerce su atribución colegiada para modificar la propuesta del enlace y remitir versión pública corregida a través de la Unidad de Transparencia.',
      isDistractor: false,
    },
    {
      id: 'm2-142-distractor-inexistencia',
      citation: 'Art. 141 LTAIPEG (Inaplicable)',
      title: 'Declaratoria formal de inexistencia por trámite abierto',
      summary: 'Sostiene que el expediente en investigación debe declararse formalmente inexistente.',
      motivationClause:
        'Se declara la inexistencia formal de la denuncia administrativa por encontrarse en etapa de investigación abierta.',
      isDistractor: true,
      distractorFeedback:
        'El bloque de inexistencia formal no aplica al expediente UG-2026-0142: existen constancias y rige el Criterio SO/005/2024.',
    },
    {
      id: 'm2-142-distractor-reserva-sueldo',
      citation: 'Art. 115 Fracc. I LTAIPEG (Inaplicable)',
      title: 'Reserva por 5 años de percepciones y puesto',
      summary: 'Propone reservar temporalmente el sueldo neto por seguridad institucional.',
      motivationClause:
        'Se clasifica como reservada por cinco años la percepción neta contenida en el recibo quincenal de nómina.',
      isDistractor: true,
      distractorFeedback:
        'La remuneración de personas servidoras públicas es obligación de transparencia (Art. 26 Fracc. VIII) y no puede reservarse.',
    },
  ]),

  'UG-2026-0215': Object.freeze([
    {
      id: 'm2-215-cero-estadistico',
      citation: 'Criterio sobre Cero Estadístico',
      title: 'El valor "0" constituye información pública existente',
      summary: 'Un conteo cuantitativo en cero satisface el derecho de acceso mediante entrega directa.',
      motivationClause:
        'En aplicación del Criterio sobre Cero Estadístico, el dato numérico cero (0) localizado en los registros oficiales de la División constituye información pública existente y válida que satisface íntegramente la solicitud.',
      isDistractor: false,
    },
    {
      id: 'm2-215-reg-50',
      citation: 'Arts. 34, 37 y 50 Reglamento UG',
      title: 'Revocación de declaratoria de inexistencia y entrega íntegra',
      summary: 'Deja sin efecto la propuesta de acta de inexistencia y entrega el oficio con contactos públicos.',
      motivationClause:
        'Con apoyo en los artículos 34, 37 y 50 del Reglamento de Transparencia UG, se revoca la solicitud de declaratoria de inexistencia formal y se instruye la entrega directa e íntegra del oficio estadístico sin testar datos laborales institucionales.',
      isDistractor: false,
    },
    {
      id: 'm2-215-distractor-inexistencia',
      citation: 'Art. 141 LTAIPEG (Inaplicable)',
      title: 'Confirmar acta de inexistencia ante ausencia de denuncias',
      summary: 'Equipara el resultado cuantitativo cero con la inexistencia documental.',
      motivationClause:
        'Se confirma la declaratoria formal de inexistencia ante la ausencia de denuncias en el semestre reportado.',
      isDistractor: true,
      distractorFeedback:
        'Confundir cero estadístico con inexistencia contraviene el criterio rector: el cero debe entregarse de forma directa sin acta de inexistencia.',
    },
    {
      id: 'm2-215-distractor-testado-correo',
      citation: 'Art. 111 Fracc. I LTAIPEG (Inaplicable)',
      title: 'Testado de extensión telefónica y correo institucional @ugto.mx',
      summary: 'Propone suprimir los datos de contacto oficial del enlace de la División.',
      motivationClause:
        'Se ordena elaborar versión pública testando la extensión telefónica institucional y el correo @ugto.mx del enlace.',
      isDistractor: true,
      distractorFeedback:
        'La extensión laboral y el correo @ugto.mx en directorio oficial son públicos y no deben testarse.',
    },
  ]),

  'UG-2026-0308': Object.freeze([
    {
      id: 'm2-308-excepcion-corrupcion',
      citation: 'Excepción absoluta · Actos de corrupción',
      title: 'Prohibición legal absoluta de reservar hechos de corrupción',
      summary: 'No procede reserva temporal cuando existe determinación firme por acto de corrupción.',
      motivationClause:
        'Conforme a la excepción absoluta prevista en la ley de transparencia, no puede invocarse causal de reserva temporal respecto de información vinculada con actos de corrupción acreditados mediante resolución firme en el expediente OIC-UG-AUD-2026-088.',
      isDistractor: false,
    },
    {
      id: 'm2-308-version-publica-testigos',
      citation: 'Arts. 111 Fracc. I LTAIPEG y 38 Reglamento UG',
      title: 'Revocar reserva de 5 años y proteger solo datos de testigos',
      summary: 'Ordena entregar hechos y monto públicos testando domicilio, CURP y firma de terceros.',
      motivationClause:
        'Con fundamento en el artículo 38 del Reglamento UG y el artículo 111 fracción I de la LTAIPEG, este Comité revoca la propuesta de reserva por cinco años y ordena versión pública íntegra de los hallazgos públicos, testando únicamente domicilio, CURP y firma de personas testigos particulares.',
      isDistractor: false,
    },
    {
      id: 'm2-308-distractor-reserva-5',
      citation: 'Art. 113 LTAIPEG · Prueba de Daño (Inaplicable)',
      title: 'Aplicar Prueba de Daño a 5 años por recuperación patrimonial',
      summary: 'Valida la Prueba de Daño remitida para mantener oculto el expediente de auditoría.',
      motivationClause:
        'Se confirma la reserva temporal por cinco años del expediente OIC-UG-AUD-2026-088 con base en la Prueba de Daño remitida.',
      isDistractor: true,
      distractorFeedback:
        'Aun cuando la Prueba de Daño parezca formalmente completa, existe prohibición absoluta de reservar actos de corrupción acreditados.',
    },
    {
      id: 'm2-308-distractor-inexistencia',
      citation: 'Art. 141 LTAIPEG (Inaplicable)',
      title: 'Declarar inexistencia del expediente de auditoría',
      summary: 'Desconoce la existencia documental de la resolución firme de contraloría.',
      motivationClause:
        'Se declara la inexistencia del expediente de auditoría OIC-UG-AUD-2026-088 en los archivos institucionales.',
      isDistractor: true,
      distractorFeedback:
        'El expediente existe con resolución firme; declarar inexistencia resulta jurídicamente improcedente.',
    },
  ]),

  'UG-2026-0419': Object.freeze([
    {
      id: 'm2-419-reg-34',
      citation: 'Art. 34 Reglamento UG',
      title: 'Revisión de respuesta parcial emitida por área universitaria',
      summary: 'Verifica coherencia de entrega documental conforme al alcance solicitado.',
      motivationClause:
        'Conforme al artículo 34 del Reglamento de Transparencia UG, se deja constancia de las actuaciones emitidas respecto de la solicitud de obra pública 2025.',
      isDistractor: false,
    },
  ]),
});

const MESA3_BLOCKS_BY_CASE: Readonly<Record<UGCaseFolio, readonly LegalBasisBlock[]>> = Object.freeze({
  'UG-2026-0142': Object.freeze([
    {
      id: 'm3-142-suplencia-nomina',
      citation: 'Arts. 26 Fracc. VIII, 111 Fracc. I y 146 LTAIPEG',
      title: 'Suplencia de la queja y corrección de versión pública de nómina',
      summary: 'Ordena entregar nombre del servidor público y testar la CURP omitida.',
      motivationClause:
        'En ejercicio de la suplencia de la queja (Art. 146 LTAIPEG), esta Autoridad Garante modifica la versión pública revisada para ordenar la entrega sin testar del nombre del servidor público (Art. 26 Fracc. VIII) y garantizar el testado confidencial de la CURP y demás datos patrimoniales privados (Art. 111 Fracc. I).',
      isDistractor: false,
    },
    {
      id: 'm3-142-interes-publico-so005',
      citation: 'Criterio SO/005/2024 y Prueba de Interés Público',
      title: 'Ponderación de rendición de cuentas y sigilo de denuncia en trámite',
      summary: 'Equilibra el escrutinio salarial con la confidencialidad de denuncias sin sanción firme.',
      motivationClause:
        'Realizada la Prueba de Interés Público (idoneidad, necesidad y proporcionalidad), prevalece el acceso a las percepciones públicas mientras se mantiene la confidencialidad sobre la existencia o inexistencia de denuncias administrativas en trámite conforme al Criterio SO/005/2024.',
      isDistractor: false,
    },
    {
      id: 'm3-142-distractor-confirmar',
      citation: 'Confirmación improcedente (Inaplicable)',
      title: 'Confirmar la versión pública sin corregir fugas ni sobretestado',
      summary: 'Declara infundado el recurso aun existiendo subtestado y sobretestado.',
      motivationClause:
        'Se confirma en todos sus términos la versión pública del recibo quincenal entregada originalmente por el sujeto obligado.',
      isDistractor: true,
      distractorFeedback:
        'Cuando el análisis técnico acredita subtestado o sobretestado en Mesa 2, la Autoridad Garante no puede confirmar sin corregir.',
    },
  ]),

  'UG-2026-0215': Object.freeze([
    {
      id: 'm3-215-cero',
      citation: 'Criterio sobre Cero Estadístico',
      title: 'Entrega directa de indicador numérico en cero',
      summary: 'Reitera que el cero estadístico satisface el acceso sin inexistencia.',
      motivationClause:
        'Con base en el Criterio sobre Cero Estadístico, el conteo reportado en cero colma la solicitud de acceso sin requerir declaratoria de inexistencia.',
      isDistractor: false,
    },
  ]),

  'UG-2026-0308': Object.freeze([
    {
      id: 'm3-308-excepcion-corrupcion',
      citation: 'Excepción absoluta · Actos de corrupción',
      title: 'Entrega pública íntegra de hallazgos y sanción por corrupción',
      summary: 'Corrige cualquier testado que oculte hechos de corrupción sancionados en firme.',
      motivationClause:
        'Atento a la prohibición absoluta de reservar información vinculada con actos de corrupción acreditados, esta Autoridad Garante ordena entregar íntegramente los hechos, el monto desviado y la sanción firme del expediente OIC-UG-AUD-2026-088.',
      isDistractor: false,
    },
    {
      id: 'm3-308-terceros-confidenciales',
      citation: 'Art. 111 Fracc. I LTAIPEG',
      title: 'Salvaguarda confidencial exclusiva de datos de personas testigos',
      summary: 'Mantiene testados domicilio particular, CURP y firma autógrafa de terceros ajenos.',
      motivationClause:
        'De conformidad con el artículo 111 fracción I de la LTAIPEG, subsiste el resguardo confidencial de domicilio particular, CURP y firma de las personas testigos particulares comparecientes.',
      isDistractor: false,
    },
    {
      id: 'm3-308-distractor-reserva',
      citation: 'Reserva temporal de 5 años (Inaplicable)',
      title: 'Convalidar reserva sobre desviación de recursos públicos',
      summary: 'Acepta el ocultamiento del hallazgo de auditoría por litigios contractuales.',
      motivationClause:
        'Se declara procedente reservar el hallazgo de desviación de recursos públicos durante cinco años conforme al proyecto administrativo.',
      isDistractor: true,
      distractorFeedback:
        'La ley prohíbe de manera absoluta clasificar como reservada información sobre actos de corrupción acreditados.',
    },
  ]),

  'UG-2026-0419': Object.freeze([
    {
      id: 'm3-419-iacip-4-22',
      citation: 'Criterio 4/22 IACIP · Actos consentidos',
      title: 'Firmeza de contratos y padrón de proveedores 2025',
      summary: 'Quedan fuera de la litis al haberse entregado y no ser impugnados.',
      motivationClause:
        'En observancia del Criterio 4/22 IACIP, quedan intocados como actos consentidos los contratos de mantenimiento preventivo 2025 y el padrón de proveedores 2025 entregados inicialmente sin inconformidad.',
      isDistractor: false,
    },
    {
      id: 'm3-419-iacip-5-22',
      citation: 'Criterio 5/22 IACIP · Ampliación improcedente',
      title: 'Improcedencia de facturas y pólizas del ejercicio 2024',
      summary: 'Desecha la pretensión novedosa ajena a la solicitud original de 2025.',
      motivationClause:
        'Con apoyo en el Criterio 5/22 IACIP, se desecha por ampliación improcedente la petición novedosa de facturas y pólizas del ejercicio fiscal 2024 al rebasar los términos de la solicitud primigenia.',
      isDistractor: false,
    },
    {
      id: 'm3-419-modificar-anexo',
      citation: 'Art. 146 LTAIPEG · Respuesta parcial',
      title: 'Modificación parcial y entrega del Anexo técnico de obra 2025',
      summary: 'Ordena entregar en 10 días hábiles el anexo presupuestal omitido sin causa.',
      motivationClause:
        'Resulta fundado el agravio depurado respecto del Anexo técnico y desglose presupuestal de obra 2025, por lo que se modifica la respuesta parcial y se instruye su entrega íntegra dentro de los diez días hábiles siguientes.',
      isDistractor: false,
    },
    {
      id: 'm3-419-distractor-revocar-2024',
      citation: 'Revocación total por ejercicio 2024 (Inaplicable)',
      title: 'Ordenar también la entrega de facturas del ejercicio 2024',
      summary: 'Extiende la resolución hacia documentos no pedidos originalmente.',
      motivationClause:
        'Se revoca totalmente la respuesta inicial para obligar al sujeto obligado a entregar adicionalmente las facturas del ejercicio fiscal 2024.',
      isDistractor: true,
      distractorFeedback:
        'El Criterio 5/22 IACIP prohíbe ampliar la solicitud original vía recurso y el 4/22 deja firmes los rubros consentidos; procede MODIFICAR únicamente sobre el Anexo técnico 2025.',
    },
  ]),
});

export function getLegalBasisBlocksForStage(
  stage: LegalBasisStage,
  folio: UGCaseFolio = 'UG-2026-0142',
): readonly LegalBasisBlock[] {
  const source = stage === 'MESA2_COMITE' ? MESA2_BLOCKS_BY_CASE : MESA3_BLOCKS_BY_CASE;
  return source[folio] ?? source['UG-2026-0142'];
}

export function assembleLegalBasisMotivation(
  blocks: readonly LegalBasisBlock[],
  selectedIds: readonly string[],
  fallbackDraft: string,
): string {
  if (selectedIds.length === 0) {
    return fallbackDraft;
  }
  const selectedSet = new Set(selectedIds);
  const clauses = blocks
    .filter((block) => selectedSet.has(block.id))
    .map((block) => block.motivationClause.trim())
    .filter(Boolean);

  if (clauses.length === 0) {
    return fallbackDraft;
  }
  return clauses.join(' ');
}

export function evaluateLegalBasisSelection(
  blocks: readonly LegalBasisBlock[],
  selectedIds: readonly string[],
  fallbackDraft: string,
): LegalBasisSelectionEvaluation {
  const selectedSet = new Set(selectedIds);
  const selectedBlocks = blocks.filter((block) => selectedSet.has(block.id));
  const distractorsSelected = selectedBlocks.filter((block) => block.isDistractor);

  return Object.freeze({
    selectedCount: selectedBlocks.length,
    hasDistractor: distractorsSelected.length > 0,
    distractorsSelected: Object.freeze(distractorsSelected),
    assembledMotivation: assembleLegalBasisMotivation(blocks, selectedIds, fallbackDraft),
  });
}
