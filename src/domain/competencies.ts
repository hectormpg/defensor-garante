import { createCompetencyId, type CompetencyId } from './identifiers';

export interface Competency {
  readonly id: CompetencyId;
  readonly name: string;
  readonly description: string;
}

function competency(id: string, name: string, description: string): Competency {
  return Object.freeze({ id: createCompetencyId(id), name, description });
}

export const BASELINE_COMPETENCIES: readonly Competency[] = Object.freeze([
  competency('C1', 'Comprensión de la solicitud', 'Identifica con precisión la información y modalidad solicitadas.'),
  competency('C2', 'Competencia y orientación', 'Determina la competencia institucional y orienta cuando corresponde.'),
  competency('C3', 'Búsqueda y exhaustividad', 'Selecciona áreas y rutas de búsqueda razonables y completas.'),
  competency('C4', 'Máxima publicidad', 'Evita restricciones innecesarias y conserva accesible la información pública.'),
  competency('C5', 'Protección de datos', 'Protege datos personales conforme a su contexto y fundamento.'),
  competency('C6', 'Clasificación contextual', 'Distingue información pública, confidencial y reservada según el caso.'),
  competency('C7', 'Versión pública', 'Separa únicamente la información que legalmente debe suprimirse.'),
  competency('C8', 'Fundamentación y motivación', 'Expone fundamento aplicable y razones vinculadas con los hechos.'),
  competency('C9', 'Reserva y prueba de daño', 'Analiza causal, riesgo, proporcionalidad y temporalidad de la reserva.'),
  competency('C10', 'Razonamiento del Comité', 'Valora la determinación y decide si debe confirmarse, modificarse o revocarse.'),
  competency('C11', 'Análisis de recurso', 'Identifica agravios y examina las pruebas del expediente.'),
  competency('C12', 'Resolución y cumplimiento', 'Determina el sentido, los efectos y el cumplimiento de la resolución.'),
]);
