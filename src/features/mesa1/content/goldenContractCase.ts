/** Synthetic case content. It is not an evaluation-eligible CaseVariant until bound to a validated bundle. */
export const goldenContractCase = Object.freeze({
  variantId: 'SERVICIOS_CONTRATO_GOLDEN_V1',
  purpose: 'INTRODUCTORY' as const,
  version: Object.freeze({ major: 1, minor: 0, patch: 0 }),
  title: 'Solicitud de contrato de servicios profesionales',
  request: 'Solicito copia electrónica del contrato de prestación de servicios profesionales celebrado durante 2026 por una dependencia universitaria con la persona prestadora identificada en el expediente, incluyendo vigencia, monto, objeto o actividades y documentación relacionada con su autorización y trámite.',
  context: 'Una referencia pública sintética contiene información básica del contrato, pero no toda la documentación de autorización y trámite. La persona prestadora y la dependencia del expediente son datos sintéticos.',
  requestedInformation: Object.freeze([
    Object.freeze({ id: 'CONTRACT_COPY', label: 'Copia del contrato' }),
    Object.freeze({ id: 'CONTRACT_TERM', label: 'Vigencia' }),
    Object.freeze({ id: 'CONTRACT_AMOUNT', label: 'Monto' }),
    Object.freeze({ id: 'CONTRACT_SCOPE', label: 'Objeto o actividades' }),
    Object.freeze({ id: 'AUTHORIZATION_AND_PROCESS_RECORDS', label: 'Documentación de autorización y trámite' }),
  ]),
  custodians: Object.freeze([
    Object.freeze({ id: 'DRH_CONTRATOS', label: 'Dirección de Recursos Humanos · Contratos', role: 'Tramita y custodia el contrato institucional.' }),
    Object.freeze({ id: 'DEPENDENCIA_SOLICITANTE', label: 'Dependencia solicitante del servicio', role: 'Rol sintético que originó la contratación y conserva documentación administrativa.' }),
  ]),
  routingDistractors: Object.freeze([
    Object.freeze({ id: 'AREA_SIN_VINCULO_CONTRACTUAL', label: 'Otra área universitaria', role: 'Los hechos del expediente no la identifican como custodio del contrato ni del trámite.' }),
  ]),
  searchEvidence: Object.freeze([
    Object.freeze({ custodianId: 'DRH_CONTRATOS', description: 'Se consultó el Módulo de contratos para el ejercicio 2026, con la identificación sintética de la persona prestadora y la dependencia solicitante. Se localizó el contrato.' }),
    Object.freeze({ custodianId: 'DEPENDENCIA_SOLICITANTE', description: 'Se revisó el expediente administrativo sintético de la contratación y se localizaron la autorización, justificación, documentación de trámite y registros remitidos para formalización.' }),
  ]),
  expected: Object.freeze({
    clarification: 'REQUEST_SUFFICIENT', competence: 'FULL', publication: 'PARTIAL',
    routing: Object.freeze(['DRH_CONTRATOS', 'DEPENDENCIA_SOLICITANTE']),
    search: 'SUFFICIENT', response: 'CONTINUE_TO_MESA2',
  }),
} as const);
