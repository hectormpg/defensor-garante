import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import App from '../../src/app/App';

describe('Defensor Garante product entry', () => {
  it('shows Mesa 1 as the product entry and keeps the Foundation fixture out of the root', () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain('Defensor Garante');
    expect(markup).toContain('Mesa 1');
    expect(markup).toContain('UNIDAD DE TRANSPARENCIA');
    expect(markup).not.toContain('Testado · Nómina sintética');
    expect(markup).not.toContain('Entrar a Testado');
    expect(markup).toContain('Entrar a Mesa 1');
    expect(markup).not.toContain('Caso golden abstracto de arquitectura');
    expect(markup).not.toContain('Decisión artificial');
    expect(markup).not.toContain('<select');
  });

  it('keeps the Foundation harness behind its development-only path', async () => {
    const appEntry = await import('../../src/app/App');
    expect(appEntry.shouldShowFoundationHarness).toBeTypeOf('function');
    expect(appEntry.shouldShowFoundationHarness('/__dev/foundation', true)).toBe(true);
    expect(appEntry.shouldShowFoundationHarness('/__dev/foundation', false)).toBe(false);
    expect(appEntry.shouldShowFoundationHarness('/', true)).toBe(false);
  });
});
