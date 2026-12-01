import { describe, expect, it } from 'vitest';
import {
  buildCleanDocumentRenderModel,
  createSemanticRegion,
  SEMANTIC_CLASSIFICATIONS,
} from './semanticRegion';

describe('SemanticRegion & CleanDocumentRenderModel', () => {
  it('exposes the three canonical semantic classifications', () => {
    expect(SEMANTIC_CLASSIFICATIONS).toEqual([
      'PUBLIC_OBLIGATION',
      'CONFIDENTIAL_PERSONAL_DATA',
      'RESERVED_CANDIDATE',
    ]);
  });

  it('marks PUBLIC_OBLIGATION as overRedactionIfHidden=true with null expectedMarker and freezes output', () => {
    const region = createSemanticRegion({
      regionId: 'reg-nombre',
      documentId: 'UG-2026-0142-PAYROLL',
      fieldId: 'nom_nombre',
      label: 'Nombre del servidor público',
      classification: 'PUBLIC_OBLIGATION',
      legalBasis: 'Obligación común de transparencia sobre remuneraciones de personas servidoras públicas',
      expectedRedactionTag: '[IGNORES_ON_PUBLIC]',
    });

    expect(region.expectedMarker).toBeNull();
    expect(region.overRedactionIfHidden).toBe(true);
    expect(region.expectedRedactionTag).toBeNull();
    expect(Object.isFrozen(region)).toBe(true);
  });

  it('derives BLACK_CONFIDENTIAL for personal data and AMBER_RESERVED for reserved candidates', () => {
    const curp = createSemanticRegion({
      regionId: 'reg-curp',
      documentId: 'UG-2026-0142-PAYROLL',
      fieldId: 'nom_curp',
      label: 'CURP',
      classification: 'CONFIDENTIAL_PERSONAL_DATA',
      legalBasis: 'Dato personal identificativo sujeto a confidencialidad sin temporalidad',
      expectedRedactionTag: '[CURP]',
    });
    const investigacion = createSemanticRegion({
      regionId: 'reg-denuncia',
      documentId: 'UG-2026-0142-EXP',
      fieldId: 'inv_estrategia',
      label: 'Estrategia procesal en curso',
      classification: 'RESERVED_CANDIDATE',
      legalBasis: 'Procedimiento administrativo en trámite sujeto a prueba de daño y plazo máximo',
      expectedRedactionTag: '[RESERVADA]',
    });

    expect(curp.expectedMarker).toBe('BLACK_CONFIDENTIAL');
    expect(curp.overRedactionIfHidden).toBe(false);
    expect(investigacion.expectedMarker).toBe('AMBER_RESERVED');
    expect(investigacion.overRedactionIfHidden).toBe(false);
  });

  it('builds an immutable CleanDocumentRenderModel free of any juridical classification hints', () => {
    const model = buildCleanDocumentRenderModel({
      documentId: 'UG-2026-0142-PAYROLL',
      folio: 'UG-2026-0142',
      institution: 'UNIVERSIDAD DE GUANAJUATO',
      department: 'DIRECCIÓN DE RECURSOS HUMANOS',
      title: 'RECIBO DE NÓMINA',
      subtitle: 'Comprobante de percepciones y deducciones quincenales',
      period: '2.ª quincena · mayo 2026',
      regime: 'sueldos y salarios',
      fields: [
        {
          fieldId: 'nom_nombre',
          label: 'Nombre del servidor público',
          value: 'JUAN CARLOS RAMÍREZ LÓPEZ',
          kind: 'text',
          section: 'PERSON',
        },
        {
          fieldId: 'nom_curp',
          label: 'CURP',
          value: 'RALJ840512HGTMNX04',
          kind: 'text',
          section: 'PERSON',
        },
      ],
    });

    expect(Object.isFrozen(model)).toBe(true);
    expect(Object.isFrozen(model.fields)).toBe(true);
    for (const field of model.fields) {
      expect(Object.keys(field).sort()).toEqual(['fieldId', 'kind', 'label', 'section', 'value']);
      expect('classification' in field).toBe(false);
      expect('legalBasis' in field).toBe(false);
      expect('overRedactionIfHidden' in field).toBe(false);
      expect('expectedMarker' in field).toBe(false);
    }
  });
});
