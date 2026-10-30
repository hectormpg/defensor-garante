import { createSourceId } from '../../../domain/identifiers';
import { createLegalReference } from '../../../knowledge/legal-references';
import { createLegalSource } from '../../../knowledge/sources';

const ARTICLE_PROPOSITIONS = Object.freeze([
  ['3', 'Definición legal de sujetos obligados, incluidos entes, entidades, instituciones y organismos comprendidos por la Ley'],
  ['4', 'Reconoce el acceso a la información que generen o posean, entre otros, los organismos autónomos'],
  ['118', 'Requerimiento cuando los detalles son insuficientes, incompletos o erróneos'],
  ['124', 'Acceso a documentos existentes o que deban documentarse'],
  ['125', 'Información disponible al público y forma de consulta'],
  ['126', 'Turno a todas las áreas competentes y búsqueda exhaustiva y razonable'],
  ['130', 'Tratamiento de incompetencia y competencia parcial'],
] as const);

export function createMesa1TransparencyLaw2026() {
  const law = createLegalSource({
    sourceId: createSourceId('guanajuato-transparencia-2026'),
    title: 'Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato (2026)',
    jurisdiction: 'Guanajuato',
    issuer: 'Congreso del Estado de Guanajuato',
    kind: 'LAW',
    status: 'IN_FORCE',
    publicationDate: '2026-04-08',
    officialLocator: 'https://transparencia.guanajuato.gob.mx/bibliotecadigital/anexos/Ley_de_Transparencia_Acceso_Informacion_Publica_Guanajuato.pdf',
    alerts: [],
    temporalScope: {},
  });
  const sources = Object.freeze([law]);
  const legalReferences = Object.freeze(ARTICLE_PROPOSITIONS.map(([article, proposition]) => createLegalReference({
    referenceId: `gto-2026-${article}`,
    sourceId: law.sourceId,
    locator: `Artículo ${article}`,
    proposition,
    status: 'CURRENT',
  }, sources)));
  return Object.freeze({ law, sources, legalReferences });
}
