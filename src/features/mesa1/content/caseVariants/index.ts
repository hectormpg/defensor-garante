import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import type { Mesa1CaseVariant } from './types';
import { createBecaApoyoVariants } from './becaApoyo';
import { createNominaVariants } from './nomina';
import { createServiciosProfesionalesVariants } from './serviciosProfesionales';

export function createMesa1CaseVariants(bundle: Mesa1KnowledgeBundle): readonly Mesa1CaseVariant[] {
  return Object.freeze([
    ...createNominaVariants(bundle),
    ...createServiciosProfesionalesVariants(bundle),
    ...createBecaApoyoVariants(bundle),
  ]);
}
