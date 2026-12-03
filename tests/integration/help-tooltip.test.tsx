import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HelpTooltip } from '../../src/features/shared/ui/HelpTooltip';
import { UG_HELP_GLOSSARY } from '../../src/features/shared/ui/ugHelpGlossary';

describe('HelpTooltip & UG_HELP_GLOSSARY', () => {
  it('renders an accessible collapsed trigger button by default', () => {
    const markup = renderToStaticMarkup(
      <HelpTooltip
        term={UG_HELP_GLOSSARY.PRUEBA_DE_DANO.term}
        explanation={UG_HELP_GLOSSARY.PRUEBA_DE_DANO.explanation}
      />,
    );

    expect(markup).toContain('aria-label="Ayuda: Prueba de daño"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).not.toContain('role="tooltip"');
  });

  it('defines plain-language explanations for all 9 required UG terms', () => {
    expect(Object.keys(UG_HELP_GLOSSARY)).toHaveLength(9);
    for (const entry of Object.values(UG_HELP_GLOSSARY)) {
      expect(entry.term.length).toBeGreaterThan(2);
      expect(entry.explanation.length).toBeGreaterThan(15);
    }
  });
});
