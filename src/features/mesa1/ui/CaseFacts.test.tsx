import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createFoundationalScholarshipKnowledgeBundle } from '../content/foundationalScholarshipKnowledgeBundle';
import { createMesa1FoundationalScholarshipVariant } from '../content/foundationalScholarshipCase';
import { CaseFacts } from './CaseFacts';

describe('CaseFacts', () => {
  it('uses semantic labels for known Foundational facts without changing their values', () => {
    const variant = createMesa1FoundationalScholarshipVariant(createFoundationalScholarshipKnowledgeBundle());
    const markup = renderToStaticMarkup(createElement(CaseFacts, { facts: variant.caseDefinition.facts }));

    expect(markup).toContain('<dt>Programa sintético</dt><dd>Sí</dd>');
    expect(markup).toContain('<dt>Clave del programa</dt><dd>PACE-27</dd>');
    expect(markup).toContain('<dt>Ciclos solicitados</dt><dd>2024–2025 / 2025–2026</dd>');
    expect(markup).toContain('<dt>No se solicitan datos personales</dt><dd>Sí</dd>');
    expect(markup).not.toContain('Dato del expediente');
  });
});
